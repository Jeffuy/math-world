import type {
  Attempt,
  ExerciseInstanceState,
  GeneratedExercise,
  LearnerProgress,
  LessonSessionState,
  Skill,
  ValidationResult,
} from "@/learning/domain/types";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { rewardForXpMilestone, xpForExerciseAttempt } from "@/learning/progress/rewards";

export const QUANTITY_LESSON_ID = "lesson-quantity-spark";
export const INITIAL_QUANTITY_SEED = 2026;
export const EXERCISE_SEED_STEP = 97;

export interface ApplyExerciseAttemptInput {
  progress: LearnerProgress;
  lessonId: string;
  initialSeed: number;
  exercise: GeneratedExercise;
  skill: Skill;
  answer: string;
  validation: ValidationResult;
  hintsUsed: number;
  attemptId: string;
  attemptedAt: string;
}

export interface ApplyExerciseAttemptResult {
  progress: LearnerProgress;
  attempt: Attempt;
  acceptedForMastery: boolean;
}

export function nextExerciseSeed(seed: number): number {
  return seed + EXERCISE_SEED_STEP;
}

export function createLessonSession(
  lessonId: string,
  initialSeed: number,
): LessonSessionState {
  return { lessonId, currentSeed: initialSeed, exerciseStates: {} };
}

export function getLessonSession(
  progress: LearnerProgress,
  lessonId: string,
  initialSeed: number,
): LessonSessionState {
  return progress.lessonSessions[lessonId] ?? createLessonSession(lessonId, initialSeed);
}

export function getExerciseInstanceState(
  progress: LearnerProgress,
  session: LessonSessionState,
  exerciseId: string,
): ExerciseInstanceState {
  const stored = session.exerciseStates[exerciseId];
  if (stored) return stored;

  const historicalAttempts = progress.attempts.filter(
    (attempt) => attempt.exerciseId === exerciseId,
  );
  const completedAttempt = historicalAttempts.find(
    (attempt) => attempt.validation.isCorrect,
  );

  return {
    exerciseId,
    attempts: historicalAttempts.length,
    incorrectAttempts: historicalAttempts.filter(
      (attempt) => !attempt.validation.isCorrect,
    ).length,
    awardedXp: Math.min(
      10,
      historicalAttempts.reduce((total, attempt) => total + attempt.earnedXp, 0),
    ),
    completed: completedAttempt !== undefined,
    completedAt: completedAttempt?.attemptedAt ?? null,
  };
}

export function applyExerciseAttempt(
  input: ApplyExerciseAttemptInput,
): ApplyExerciseAttemptResult {
  const session = getLessonSession(input.progress, input.lessonId, input.initialSeed);
  const exerciseState = getExerciseInstanceState(
    input.progress,
    session,
    input.exercise.id,
  );
  const isCurrentExercise = input.exercise.seed === session.currentSeed;
  const acceptedForMastery = isCurrentExercise && !exerciseState.completed;
  const earnedXp = acceptedForMastery
    ? xpForExerciseAttempt(exerciseState, input.validation)
    : 0;
  const attempt: Attempt = {
    id: input.attemptId,
    exerciseId: input.exercise.id,
    skillId: input.exercise.skillId,
    answer: input.answer,
    validation: input.validation,
    hintsUsed: input.hintsUsed,
    earnedXp,
    attemptedAt: input.attemptedAt,
  };

  if (!acceptedForMastery) {
    return {
      attempt,
      acceptedForMastery,
      progress: {
        ...input.progress,
        lessonSessions: {
          ...input.progress.lessonSessions,
          [input.lessonId]: {
            ...session,
            exerciseStates: {
              ...session.exerciseStates,
              [exerciseState.exerciseId]: exerciseState,
            },
          },
        },
        attempts: [...input.progress.attempts.slice(-49), attempt],
        updatedAt: input.attemptedAt,
      },
    };
  }

  const completed = exerciseState.completed || input.validation.isCorrect;
  const nextExerciseState: ExerciseInstanceState = {
    ...exerciseState,
    attempts: exerciseState.attempts + 1,
    incorrectAttempts:
      exerciseState.incorrectAttempts + Number(!input.validation.isCorrect),
    awardedXp: exerciseState.awardedXp + earnedXp,
    completed,
    completedAt: input.validation.isCorrect
      ? input.attemptedAt
      : exerciseState.completedAt,
  };
  const currentSkillState =
    input.progress.skillStates[input.skill.id] ??
    createInitialSkillState(input.skill.id);
  const nextSkillState = updateMastery(currentSkillState, attempt, input.skill);
  const totalXp = input.progress.totalXp + earnedXp;
  const milestone = rewardForXpMilestone(totalXp, input.attemptedAt);

  return {
    attempt,
    acceptedForMastery,
    progress: {
      ...input.progress,
      totalXp,
      skillStates: {
        ...input.progress.skillStates,
        [input.skill.id]: nextSkillState,
      },
      lessonSessions: {
        ...input.progress.lessonSessions,
        [input.lessonId]: {
          ...session,
          exerciseStates: {
            ...session.exerciseStates,
            [nextExerciseState.exerciseId]: nextExerciseState,
          },
        },
      },
      attempts: [...input.progress.attempts.slice(-49), attempt],
      rewards:
        milestone &&
        !input.progress.rewards.some((reward) => reward.id === milestone.id)
          ? [...input.progress.rewards, milestone]
          : input.progress.rewards,
      updatedAt: input.attemptedAt,
    },
  };
}

export function advanceCompletedExercise(
  progress: LearnerProgress,
  lessonId: string,
  initialSeed: number,
  exerciseId: string,
): LearnerProgress {
  const session = getLessonSession(progress, lessonId, initialSeed);
  const exerciseState = getExerciseInstanceState(progress, session, exerciseId);
  if (!exerciseState.completed) return progress;

  return {
    ...progress,
    lessonSessions: {
      ...progress.lessonSessions,
      [lessonId]: {
        ...session,
        currentSeed: nextExerciseSeed(session.currentSeed),
        exerciseStates: {
          ...session.exerciseStates,
          [exerciseState.exerciseId]: exerciseState,
        },
      },
    },
  };
}
