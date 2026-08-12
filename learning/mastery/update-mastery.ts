import type {
  Attempt,
  EvidenceByType,
  HintLevel,
  MasteryEvidenceType,
  Skill,
  SkillState,
} from "@/learning/domain/types";

const CORRECT_EVIDENCE: Record<MasteryEvidenceType, number> = {
  guided: 0.1,
  independent: 0.2,
  transfer: 0.28,
  "misconception-recovery": 0.16,
  "delayed-review": 0.3,
};

const INCORRECT_EVIDENCE: Record<MasteryEvidenceType, number> = {
  guided: -0.02,
  independent: -0.04,
  transfer: -0.05,
  "misconception-recovery": -0.03,
  "delayed-review": -0.06,
};

const HINT_MULTIPLIER: Record<0 | HintLevel, number> = {
  0: 1,
  1: 0.85,
  2: 0.65,
  3: 0.45,
  4: 0.25,
};

export function createEmptyEvidenceByType(): EvidenceByType {
  return {
    guided: { successfulAttempts: 0, totalAttempts: 0 },
    independent: { successfulAttempts: 0, totalAttempts: 0 },
    transfer: { successfulAttempts: 0, totalAttempts: 0 },
    "misconception-recovery": { successfulAttempts: 0, totalAttempts: 0 },
    "delayed-review": { successfulAttempts: 0, totalAttempts: 0 },
  };
}

export function createInitialSkillState(skillId: string): SkillState {
  return {
    skillId,
    masteryScore: 0,
    successfulAttempts: 0,
    totalAttempts: 0,
    evidenceByType: createEmptyEvidenceByType(),
    status: "new",
    lastPracticedAt: null,
    reviewDueAt: null,
  };
}

export function evidenceForAttempt(attempt: Attempt): number {
  if (!attempt.validation.isCorrect) return INCORRECT_EVIDENCE[attempt.evidenceType];
  return (
    CORRECT_EVIDENCE[attempt.evidenceType] *
    HINT_MULTIPLIER[attempt.strongestHintLevel]
  );
}

export function updateMastery(
  current: SkillState,
  attempt: Attempt,
  skill: Skill,
): SkillState {
  const evidence = evidenceForAttempt(attempt);
  const masteryScore = roundEvidence(
    Math.min(1, Math.max(0, current.masteryScore + evidence)),
  );
  const successfulAttempts =
    current.successfulAttempts + Number(attempt.validation.isCorrect);
  const currentEvidence = current.evidenceByType[attempt.evidenceType];
  const evidenceByType: EvidenceByType = {
    ...current.evidenceByType,
    [attempt.evidenceType]: {
      successfulAttempts:
        currentEvidence.successfulAttempts + Number(attempt.validation.isCorrect),
      totalAttempts: currentEvidence.totalAttempts + 1,
    },
  };
  const isMastered =
    masteryScore >= skill.mastery.masteryThreshold &&
    successfulAttempts >= skill.mastery.minimumSuccessfulAttempts &&
    evidenceByType.independent.successfulAttempts >=
      skill.mastery.minimumIndependentSuccesses &&
    evidenceByType.transfer.successfulAttempts >=
      skill.mastery.minimumTransferSuccesses;
  const practicedAt = new Date(attempt.attemptedAt);
  const reviewDue = new Date(practicedAt);
  reviewDue.setUTCDate(reviewDue.getUTCDate() + skill.mastery.reviewIntervalDays);

  return {
    ...current,
    masteryScore,
    successfulAttempts,
    totalAttempts: current.totalAttempts + 1,
    evidenceByType,
    status: isMastered ? "mastered" : "learning",
    lastPracticedAt: practicedAt.toISOString(),
    reviewDueAt: isMastered ? reviewDue.toISOString() : null,
  };
}

function roundEvidence(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}
