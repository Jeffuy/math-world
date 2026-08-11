"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { seedSkills } from "@/learning/curriculum/seed";
import type { LearnerProgress, ValidationResult } from "@/learning/domain/types";
import { generateQuantityRecognition } from "@/learning/exercises/generators/quantity-recognition";
import { validateAnswer } from "@/learning/exercises/validation";
import { createInitialSkillState } from "@/learning/mastery/update-mastery";
import {
  createGuestProgress,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";
import {
  advanceCompletedExercise,
  applyExerciseAttempt,
  getExerciseInstanceState,
  getLessonSession,
  INITIAL_QUANTITY_SEED,
  QUANTITY_LESSON_ID,
} from "@/learning/sessions/exercise-session";
import { Mascot } from "@/components/mascot/mascot";
import { MasteryMeter } from "@/components/progress/mastery-meter";

const skill = seedSkills[0]!;
const initialProgress = createGuestProgress(new Date(0));

export function LessonPlayer() {
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState<LearnerProgress>(initialProgress);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const session = getLessonSession(
    progress,
    QUANTITY_LESSON_ID,
    INITIAL_QUANTITY_SEED,
  );
  const seed = session.currentSeed;
  const exercise = generateQuantityRecognition(seed);
  const exerciseState = getExerciseInstanceState(
    progress,
    session,
    exercise.id,
  );
  const exerciseCompleted = exerciseState.completed;
  const skillState = progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setProgress(loadGuestProgress(window.localStorage));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function chooseAnswer(answer: string): void {
    if (exerciseCompleted || result?.isCorrect) return;
    const validation = validateAnswer(exercise, answer);
    const attemptedAt = new Date().toISOString();
    const applied = applyExerciseAttempt({
      progress,
      lessonId: QUANTITY_LESSON_ID,
      initialSeed: INITIAL_QUANTITY_SEED,
      exercise,
      skill,
      answer,
      validation,
      hintsUsed,
      attemptId: globalThis.crypto.randomUUID(),
      attemptedAt,
    });
    setResult(validation);
    setProgress(applied.progress);
    saveGuestProgress(window.localStorage, applied.progress);
  }

  function continueLesson(): void {
    const nextProgress = advanceCompletedExercise(
      progress,
      QUANTITY_LESSON_ID,
      INITIAL_QUANTITY_SEED,
      exercise.id,
    );
    if (nextProgress === progress) return;
    setProgress(nextProgress);
    saveGuestProgress(window.localStorage, nextProgress);
    setHintsUsed(0);
    setResult(null);
  }

  return (
    <div className="lesson-layout">
      <aside className="lesson-sidebar" aria-label="Lesson progress">
        <div>
          <p className="section-kicker">Early number sense</p>
          <h1>Recognise quantities</h1>
          <p>Look for the whole group before counting one by one.</p>
        </div>
        <MasteryMeter score={skillState.masteryScore} />
        <div className="effort-card">
          <span>Effort XP</span>
          <strong>{progress.totalXp}</strong>
          <p>Every thoughtful try counts.</p>
        </div>
        <p className="saved-note"><span aria-hidden="true">✓</span> Progress stays on this device</p>
      </aside>

      <section className="exercise-card" aria-labelledby="exercise-prompt">
        <div className="exercise-meta">
          <span>Quantity spark</span>
          <span>{skillState.successfulAttempts} strong answers</span>
        </div>
        <div className="exercise-rule"><span style={{ width: `${Math.min(100, skillState.masteryScore * 100)}%` }} /></div>

        <AnimatePresence mode="wait">
          <motion.div
            className="exercise-stage"
            key={exercise.id}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <p className="exercise-overline">Take a quick look</p>
            <h2 id="exercise-prompt">{exercise.prompt}</h2>
            <div className="quantity-stage" aria-label={`${exercise.payload.quantity} sparks`}>
              {Array.from({ length: exercise.payload.quantity ?? 0 }, (_, index) => (
                <motion.span
                  className={`quantity-spark quantity-spark-${index + 1}`}
                  key={index}
                  initial={reduceMotion ? false : { scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: index * 0.05, type: "spring", stiffness: 320, damping: 18 }}
                  aria-hidden="true"
                >✦</motion.span>
              ))}
            </div>
            <div className="answer-grid" aria-label="Choose an answer">
              {exercise.payload.options?.map((option) => (
                <button
                  className="answer-button"
                  disabled={exerciseCompleted || result?.isCorrect}
                  key={option}
                  onClick={() => chooseAnswer(String(option))}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="exercise-help">
          {!exerciseCompleted && !result?.isCorrect && (
            <button
              className="hint-button"
              disabled={hintsUsed > 0}
              onClick={() => setHintsUsed(1)}
              type="button"
            >
              <span aria-hidden="true">◇</span> {hintsUsed > 0 ? "Hint used" : "Show a hint"}
            </button>
          )}
          {hintsUsed > 0 && !exerciseCompleted && !result?.isCorrect && (
            <p className="hint-copy">Trace a tiny circle around each spark. Say one number per spark.</p>
          )}
        </div>

        <div className={`feedback-panel ${result ? (result.isCorrect ? "feedback-correct" : "feedback-retry") : ""}`} aria-live="polite">
          {result ? (
            <>
              <Mascot size="small" />
              <div>
                <strong>{result.isCorrect ? "That’s it." : "Keep looking."}</strong>
                <p>{result.feedback}</p>
              </div>
              {result.isCorrect && (
                <button className="button button-primary" onClick={continueLesson} type="button">
                  Next idea <span aria-hidden="true">→</span>
                </button>
              )}
            </>
          ) : exerciseCompleted ? (
            <>
              <Mascot size="small" />
              <div>
                <strong>Exercise complete.</strong>
                <p>Your evidence is saved. Move on when you are ready.</p>
              </div>
              <button className="button button-primary" onClick={continueLesson} type="button">
                Next idea <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            <p>Choose the number that matches the whole group.</p>
          )}
        </div>
      </section>
    </div>
  );
}
