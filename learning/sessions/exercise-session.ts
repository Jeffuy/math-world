import type {
  Attempt,
  ExerciseInstanceState,
  GeneratedExercise,
  HintLevel,
  LearnerProgress,
  LessonSessionState,
  MasteryEvidenceType,
  RepresentationKind,
  Skill,
  ValidationResult,
} from "@/learning/domain/types";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { rewardForXpMilestone, xpForExerciseAttempt } from "@/learning/progress/rewards";

export const EXERCISE_SEED_STEP = 97;

export interface ApplyExerciseAttemptInput {
  progress: LearnerProgress;
  lessonId: string;
  initialSeed: number;
  exercise: GeneratedExercise;
  skill: Skill;
  answer: string;
  validation: ValidationResult;
  evidenceType: MasteryEvidenceType;
  representation: RepresentationKind;
  hintsUsed: number;
  strongestHintLevel: 0 | HintLevel;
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
  return {
    lessonId,
    currentSeed: initialSeed,
    currentStepIndex: 0,
    completedStepIds: [],
    exerciseStates: {},
  };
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
    evidenceType: input.evidenceType,
    representation: input.representation,
    hintsUsed: input.hintsUsed,
    strongestHintLevel: input.strongestHintLevel,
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

export function completeLessonStep(
  progress: LearnerProgress,
  lessonId: string,
  initialSeed: number,
  stepId: string,
  nextStepIndex: number,
  exerciseId?: string,
): LearnerProgress {
  const session = getLessonSession(progress, lessonId, initialSeed);
  if (session.completedStepIds.includes(stepId)) return progress;

  if (exerciseId) {
    const exerciseState = getExerciseInstanceState(progress, session, exerciseId);
    if (!exerciseState.completed) return progress;
  }

  return {
    ...progress,
    lessonSessions: {
      ...progress.lessonSessions,
      [lessonId]: {
        ...session,
        currentSeed: exerciseId
          ? nextExerciseSeed(session.currentSeed)
          : session.currentSeed,
        currentStepIndex: nextStepIndex,
        completedStepIds: [...session.completedStepIds, stepId],
      },
    },
  };
}

export function restartLessonJourney(
  progress: LearnerProgress,
  lessonId: string,
  initialSeed: number,
): LearnerProgress {
  const session = getLessonSession(progress, lessonId, initialSeed);
  return {
    ...progress,
    lessonSessions: {
      ...progress.lessonSessions,
      [lessonId]: {
        ...session,
        currentStepIndex: 0,
        completedStepIds: [],
      },
    },
  };
}
