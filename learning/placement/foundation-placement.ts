import type {
  Attempt,
  GeneratedExercise,
  LearnerProgress,
  LearnerResponse,
  Lesson,
  LessonStep,
  Skill,
  ValidationResult,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { evidenceQualityForResponse } from "@/learning/mastery/response-evidence";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { seedSkillById } from "@/learning/curriculum/seed";
import { seedLessonById } from "@/learning/lessons/seed";
import { createPlacementState } from "@/learning/storage/guest-progress";

interface PlacementDefinition {
  lessonId: string;
  label: string;
}

export interface PlacementChallenge {
  index: number;
  label: string;
  lesson: Lesson;
  step: LessonStep;
  skill: Skill;
  exercise: GeneratedExercise;
}

const definitions: PlacementDefinition[] = [
  { lessonId: "lesson-see-small-quantities", label: "See a small group" },
  { lessonId: "lesson-count-each-object-once", label: "Count each object once" },
  { lessonId: "lesson-keep-counting-order", label: "Keep counting words in order" },
  { lessonId: "lesson-cardinality-lab", label: "Use the last count" },
  { lessonId: "lesson-part-whole-workshop", label: "Build a whole from parts" },
  { lessonId: "lesson-addition-combining-studio", label: "Join two groups" },
];

export const placementChallengeCount = definitions.length;

export function placementChallengeAt(index: number): PlacementChallenge | null {
  const definition = definitions[index];
  if (!definition) return null;
  const lesson = seedLessonById.get(definition.lessonId)!;
  const step = lesson.consolidationSteps.independentPractice;
  const skill = seedSkillById.get(lesson.skillId)!;
  const generated = generateExerciseForStep(lesson, step, lesson.initialSeed + 50_000);
  return {
    index,
    label: definition.label,
    lesson,
    step,
    skill,
    exercise: { ...generated, id: `placement:${generated.id}` },
  };
}

export function beginFoundationPlacement(progress: LearnerProgress): LearnerProgress {
  return {
    ...progress,
    placement: {
      ...createPlacementState(),
      status: "in-progress",
    },
  };
}

export function applyPlacementResponse(input: {
  progress: LearnerProgress;
  challenge: PlacementChallenge;
  response: LearnerResponse;
  validation: ValidationResult;
  attemptId: string;
  attemptedAt: string;
}): { progress: LearnerProgress; passed: boolean; evidenceWasDirect: boolean } {
  const evidenceQuality = evidenceQualityForResponse(input.challenge.exercise, input.response);
  const evidenceWasDirect = evidenceQuality === "direct";
  const passed = input.validation.isCorrect && evidenceWasDirect;
  const attempt: Attempt = {
    id: input.attemptId,
    exerciseId: input.challenge.exercise.id,
    skillId: input.challenge.skill.id,
    response: input.response,
    validation: input.validation,
    evidenceType: "placement",
    evidenceQuality,
    representation: input.challenge.step.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    earnedXp: 0,
    attemptedAt: input.attemptedAt,
  };

  if (!passed) {
    return {
      passed,
      evidenceWasDirect,
      progress: {
        ...input.progress,
        attempts: [...input.progress.attempts.slice(-49), attempt],
        placement: {
          ...input.progress.placement,
          status: "completed",
          recommendedSkillId: input.challenge.skill.id,
          completedAt: input.attemptedAt,
        },
        updatedAt: input.attemptedAt,
      },
    };
  }

  const currentState = input.progress.skillStates[input.challenge.skill.id] ??
    createInitialSkillState(input.challenge.skill.id);
  const skillState = updateMastery(currentState, attempt, input.challenge.skill);
  const nextIndex = input.challenge.index + 1;
  const complete = nextIndex >= placementChallengeCount;
  return {
    passed,
    evidenceWasDirect,
    progress: {
      ...input.progress,
      skillStates: {
        ...input.progress.skillStates,
        [input.challenge.skill.id]: skillState,
      },
      attempts: [...input.progress.attempts.slice(-49), attempt],
      placement: {
        ...input.progress.placement,
        status: complete ? "completed" : "in-progress",
        currentChallengeIndex: nextIndex,
        successfulSkillIds: [
          ...new Set([...input.progress.placement.successfulSkillIds, input.challenge.skill.id]),
        ],
        recommendedSkillId: null,
        completedAt: complete ? input.attemptedAt : null,
      },
      updatedAt: input.attemptedAt,
    },
  };
}
