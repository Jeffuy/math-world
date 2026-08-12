import type {
  Attempt,
  EvidenceByType,
  ExerciseInstanceState,
  HintLevel,
  LearnerProgress,
  LessonSessionState,
  Reward,
  SkillState,
  ValidationResult,
} from "@/learning/domain/types";
import { createEmptyEvidenceByType } from "@/learning/mastery/update-mastery";

export const GUEST_PROGRESS_KEY = "mathworld.guest-progress";
export const LEGACY_GUEST_PROGRESS_KEY = "mathworld.guest-progress.v1";
export const CURRENT_PROGRESS_SCHEMA_VERSION = 4;

type OldMasteryStatus = "new" | "learning" | "mastered" | "review-due";

interface LegacyAttempt {
  id: string;
  exerciseId: string;
  skillId: string;
  answer: string;
  validation: ValidationResult;
  hintsUsed: number;
  earnedXp: number;
  attemptedAt: string;
}

interface LegacySkillState {
  skillId: string;
  masteryScore: number;
  successfulAttempts: number;
  totalAttempts: number;
  status: OldMasteryStatus;
  lastPracticedAt: string | null;
  reviewDueAt: string | null;
}

type VersionThreeSkillState = LegacySkillState & {
  evidenceByType: EvidenceByType;
};

type LegacyLessonSession = Omit<
  LessonSessionState,
  "currentStepIndex" | "completedStepIds"
>;

interface LegacyProgressBase<TSkillState, TAttempt> {
  learnerId: string;
  totalXp: number;
  currentStreak: number;
  skillStates: Record<string, TSkillState>;
  attempts: TAttempt[];
  rewards: Reward[];
  updatedAt: string;
}

type VersionOneProgress = LegacyProgressBase<LegacySkillState, LegacyAttempt> & {
  schemaVersion: 1;
};
type VersionTwoProgress = LegacyProgressBase<LegacySkillState, LegacyAttempt> & {
  schemaVersion: 2;
  lessonSessions: Record<string, LegacyLessonSession>;
};
type VersionThreeProgress = LegacyProgressBase<VersionThreeSkillState, Attempt> & {
  schemaVersion: 3;
  lessonSessions: Record<string, LessonSessionState>;
};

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
    return isVersionFourProgress(value) ? value : createGuestProgress(now);
  }
  if (value.schemaVersion === 3) {
    return isVersionThreeProgress(value)
      ? migrateVersionThree(value)
      : createGuestProgress(now);
  }
  if (value.schemaVersion === 2) {
    return isVersionTwoProgress(value)
      ? migrateOldProgress(value, value.lessonSessions)
      : createGuestProgress(now);
  }
  if (value.schemaVersion === 1) {
    return isVersionOneProgress(value)
      ? migrateOldProgress(value, {})
      : createGuestProgress(now);
  }
  return createGuestProgress(now);
}

function migrateVersionThree(progress: VersionThreeProgress): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    skillStates: Object.fromEntries(
      Object.entries(progress.skillStates).map(([skillId, state]) => [
        skillId,
        migrateVersionThreeSkillState(state),
      ]),
    ),
  };
}

function migrateVersionThreeSkillState(state: VersionThreeSkillState): SkillState {
  const wasPrematurelyMastered =
    state.status === "mastered" || state.status === "review-due";
  return {
    ...state,
    status: wasPrematurelyMastered ? "proficient" : state.status,
    proficientAt: wasPrematurelyMastered ? state.lastPracticedAt : null,
    masteredAt: null,
  };
}

function migrateOldProgress(
  progress: VersionOneProgress | VersionTwoProgress,
  lessonSessions: Record<string, LegacyLessonSession>,
): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    attempts: progress.attempts.map(migrateLegacyAttempt),
    skillStates: Object.fromEntries(
      Object.entries(progress.skillStates).map(([skillId, state]) => [
        skillId,
        migrateLegacySkillState(state),
      ]),
    ),
    lessonSessions: Object.fromEntries(
      Object.entries(lessonSessions).map(([lessonId, session]) => [
        lessonId,
        { ...session, currentStepIndex: 0, completedStepIds: [] },
      ]),
    ),
  };
}

function migrateLegacyAttempt(attempt: LegacyAttempt): Attempt {
  return {
    ...attempt,
    evidenceType: "independent",
    representation: "objects",
    strongestHintLevel: Math.min(4, attempt.hintsUsed) as 0 | HintLevel,
  };
}

function migrateLegacySkillState(state: LegacySkillState): SkillState {
  const evidenceByType = createEmptyEvidenceByType();
  evidenceByType.independent = {
    successfulAttempts: state.successfulAttempts,
    totalAttempts: state.totalAttempts,
  };
  return migrateVersionThreeSkillState({ ...state, evidenceByType });
}

function isVersionFourProgress(value: unknown): value is LearnerProgress {
  return (
    isRecord(value) &&
    isSharedProgressBase(value) &&
    isRecordOf(value.skillStates, isSkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isAttempt) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  );
}

function isVersionThreeProgress(value: unknown): value is VersionThreeProgress {
  return (
    isRecord(value) &&
    isSharedProgressBase(value) &&
    isRecordOf(value.skillStates, isVersionThreeSkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isAttempt) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  );
}

function isVersionTwoProgress(value: unknown): value is VersionTwoProgress {
  return (
    isRecord(value) &&
    isOldProgressBase(value) &&
    isRecordOf(value.lessonSessions, isLegacyLessonSession)
  );
}

function isVersionOneProgress(value: unknown): value is VersionOneProgress {
  return isRecord(value) && isOldProgressBase(value);
}

function isSharedProgressBase(value: Record<string, unknown>): boolean {
  return (
    typeof value.learnerId === "string" &&
    isNonNegativeNumber(value.totalXp) &&
    isNonNegativeInteger(value.currentStreak) &&
    Array.isArray(value.rewards) &&
    value.rewards.every(isReward) &&
    isIsoDate(value.updatedAt)
  );
}

function isOldProgressBase(value: Record<string, unknown>): boolean {
  return (
    isSharedProgressBase(value) &&
    isRecordOf(value.skillStates, isLegacySkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isLegacyAttempt)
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

function isLegacyAttempt(value: unknown): value is LegacyAttempt {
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

function isAttempt(value: unknown): value is Attempt {
  const current = value as Record<string, unknown>;
  return (
    isLegacyAttempt(value) &&
    ["guided", "independent", "transfer", "misconception-recovery", "delayed-review"].includes(String(current.evidenceType)) &&
    ["objects", "structured-dots", "number-words", "numerals", "part-whole", "story", "equation", "number-line"].includes(String(current.representation)) &&
    Number.isSafeInteger(current.strongestHintLevel) &&
    Number(current.strongestHintLevel) >= 0 &&
    Number(current.strongestHintLevel) <= 4
  );
}

function isLegacySkillState(value: unknown): value is LegacySkillState {
  return (
    isRecord(value) &&
    typeof value.skillId === "string" &&
    isNonNegativeNumber(value.masteryScore) &&
    value.masteryScore <= 1 &&
    isNonNegativeInteger(value.successfulAttempts) &&
    isNonNegativeInteger(value.totalAttempts) &&
    ["new", "learning", "mastered", "review-due"].includes(String(value.status)) &&
    isNullableIsoDate(value.lastPracticedAt) &&
    isNullableIsoDate(value.reviewDueAt)
  );
}

function isVersionThreeSkillState(value: unknown): value is VersionThreeSkillState {
  return (
    isLegacySkillState(value) &&
    isEvidenceByType((value as unknown as Record<string, unknown>).evidenceByType)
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
    ["new", "learning", "proficient", "review-due", "mastered"].includes(String(value.status)) &&
    isNullableIsoDate(value.lastPracticedAt) &&
    isNullableIsoDate(value.proficientAt) &&
    isNullableIsoDate(value.reviewDueAt) &&
    isNullableIsoDate(value.masteredAt) &&
    isEvidenceByType(value.evidenceByType)
  );
}

function isEvidenceByType(value: unknown): value is EvidenceByType {
  if (!isRecord(value)) return false;
  return ["guided", "independent", "transfer", "misconception-recovery", "delayed-review"].every((key) => {
    const count = value[key];
    return isRecord(count) && isNonNegativeInteger(count.successfulAttempts) && isNonNegativeInteger(count.totalAttempts);
  });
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

function isLegacyLessonSession(value: unknown): value is LegacyLessonSession {
  return (
    isRecord(value) &&
    typeof value.lessonId === "string" &&
    Number.isSafeInteger(value.currentSeed) &&
    isRecordOf(value.exerciseStates, isExerciseInstanceState)
  );
}

function isLessonSessionState(value: unknown): value is LessonSessionState {
  const current = value as Record<string, unknown>;
  return (
    isLegacyLessonSession(value) &&
    isNonNegativeInteger(current.currentStepIndex) &&
    Array.isArray(current.completedStepIds) &&
    current.completedStepIds.every((stepId: unknown) => typeof stepId === "string")
  );
}

function isReward(value: unknown): value is Reward {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    ["xp-milestone", "skill-mastered", "review-complete"].includes(String(value.kind)) &&
    typeof value.title === "string" &&
    isIsoDate(value.earnedAt)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecordOf<T>(value: unknown, validator: (entry: unknown) => entry is T): value is Record<string, T> {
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
