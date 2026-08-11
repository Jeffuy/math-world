import type { Attempt, Reward } from "@/learning/domain/types";

export function xpForAttempt(attempt: Pick<Attempt, "validation">): number {
  return attempt.validation.isCorrect ? 10 : 5;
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
