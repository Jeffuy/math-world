import type {
  Attempt,
  GeneratedExercise,
  LearnerProgress,
  LearnerResponse,
  Lesson,
  LessonStep,
  PlacementState,
  Skill,
  ValidationResult,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { evidenceQualityForResponse } from "@/learning/mastery/response-evidence";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { seedSkillById } from "@/learning/curriculum/seed";
import { seedLessons } from "@/learning/lessons/seed";
import { createPlacementState } from "@/learning/storage/guest-progress";

export interface PlacementChallenge {
  index: number;
  label: string;
  lesson: Lesson;
  step: LessonStep;
  skill: Skill;
  exercise: GeneratedExercise;
}

const labels: Record<string, string> = {
  "skill-subitize-small-quantities": "See a small group",
  "skill-one-to-one-correspondence": "Count each object once",
  "skill-stable-counting-order": "Keep counting words in order",
  "skill-recognise-numerals": "Read a written number",
  "skill-compare-quantities": "Compare two amounts",
  "skill-cardinality": "Use the last count",
  "skill-zero": "Understand an empty quantity",
  "skill-quantity-conservation": "Keep an amount through a move",
  "skill-connect-numerals-and-quantities": "Match an amount and numeral",
  "skill-order-numbers": "Put numbers in order",
  "skill-number-line-intuition": "Place a number on a line",
  "skill-compose-decompose-quantities": "Build a whole from parts",
  "skill-equivalent-decompositions": "Build a different split",
  "skill-number-bonds": "Read a number bond",
  "skill-equality": "See when values are equal",
  "skill-addition-as-combining": "Join two groups",
  "skill-missing-parts": "Find a missing part",
  "skill-addition-as-increasing": "Grow one quantity",
  "skill-groups-of-ten": "Build one ten",
};

export const placementChallengeCount = seedLessons.length;

export function placementChallengeAt(index: number): PlacementChallenge | null {
  const lesson = seedLessons[index];
  if (!lesson) return null;
  const step = lesson.consolidationSteps.independentPractice;
  const skill = seedSkillById.get(lesson.skillId)!;
  const generated = generateExerciseForStep(lesson, step, lesson.initialSeed + 50_000);
  return {
    index,
    label: labels[skill.id] ?? lesson.title,
    lesson,
    step,
    skill,
    exercise: { ...generated, id: `placement:${generated.id}` },
  };
}

export function beginFoundationPlacement(progress: LearnerProgress): LearnerProgress {
  return advancePlacement({
    ...progress,
    placement: { ...createPlacementState(), status: "in-progress" },
  }, 0, progress.updatedAt);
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

  const skillStates = passed
    ? {
        ...input.progress.skillStates,
        [input.challenge.skill.id]: updateMastery(
          input.progress.skillStates[input.challenge.skill.id] ?? createInitialSkillState(input.challenge.skill.id),
          attempt,
          input.challenge.skill,
        ),
      }
    : input.progress.skillStates;
  const placement: PlacementState = {
    ...input.progress.placement,
    successfulSkillIds: passed
      ? unique([...input.progress.placement.successfulSkillIds, input.challenge.skill.id])
      : input.progress.placement.successfulSkillIds,
    failedSkillIds: passed
      ? input.progress.placement.failedSkillIds
      : unique([...input.progress.placement.failedSkillIds, input.challenge.skill.id]),
    outcomes: {
      ...input.progress.placement.outcomes,
      [input.challenge.skill.id]: passed ? "passed" : "failed",
    },
    recommendedSkillId: input.progress.placement.recommendedSkillId ?? (passed ? null : input.challenge.skill.id),
  };
  const progress = advancePlacement({
    ...input.progress,
    skillStates,
    attempts: [...input.progress.attempts.slice(-49), attempt],
    placement,
    updatedAt: input.attemptedAt,
  }, input.challenge.index + 1, input.attemptedAt);
  return { progress, passed, evidenceWasDirect };
}

function advancePlacement(progress: LearnerProgress, startIndex: number, at: string): LearnerProgress {
  let placement = { ...progress.placement, outcomes: { ...progress.placement.outcomes } };
  for (let index = startIndex; index < placementChallengeCount; index += 1) {
    const challenge = placementChallengeAt(index)!;
    if (placement.outcomes[challenge.skill.id]) continue;
    if (prerequisitesReady(challenge.skill, progress, placement)) {
      return { ...progress, placement: { ...placement, status: "in-progress", currentChallengeIndex: index } };
    }
    placement = {
      ...placement,
      outcomes: { ...placement.outcomes, [challenge.skill.id]: "not-testable" },
      notTestedSkillIds: unique([...placement.notTestedSkillIds, challenge.skill.id]),
    };
  }
  return {
    ...progress,
    placement: { ...placement, status: "completed", currentChallengeIndex: placementChallengeCount, completedAt: at },
  };
}

function prerequisitesReady(skill: Skill, progress: LearnerProgress, placement: PlacementState): boolean {
  return skill.prerequisites.every(({ skillId, requiredMastery }) => {
    if (placement.outcomes[skillId] === "passed") return true;
    const state = progress.skillStates[skillId];
    return Boolean(
      state &&
      state.masteryScore >= requiredMastery &&
      ["proficient", "review-due", "mastered"].includes(state.status),
    );
  });
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}
