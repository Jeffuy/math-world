import type {
  Attempt,
  ExerciseInstanceState,
  LearnerProgress,
  LessonSessionState,
  Reward,
  SkillState,
  ValidationResult,
} from "@/learning/domain/types";

export const GUEST_PROGRESS_KEY = "mathworld.guest-progress";
export const LEGACY_GUEST_PROGRESS_KEY = "mathworld.guest-progress.v1";
export const CURRENT_PROGRESS_SCHEMA_VERSION = 2;

type VersionOneProgress = Omit<
  LearnerProgress,
  "schemaVersion" | "lessonSessions"
> & { schemaVersion: 1 };

export function createGuestProgress(now = new Date()): LearnerProgress {
  return {
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    learnerId: "guest",
    totalXp: 0,
    currentStreak: 0,
    skillStates: {},
    lessonSessions: {},
    attempts: [],
    rewards: [],
    updatedAt: now.toISOString(),
  };
}

export function loadGuestProgress(
  storage: Pick<Storage, "getItem">,
  now = new Date(),
): LearnerProgress {
  const raw =
    storage.getItem(GUEST_PROGRESS_KEY) ??
    storage.getItem(LEGACY_GUEST_PROGRESS_KEY);
  if (!raw) return createGuestProgress(now);

  try {
    return normalizeGuestProgress(JSON.parse(raw), now);
  } catch {
    return createGuestProgress(now);
  }
}

export function saveGuestProgress(
  storage: Pick<Storage, "setItem">,
  progress: LearnerProgress,
): void {
  storage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
}

export function normalizeGuestProgress(
  value: unknown,
  now = new Date(),
): LearnerProgress {
  if (!isRecord(value)) return createGuestProgress(now);

  if (value.schemaVersion === CURRENT_PROGRESS_SCHEMA_VERSION) {
    return isVersionTwoProgress(value)
      ? value
      : createGuestProgress(now);
  }

  if (value.schemaVersion === 1) {
    return isVersionOneProgress(value)
      ? migrateVersionOne(value)
      : createGuestProgress(now);
  }

  return createGuestProgress(now);
}

function migrateVersionOne(progress: VersionOneProgress): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    lessonSessions: {},
  };
}

function isVersionTwoProgress(value: unknown): value is LearnerProgress {
  return (
    isRecord(value) &&
    isProgressBase(value) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  );
}

function isVersionOneProgress(value: unknown): value is VersionOneProgress {
  return isRecord(value) && isProgressBase(value);
}

function isProgressBase(value: Record<string, unknown>): boolean {
  return (
    typeof value.learnerId === "string" &&
    isNonNegativeNumber(value.totalXp) &&
    isNonNegativeInteger(value.currentStreak) &&
    isRecordOf(value.skillStates, isSkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isAttempt) &&
    Array.isArray(value.rewards) &&
    value.rewards.every(isReward) &&
    isIsoDate(value.updatedAt)
  );
}

function isValidationResult(value: unknown): value is ValidationResult {
  return (
    isRecord(value) &&
    typeof value.isCorrect === "boolean" &&
    typeof value.normalizedAnswer === "string" &&
    typeof value.expectedAnswer === "string" &&
    typeof value.feedback === "string" &&
    (value.misconceptionId === undefined ||
      typeof value.misconceptionId === "string")
  );
}

function isAttempt(value: unknown): value is Attempt {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.exerciseId === "string" &&
    typeof value.skillId === "string" &&
    typeof value.answer === "string" &&
    isValidationResult(value.validation) &&
    isNonNegativeInteger(value.hintsUsed) &&
    isNonNegativeNumber(value.earnedXp) &&
    value.earnedXp <= 10 &&
    isIsoDate(value.attemptedAt)
  );
}

function isSkillState(value: unknown): value is SkillState {
  return (
    isRecord(value) &&
    typeof value.skillId === "string" &&
    isNonNegativeNumber(value.masteryScore) &&
    value.masteryScore <= 1 &&
    isNonNegativeInteger(value.successfulAttempts) &&
    isNonNegativeInteger(value.totalAttempts) &&
    ["new", "learning", "mastered", "review-due"].includes(
      String(value.status),
    ) &&
    isNullableIsoDate(value.lastPracticedAt) &&
    isNullableIsoDate(value.reviewDueAt)
  );
}

function isExerciseInstanceState(value: unknown): value is ExerciseInstanceState {
  return (
    isRecord(value) &&
    typeof value.exerciseId === "string" &&
    isNonNegativeInteger(value.attempts) &&
    isNonNegativeInteger(value.incorrectAttempts) &&
    isNonNegativeNumber(value.awardedXp) &&
    value.awardedXp <= 10 &&
    typeof value.completed === "boolean" &&
    isNullableIsoDate(value.completedAt)
  );
}

function isLessonSessionState(value: unknown): value is LessonSessionState {
  return (
    isRecord(value) &&
    typeof value.lessonId === "string" &&
    Number.isSafeInteger(value.currentSeed) &&
    isRecordOf(value.exerciseStates, isExerciseInstanceState)
  );
}

function isReward(value: unknown): value is Reward {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    ["xp-milestone", "skill-mastered", "review-complete"].includes(
      String(value.kind),
    ) &&
    typeof value.title === "string" &&
    isIsoDate(value.earnedAt)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecordOf<T>(
  value: unknown,
  validator: (entry: unknown) => entry is T,
): value is Record<string, T> {
  return isRecord(value) && Object.values(value).every(validator);
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isNullableIsoDate(value: unknown): value is string | null {
  return value === null || isIsoDate(value);
}
