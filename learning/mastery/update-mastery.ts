import type {
  Attempt,
  EvidenceByType,
  HintLevel,
  MasteryEvidenceType,
  MasteryStatus,
  Skill,
  SkillState,
} from "@/learning/domain/types";

const CORRECT_EVIDENCE: Record<MasteryEvidenceType, number> = {
  guided: 0.1,
  independent: 0.2,
  transfer: 0.28,
  "misconception-recovery": 0.16,
  placement: 0,
  "delayed-review": 0.3,
};

const INCORRECT_EVIDENCE: Record<MasteryEvidenceType, number> = {
  guided: -0.02,
  independent: -0.04,
  transfer: -0.05,
  "misconception-recovery": -0.03,
  placement: 0,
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
    placement: { successfulAttempts: 0, totalAttempts: 0 },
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
    proficientAt: null,
    reviewDueAt: null,
    masteredAt: null,
    proficiencySource: null,
  };
}

export function evidenceForAttempt(attempt: Attempt): number {
  if (!attempt.validation.isCorrect) return INCORRECT_EVIDENCE[attempt.evidenceType];
  return (
    CORRECT_EVIDENCE[attempt.evidenceType] *
    HINT_MULTIPLIER[attempt.strongestHintLevel]
  );
}

export function masteryStatusAt(
  state: SkillState,
  now: Date,
): MasteryStatus {
  if (
    state.status === "proficient" &&
    state.reviewDueAt !== null &&
    new Date(state.reviewDueAt) <= now
  ) {
    return "review-due";
  }
  return state.status;
}

export function isDelayedReviewDue(state: SkillState, now: Date): boolean {
  return (
    (state.status === "proficient" || state.status === "review-due") &&
    state.reviewDueAt !== null &&
    new Date(state.reviewDueAt) <= now
  );
}

export function meetsProficiencyRequirements(
  state: SkillState,
  skill: Skill,
): boolean {
  const ordinarySuccessfulAttempts =
    state.evidenceByType.guided.successfulAttempts +
    state.evidenceByType.independent.successfulAttempts +
    state.evidenceByType.transfer.successfulAttempts +
    state.evidenceByType["misconception-recovery"].successfulAttempts;

  return (
    state.masteryScore >= skill.mastery.masteryThreshold &&
    ordinarySuccessfulAttempts >= skill.mastery.minimumSuccessfulAttempts &&
    state.evidenceByType.independent.successfulAttempts >=
      skill.mastery.minimumIndependentSuccesses &&
    state.evidenceByType.transfer.successfulAttempts >=
      skill.mastery.minimumTransferSuccesses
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
  const practicedAt = new Date(attempt.attemptedAt);
  const candidate: SkillState = {
    ...current,
    masteryScore,
    successfulAttempts,
    totalAttempts: current.totalAttempts + 1,
    evidenceByType,
    lastPracticedAt: practicedAt.toISOString(),
  };

  if (current.status === "mastered") return candidate;

  if (attempt.evidenceType === "placement") {
    if (!attempt.validation.isCorrect || attempt.evidenceQuality !== "direct") {
      return candidate;
    }
    const reviewDue = new Date(practicedAt);
    reviewDue.setUTCDate(reviewDue.getUTCDate() + skill.mastery.reviewIntervalDays);
    return {
      ...candidate,
      masteryScore: Math.max(candidate.masteryScore, skill.mastery.masteryThreshold),
      status: "proficient",
      proficientAt: practicedAt.toISOString(),
      reviewDueAt: reviewDue.toISOString(),
      masteredAt: null,
      proficiencySource: "placement",
    };
  }

  if (attempt.evidenceType === "delayed-review") {
    const placedProficiency =
      current.proficiencySource === "placement" &&
      current.evidenceByType.placement.successfulAttempts > 0;
    if (
      attempt.validation.isCorrect &&
      isDelayedReviewDue(current, practicedAt) &&
      (meetsProficiencyRequirements(candidate, skill) || placedProficiency)
    ) {
      return {
        ...candidate,
        status: "mastered",
        reviewDueAt: null,
        masteredAt: practicedAt.toISOString(),
      };
    }

    return {
      ...candidate,
      status: "learning",
      reviewDueAt: null,
      masteredAt: null,
      proficiencySource: null,
    };
  }

  if (current.proficiencySource === "placement") {
    if (!attempt.validation.isCorrect) {
      return {
        ...candidate,
        status: "learning",
        reviewDueAt: null,
        proficiencySource: null,
      };
    }
    if (!meetsProficiencyRequirements(candidate, skill)) {
      return { ...candidate, status: current.status };
    }
  }

  if (!meetsProficiencyRequirements(candidate, skill)) {
    return { ...candidate, status: "learning", reviewDueAt: null };
  }

  if (current.status === "proficient" || current.status === "review-due") {
    return { ...candidate, status: current.status };
  }

  const reviewDue = new Date(practicedAt);
  reviewDue.setUTCDate(reviewDue.getUTCDate() + skill.mastery.reviewIntervalDays);
  return {
    ...candidate,
    status: "proficient",
    proficientAt: practicedAt.toISOString(),
    reviewDueAt: reviewDue.toISOString(),
    masteredAt: null,
    proficiencySource: "learning",
  };
}

function roundEvidence(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}
