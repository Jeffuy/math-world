"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import { Mascot } from "@/components/mascot/mascot";
import { MasteryMeter } from "@/components/progress/mastery-meter";
import { seedSkillById, seedSkills } from "@/learning/curriculum/seed";
import type {
  HintLevel,
  LearnerProgress,
  LearningActivity,
  ValidationResult,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { validateAnswer } from "@/learning/exercises/validation";
import { seedLessonById, seedLessons } from "@/learning/lessons/seed";
import {
  createInitialSkillState,
  masteryStatusAt,
} from "@/learning/mastery/update-mastery";
import { getMisconception } from "@/learning/misconceptions/catalog";
import {
  advanceCompletedExercise,
  applyExerciseAttempt,
  completeLessonStep,
  getExerciseInstanceState,
  getLessonSession,
  restartLessonJourney,
  retireAttemptedExercise,
} from "@/learning/sessions/exercise-session";
import {
  lessonAccessFor,
  selectNextActivity,
} from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";

const initialProgress = createGuestProgress(new Date(0));
const initialActivity = selectNextActivity(
  seedSkills,
  seedLessons,
  initialProgress,
  new Date(0),
)!;

export function LessonPlayer() {
  const reduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [progress, setProgress] = useState<LearnerProgress>(initialProgress);
  const [activity, setActivity] = useState<LearningActivity>(initialActivity);
  const [hintLevel, setHintLevel] = useState(0);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [interactionReady, setInteractionReady] = useState(false);
  const [lastEvidenceAccepted, setLastEvidenceAccepted] = useState(true);

  const lesson = seedLessonById.get(activity.lessonId)!;
  const skill = seedSkillById.get(lesson.skillId)!;
  const session = getLessonSession(progress, lesson.id, lesson.initialSeed);
  const isReview = activity.kind === "delayed-review";
  const isWaiting = activity.kind === "wait-for-review";
  const stepIndex = Math.min(session.currentStepIndex, lesson.steps.length);
  const step = isReview
    ? lesson.reviewStep
    : isWaiting
      ? undefined
      : lesson.steps[stepIndex];
  const exercise = step?.assessment
    ? generateExerciseForStep(lesson, step, session.currentSeed)
    : null;
  const exerciseState = exercise
    ? getExerciseInstanceState(progress, session, exercise.id)
    : null;
  const exerciseCompleted = exerciseState?.completed ?? false;
  const skillState =
    progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);
  const visibleStatus = masteryStatusAt(skillState, new Date());
  const misconception = getMisconception(result?.misconceptionId);
  const lessonComplete = !isReview && !isWaiting && step === undefined;
  const recommendedNow = selectNextActivity(
    seedSkills,
    seedLessons,
    progress,
    new Date(),
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadGuestProgress(window.localStorage);
      setProgress(loaded);
      setActivity(
        selectNextActivity(seedSkills, seedLessons, loaded, new Date()) ??
          initialActivity,
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function persist(next: LearnerProgress): void {
    setProgress(next);
    saveGuestProgress(window.localStorage, next);
  }

  function chooseLesson(lessonId: string): void {
    const chosen = seedLessonById.get(lessonId)!;
    setActivity({
      kind: "explore",
      lessonId,
      skillId: chosen.skillId,
      reason: "Explore this idea freely. Foundations still control learning progress.",
    });
    resetStepView();
    focusHeading();
  }

  function returnToRecommendation(): void {
    const next = selectNextActivity(seedSkills, seedLessons, progress, new Date());
    if (next) setActivity(next);
    resetStepView();
    focusHeading();
  }

  function chooseAnswer(answer: string): void {
    if (
      !step?.assessment ||
      !exercise ||
      exerciseCompleted ||
      result?.isCorrect ||
      (isReview && result !== null)
    ) return;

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
    setLastEvidenceAccepted(applied.acceptedForMastery);
    persist(applied.progress);
  }

  function continueLesson(): void {
    if (!step || isReview) return;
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
    focusHeading();
  }

  function finishReview(): void {
    if (!exercise || (!result && !exerciseCompleted)) return;
    const reviewPassed = result?.isCorrect ?? exerciseCompleted;
    const afterReview = reviewPassed
      ? advanceCompletedExercise(
          progress,
          lesson.id,
          lesson.initialSeed,
          exercise.id,
        )
      : restartLessonJourney(
          retireAttemptedExercise(
            progress,
            lesson.id,
            lesson.initialSeed,
            exercise.id,
          ),
          lesson.id,
          lesson.initialSeed,
        );
    moveToRecommended({ ...afterReview, updatedAt: new Date().toISOString() });
  }

  function continueAfterJourney(): void {
    let nextProgress = progress;
    const next = selectNextActivity(seedSkills, seedLessons, nextProgress, new Date());
    if (next?.lessonId === lesson.id && next.kind !== "wait-for-review") {
      nextProgress = restartLessonJourney(
        nextProgress,
        lesson.id,
        lesson.initialSeed,
      );
    }
    moveToRecommended({ ...nextProgress, updatedAt: new Date().toISOString() });
  }

  function moveToRecommended(nextProgress: LearnerProgress): void {
    persist(nextProgress);
    const next = selectNextActivity(
      seedSkills,
      seedLessons,
      nextProgress,
      new Date(),
    );
    if (next) setActivity(next);
    resetStepView();
    focusHeading();
  }

  function resetStepView(): void {
    setHintLevel(0);
    setResult(null);
    setInteractionReady(false);
    setLastEvidenceAccepted(true);
  }

  function focusHeading(): void {
    window.requestAnimationFrame(() => headingRef.current?.focus());
  }

  function revealNextHint(): void {
    if (!step || hintLevel >= step.hints.length) return;
    setHintLevel((current) => current + 1);
  }

  const progressPercentage = isReview || isWaiting
    ? 100
    : Math.round((stepIndex / lesson.steps.length) * 100);

  return (
    <>
      <section className="guided-banner" aria-labelledby="guided-heading">
        <div>
          <p className="section-kicker">{activityKicker(activity)}</p>
          <h1 id="guided-heading">{activityHeading(activity, lesson.title)}</h1>
          <p>{activity.reason}</p>
        </div>
        {activity.kind === "explore" && (
          <button className="button button-dark" onClick={returnToRecommendation} type="button">
            Continue learning <span aria-hidden="true">→</span>
          </button>
        )}
      </section>

      <details className="lesson-library">
        <summary>Explore the lesson library</summary>
        <p>Exploration is open. Recommended progress still follows demonstrated prerequisites.</p>
        <div className="lesson-tabs">
          {seedLessons.map((candidate) => {
            const candidateSkill = seedSkillById.get(candidate.skillId)!;
            const access = lessonAccessFor(
              candidateSkill,
              progress,
              recommendedNow?.skillId ?? null,
            );
            return (
              <button
                aria-current={candidate.id === lesson.id ? "page" : undefined}
                className={candidate.id === lesson.id ? "lesson-tab-active" : ""}
                key={candidate.id}
                onClick={() => chooseLesson(candidate.id)}
                type="button"
              >
                <small>{accessLabel(access)}</small>
                <strong>{candidate.title}</strong>
              </button>
            );
          })}
        </div>
      </details>

      <div className="lesson-layout">
        <aside className="lesson-sidebar" aria-label="Learning progress">
          <div>
            <p className="section-kicker">{skill.domain}</p>
            <h2>{lesson.title}</h2>
            <p>{lesson.objective}</p>
          </div>
          <MasteryMeter
            reviewDueAt={skillState.reviewDueAt}
            score={skillState.masteryScore}
            status={visibleStatus}
          />
          <div className="learning-status-card">
            <span>How this idea is growing</span>
            <ul>
              <li className={skillState.evidenceByType.independent.successfulAttempts > 0 ? "milestone-met" : ""}>Use it on your own</li>
              <li className={skillState.evidenceByType.transfer.successfulAttempts > 0 ? "milestone-met" : ""}>Use it somewhere new</li>
              <li className={skillState.evidenceByType["delayed-review"].successfulAttempts > 0 ? "milestone-met" : ""}>Remember it later</li>
            </ul>
          </div>
          <div className="effort-card">
            <span>Effort XP</span>
            <strong>{progress.totalXp}</strong>
            <p>Thoughtful effort counts even while an idea is still forming.</p>
          </div>
          <p className="saved-note"><span aria-hidden="true">✓</span> Progress stays on this device</p>
        </aside>

        <section className="exercise-card" aria-labelledby="lesson-step-heading">
          <div className="exercise-meta">
            <span>{isReview ? "Delayed review" : isWaiting ? "Review scheduled" : lessonComplete ? "Journey complete" : `${step?.phase ?? "learning"} · step ${stepIndex + 1} of ${lesson.steps.length}`}</span>
            <span>{progressPercentage}% of this journey</span>
          </div>
          <div className="exercise-rule" aria-hidden="true"><span style={{ width: `${progressPercentage}%` }} /></div>

          <AnimatePresence mode="wait">
            {isWaiting ? (
              <WaitingForReview
                key={`${lesson.id}-waiting`}
                lessonTitle={lesson.title}
                reviewDueAt={skillState.reviewDueAt}
              />
            ) : lessonComplete ? (
              <JourneyComplete
                key={`${lesson.id}-complete`}
                nextActivity={recommendedNow}
                onContinue={continueAfterJourney}
                status={visibleStatus}
              />
            ) : step ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="exercise-stage"
                exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                key={`${lesson.id}:${step.id}`}
                transition={{ duration: 0.2 }}
              >
                <p className="exercise-overline">{isReview ? "Check what stayed" : phaseLabel(step.phase)}</p>
                <h2 id="lesson-step-heading" ref={headingRef} tabIndex={-1}>{step.title}</h2>
                <p className="step-prompt">{exercise?.prompt ?? step.prompt}</p>
                <p className="step-guidance">{step.guidance}</p>
                <LessonInteraction
                  disabled={exerciseCompleted || Boolean(result?.isCorrect) || (isReview && result !== null)}
                  exercise={exercise}
                  onAnswer={chooseAnswer}
                  onInteracted={() => setInteractionReady(true)}
                  step={step}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          {step && (
            <>
              <div className="exercise-help">
                {step.hints.length > 0 && !exerciseCompleted && !result?.isCorrect && (
                  <button className="hint-button" onClick={revealNextHint} type="button">
                    <span aria-hidden="true">◇</span>{" "}
                    {hintLevel === 0 ? "Show a hint" : hintLevel < step.hints.length ? "Show the next hint" : "All hints revealed"}
                  </button>
                )}
                {hintLevel > 0 && (
                  <div className="hint-copy" aria-live="polite">
                    <span>Hint {hintLevel} of {step.hints.length}</span>
                    <p>{step.hints[hintLevel - 1]?.text}</p>
                  </div>
                )}
              </div>

              <div className={`feedback-panel ${result ? (result.isCorrect ? "feedback-correct" : "feedback-retry") : ""}`} aria-live="polite">
                <Mascot size="small" />
                <div>
                  {result ? (
                    <>
                      <strong>{result.isCorrect ? "That idea holds." : misconception?.title ?? "Try another look."}</strong>
                      <p>{result.feedback}</p>
                      {result.isCorrect && !lastEvidenceAccepted && (
                        <p className="remediation-copy"><b>Exploration note:</b> This answer counts as effort, but learning progress waits for the prerequisite ideas.</p>
                      )}
                      {!result.isCorrect && misconception && (
                        <p className="remediation-copy"><b>Try this:</b> {misconception.remediation}</p>
                      )}
                    </>
                  ) : exerciseCompleted ? (
                    <><strong>Response saved.</strong><p>Continue when you are ready.</p></>
                  ) : step.assessment ? (
                    <><strong>Your turn.</strong><p>Choose an answer, then revise your thinking if needed.</p></>
                  ) : interactionReady ? (
                    <><strong>Ready to continue.</strong><p>Hold onto what changed—and what stayed true.</p></>
                  ) : (
                    <><strong>Explore first.</strong><p>Use the interaction before moving to the next idea.</p></>
                  )}
                </div>
                {isReview && (result || exerciseCompleted) && (
                  <button className="button button-primary" onClick={finishReview} type="button">
                    {result?.isCorrect || exerciseCompleted ? "Continue learning" : "Rebuild this idea"} <span aria-hidden="true">→</span>
                  </button>
                )}
                {!isReview && (result?.isCorrect || exerciseCompleted || (!step.assessment && interactionReady)) && (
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

function JourneyComplete({
  nextActivity,
  onContinue,
  status,
}: {
  nextActivity: LearningActivity | null;
  onContinue: () => void;
  status: string;
}) {
  const proficient = status === "proficient" || status === "review-due";
  return (
    <motion.div animate={{ opacity: 1, y: 0 }} className="lesson-complete" initial={{ opacity: 0, y: 8 }}>
      <Mascot size="large" />
      <p className="exercise-overline">{proficient ? "Proficiency shown" : "Understanding is growing"}</p>
      <h2 id="lesson-step-heading">{proficient ? "You can use this idea today." : "This idea is taking shape."}</h2>
      <p>{proficient ? "A later review will check whether it stayed with you." : "Mathworld will choose the most useful next variation or foundation."}</p>
      {nextActivity && (
        <button className="button button-primary" onClick={onContinue} type="button">
          {nextActionLabel(nextActivity)} <span aria-hidden="true">→</span>
        </button>
      )}
    </motion.div>
  );
}

function WaitingForReview({
  lessonTitle,
  reviewDueAt,
}: {
  lessonTitle: string;
  reviewDueAt: string | null;
}) {
  return (
    <motion.div animate={{ opacity: 1 }} className="lesson-complete" initial={{ opacity: 0 }}>
      <Mascot size="large" />
      <p className="exercise-overline">Proficient for now</p>
      <h2 id="lesson-step-heading">Let this idea rest.</h2>
      <p>You showed that you can use “{lessonTitle}”. The retention check becomes available {reviewDueAt ? formatReviewDate(reviewDueAt) : "later"}.</p>
      <p className="waiting-note">You can explore another lesson, or return when the review is ready.</p>
    </motion.div>
  );
}

function activityKicker(activity: LearningActivity): string {
  if (activity.kind === "delayed-review") return "Review ready";
  if (activity.kind === "explore") return "Exploration mode";
  if (activity.kind === "wait-for-review") return "Good stopping point";
  return "Continue learning";
}

function activityHeading(activity: LearningActivity, lessonTitle: string): string {
  if (activity.kind === "delayed-review") return `Remember ${lessonTitle.toLowerCase()}?`;
  if (activity.kind === "wait-for-review") return "You have done the useful work for now.";
  return lessonTitle;
}

function accessLabel(access: string): string {
  if (access === "recommended") return "Recommended";
  if (access === "needs-foundation") return "Explore · foundation first";
  return "Available to explore";
}

function nextActionLabel(activity: LearningActivity): string {
  if (activity.kind === "delayed-review") return "Complete the ready review";
  if (activity.kind === "strengthen-foundation") return "Strengthen this foundation";
  if (activity.kind === "continue") return "Continue this idea";
  if (activity.kind === "wait-for-review") return "See the review plan";
  return "Begin the next idea";
}

function formatReviewDate(value: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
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
