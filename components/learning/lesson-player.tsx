"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import { Mascot } from "@/components/mascot/mascot";
import { MasteryMeter } from "@/components/progress/mastery-meter";
import { seedSkillById } from "@/learning/curriculum/seed";
import type {
  HintLevel,
  LearnerProgress,
  ValidationResult,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { validateAnswer } from "@/learning/exercises/validation";
import { seedLessons } from "@/learning/lessons/seed";
import { createInitialSkillState } from "@/learning/mastery/update-mastery";
import { getMisconception } from "@/learning/misconceptions/catalog";
import {
  applyExerciseAttempt,
  completeLessonStep,
  getExerciseInstanceState,
  getLessonSession,
  restartLessonJourney,
} from "@/learning/sessions/exercise-session";
import {
  createGuestProgress,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";

const initialProgress = createGuestProgress(new Date(0));

export function LessonPlayer() {
  const reduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [progress, setProgress] = useState<LearnerProgress>(initialProgress);
  const [activeLessonId, setActiveLessonId] = useState(seedLessons[0]!.id);
  const [hintLevel, setHintLevel] = useState(0);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [interactionReady, setInteractionReady] = useState(false);

  const lesson = seedLessons.find((candidate) => candidate.id === activeLessonId)!;
  const skill = seedSkillById.get(lesson.skillId)!;
  const session = getLessonSession(progress, lesson.id, lesson.initialSeed);
  const stepIndex = Math.min(session.currentStepIndex, lesson.steps.length);
  const step = lesson.steps[stepIndex];
  const exercise = step?.assessment
    ? generateExerciseForStep(lesson, step, session.currentSeed)
    : null;
  const exerciseState = exercise
    ? getExerciseInstanceState(progress, session, exercise.id)
    : null;
  const exerciseCompleted = exerciseState?.completed ?? false;
  const skillState =
    progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);
  const misconception = getMisconception(result?.misconceptionId);
  const lessonComplete = step === undefined;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProgress(loadGuestProgress(window.localStorage));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function persist(next: LearnerProgress): void {
    setProgress(next);
    saveGuestProgress(window.localStorage, next);
  }

  function chooseLesson(lessonId: string): void {
    setActiveLessonId(lessonId);
    resetStepView();
    window.requestAnimationFrame(() => headingRef.current?.focus());
  }

  function chooseAnswer(answer: string): void {
    if (!step?.assessment || !exercise || exerciseCompleted || result?.isCorrect) return;
    const validation = validateAnswer(exercise, answer);
    const attemptedAt = new Date().toISOString();
    const applied = applyExerciseAttempt({
      progress,
      lessonId: lesson.id,
      initialSeed: lesson.initialSeed,
      exercise,
      skill,
      answer,
      validation,
      evidenceType: step.assessment.evidenceType,
      representation: step.representation,
      hintsUsed: hintLevel,
      strongestHintLevel: hintLevel as 0 | HintLevel,
      attemptId: globalThis.crypto.randomUUID(),
      attemptedAt,
    });
    setResult(validation);
    persist(applied.progress);
  }

  function continueLesson(): void {
    if (!step) return;
    if (step.assessment && !exerciseCompleted && !result?.isCorrect) return;
    if (!step.assessment && !interactionReady) return;

    const completed = completeLessonStep(
      progress,
      lesson.id,
      lesson.initialSeed,
      step.id,
      stepIndex + 1,
      exercise?.id,
    );
    if (completed === progress) return;
    persist({ ...completed, updatedAt: new Date().toISOString() });
    resetStepView();
    window.requestAnimationFrame(() => headingRef.current?.focus());
  }

  function restartLesson(): void {
    const restarted = restartLessonJourney(
      progress,
      lesson.id,
      lesson.initialSeed,
    );
    persist({ ...restarted, updatedAt: new Date().toISOString() });
    resetStepView();
    window.requestAnimationFrame(() => headingRef.current?.focus());
  }

  function resetStepView(): void {
    setHintLevel(0);
    setResult(null);
    setInteractionReady(false);
  }

  function revealNextHint(): void {
    if (!step || hintLevel >= step.hints.length) return;
    setHintLevel((current) => current + 1);
  }

  const progressPercentage = Math.round((stepIndex / lesson.steps.length) * 100);

  return (
    <>
      <nav className="lesson-library" aria-label="Exemplar lessons">
        <div>
          <p className="section-kicker">Learning studios</p>
          <span>Three ideas, taught from objects to transfer</span>
        </div>
        <div className="lesson-tabs">
          {seedLessons.map((candidate, index) => (
            <button
              aria-current={candidate.id === lesson.id ? "page" : undefined}
              className={candidate.id === lesson.id ? "lesson-tab-active" : ""}
              key={candidate.id}
              onClick={() => chooseLesson(candidate.id)}
              type="button"
            >
              <small>Studio {index + 1}</small>
              <strong>{candidate.title}</strong>
            </button>
          ))}
        </div>
      </nav>

      <div className="lesson-layout">
        <aside className="lesson-sidebar" aria-label="Lesson progress">
          <div>
            <p className="section-kicker">{skill.domain}</p>
            <h1>{lesson.title}</h1>
            <p>{lesson.objective}</p>
          </div>
          <MasteryMeter score={skillState.masteryScore} />
          <div className="evidence-card" aria-label="Understanding evidence">
            <span>Evidence collected</span>
            <dl>
              <div><dt>Guided</dt><dd>{skillState.evidenceByType.guided.successfulAttempts}</dd></div>
              <div><dt>Independent</dt><dd>{skillState.evidenceByType.independent.successfulAttempts}</dd></div>
              <div><dt>Transfer</dt><dd>{skillState.evidenceByType.transfer.successfulAttempts}</dd></div>
            </dl>
          </div>
          <div className="effort-card">
            <span>Effort XP</span>
            <strong>{progress.totalXp}</strong>
            <p>Effort is counted separately from understanding.</p>
          </div>
          <p className="saved-note"><span aria-hidden="true">✓</span> Progress stays on this device</p>
        </aside>

        <section className="exercise-card" aria-labelledby="lesson-step-heading">
          <div className="exercise-meta">
            <span>{lessonComplete ? "Journey complete" : `${step.phase} · step ${stepIndex + 1} of ${lesson.steps.length}`}</span>
            <span>{progressPercentage}% of this journey</span>
          </div>
          <div className="exercise-rule" aria-hidden="true">
            <span style={{ width: `${progressPercentage}%` }} />
          </div>

          <AnimatePresence mode="wait">
            {lessonComplete ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="lesson-complete"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                key={`${lesson.id}-complete`}
              >
                <Mascot size="large" />
                <p className="exercise-overline">Review, then return later</p>
                <h2 id="lesson-step-heading" ref={headingRef} tabIndex={-1}>You completed this learning journey.</h2>
                <p>Completion records effort. Mastery still needs repeated independent, transfer, and delayed-review evidence.</p>
                <button className="button button-primary" onClick={restartLesson} type="button">Practice with new examples</button>
              </motion.div>
            ) : (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="exercise-stage"
                exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                key={`${lesson.id}:${step.id}`}
                transition={{ duration: 0.2 }}
              >
                <p className="exercise-overline">{phaseLabel(step.phase)}</p>
                <h2 id="lesson-step-heading" ref={headingRef} tabIndex={-1}>{step.title}</h2>
                <p className="step-prompt">{exercise?.prompt ?? step.prompt}</p>
                <p className="step-guidance">{step.guidance}</p>
                <LessonInteraction
                  disabled={exerciseCompleted || Boolean(result?.isCorrect)}
                  exercise={exercise}
                  onAnswer={chooseAnswer}
                  onInteracted={() => setInteractionReady(true)}
                  step={step}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {!lessonComplete && (
            <>
              <div className="exercise-help">
                {step.hints.length > 0 && !exerciseCompleted && !result?.isCorrect && (
                  <button className="hint-button" onClick={revealNextHint} type="button">
                    <span aria-hidden="true">◇</span>{" "}
                    {hintLevel === 0
                      ? "Show a hint"
                      : hintLevel < step.hints.length
                        ? "Show the next hint"
                        : "All hints revealed"}
                  </button>
                )}
                {hintLevel > 0 && (
                  <div className="hint-copy" aria-live="polite">
                    <span>Hint {hintLevel} of {step.hints.length}</span>
                    <p>{step.hints[hintLevel - 1]?.text}</p>
                  </div>
                )}
              </div>

              <div
                className={`feedback-panel ${result ? (result.isCorrect ? "feedback-correct" : "feedback-retry") : ""}`}
                aria-live="polite"
              >
                <Mascot size="small" />
                <div>
                  {result ? (
                    <>
                      <strong>{result.isCorrect ? "That idea holds." : misconception?.title ?? "Try another look."}</strong>
                      <p>{result.feedback}</p>
                      {!result.isCorrect && misconception && (
                        <p className="remediation-copy"><b>Try this:</b> {misconception.remediation}</p>
                      )}
                    </>
                  ) : exerciseCompleted ? (
                    <><strong>Evidence saved.</strong><p>This response is already complete; continue when ready.</p></>
                  ) : step.assessment ? (
                    <><strong>Your turn.</strong><p>Choose an answer, then use the feedback to revise if needed.</p></>
                  ) : interactionReady ? (
                    <><strong>Ready to continue.</strong><p>Hold onto what changed—and what stayed invariant.</p></>
                  ) : (
                    <><strong>Explore first.</strong><p>Use the interaction before moving to the next idea.</p></>
                  )}
                </div>
                {(result?.isCorrect || exerciseCompleted || (!step.assessment && interactionReady)) && (
                  <button className="button button-primary" onClick={continueLesson} type="button">
                    Next idea <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

function phaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    see: "See the idea",
    touch: "Touch and change it",
    discover: "Discover what stays true",
    guided: "Practice with support",
    independent: "Try it independently",
    explain: "Explain the thinking",
    transfer: "Use it somewhere new",
    review: "Reflect and review",
    master: "Build mastery",
  };
  return labels[phase] ?? phase;
}
