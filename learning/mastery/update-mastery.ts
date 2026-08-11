import type { Attempt, Skill, SkillState } from "@/learning/domain/types";

const EVIDENCE_WITHOUT_HINT = 0.22;
const EVIDENCE_WITH_HINT = 0.12;
const INCORRECT_EVIDENCE = -0.05;

export function createInitialSkillState(skillId: string): SkillState {
  return {
    skillId,
    masteryScore: 0,
    successfulAttempts: 0,
    totalAttempts: 0,
    status: "new",
    lastPracticedAt: null,
    reviewDueAt: null,
  };
}

export function updateMastery(
  current: SkillState,
  attempt: Attempt,
  skill: Skill,
): SkillState {
  const evidence = attempt.validation.isCorrect
    ? attempt.hintsUsed > 0
      ? EVIDENCE_WITH_HINT
      : EVIDENCE_WITHOUT_HINT
    : INCORRECT_EVIDENCE;
  const masteryScore = Math.min(1, Math.max(0, current.masteryScore + evidence));
  const successfulAttempts = current.successfulAttempts + Number(attempt.validation.isCorrect);
  const isMastered =
    masteryScore >= skill.mastery.masteryThreshold &&
    successfulAttempts >= skill.mastery.minimumSuccessfulAttempts;
  const practicedAt = new Date(attempt.attemptedAt);
  const reviewDue = new Date(practicedAt);
  reviewDue.setUTCDate(reviewDue.getUTCDate() + skill.mastery.reviewIntervalDays);

  return {
    ...current,
    masteryScore,
    successfulAttempts,
    totalAttempts: current.totalAttempts + 1,
    status: isMastered ? "mastered" : "learning",
    lastPracticedAt: practicedAt.toISOString(),
    reviewDueAt: isMastered ? reviewDue.toISOString() : null,
  };
}
