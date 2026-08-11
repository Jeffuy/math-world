import type { ExerciseInstanceState, Reward, ValidationResult } from "@/learning/domain/types";

export const MAX_XP_PER_EXERCISE = 10;
const FIRST_INCORRECT_XP = 5;

export function xpForExerciseAttempt(
  exerciseState: ExerciseInstanceState,
  validation: Pick<ValidationResult, "isCorrect">,
): number {
  const remainingXp = Math.max(0, MAX_XP_PER_EXERCISE - exerciseState.awardedXp);
  if (remainingXp === 0) return 0;
  if (validation.isCorrect) return remainingXp;
  if (exerciseState.incorrectAttempts === 0) {
    return Math.min(FIRST_INCORRECT_XP, remainingXp);
  }
  return 0;
}

export function rewardForXpMilestone(totalXp: number, earnedAt: string): Reward | null {
  if (totalXp === 0 || totalXp % 50 !== 0) return null;
  return {
    id: `reward-xp-${totalXp}`,
    kind: "xp-milestone",
    title: `${totalXp} effort XP`,
    earnedAt,
  };
}
