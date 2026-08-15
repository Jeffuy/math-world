import type {
  Attempt,
  EvidenceByType,
  EvidenceQuality,
  ExerciseInstanceState,
  HintLevel,
  LearnerProgress,
  LearnerResponse,
  LessonSessionState,
  MasteryEvidenceType,
  PlacementState,
  RepresentationKind,
  Reward,
  SkillState,
  ValidationResult,
} from "@/learning/domain/types";
import {
  createEmptyEvidenceByType,
} from "@/learning/mastery/update-mastery";

export const GUEST_PROGRESS_KEY = "mathworld.guest-progress";
export const LEGACY_GUEST_PROGRESS_KEY = "mathworld.guest-progress.v1";
export const CURRENT_PROGRESS_SCHEMA_VERSION = 5;

type OldMasteryStatus = "new" | "learning" | "mastered" | "review-due";

interface LegacyValidationResult {
  isCorrect: boolean;
  normalizedAnswer: string;
  expectedAnswer: string;
  feedback: string;
  misconceptionId?: string;
}

interface LegacyAttempt {
  id: string;
  exerciseId: string;
  skillId: string;
  answer: string;
  validation: LegacyValidationResult;
  hintsUsed: number;
  earnedXp: number;
  attemptedAt: string;
}

interface LegacyTypedAttempt extends LegacyAttempt {
  evidenceType: MasteryEvidenceType;
  representation: RepresentationKind;
  strongestHintLevel: 0 | HintLevel;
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
type VersionThreeProgress = LegacyProgressBase<VersionThreeSkillState, LegacyTypedAttempt> & {
  schemaVersion: 3;
  lessonSessions: Record<string, LessonSessionState>;
};
type VersionFourProgress = LegacyProgressBase<SkillState, LegacyTypedAttempt> & {
  schemaVersion: 4;
  lessonSessions: Record<string, LessonSessionState>;
};

type StoredVersionFourProgress = Omit<VersionFourProgress, "skillStates"> & {
  skillStates: Record<string, Omit<SkillState, "proficiencySource">>;
};

export function createPlacementState(): PlacementState {
  return {
    status: "not-started",
    currentChallengeIndex: 0,
    successfulSkillIds: [],
    failedSkillIds: [],
    notTestedSkillIds: [],
    outcomes: {},
    recommendedSkillId: null,
    completedAt: null,
  };
}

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
    placement: createPlacementState(),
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
    return normalizeVersionFiveProgress(value) ?? createGuestProgress(now);
  }
  if (value.schemaVersion === 4) {
    return isVersionFourProgress(value)
      ? migrateVersionFour(value)
      : createGuestProgress(now);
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

function migrateVersionFour(progress: StoredVersionFourProgress): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    attempts: progress.attempts.map((attempt) =>
      migrateLegacyAttempt(attempt, attempt.evidenceType, attempt.representation),
    ),
    skillStates: Object.fromEntries(
      Object.entries(progress.skillStates).map(([skillId, state]) => [
        skillId,
        withCurrentSkillFields(state),
      ]),
    ),
    placement: createPlacementState(),
  };
}

function migrateVersionThree(progress: VersionThreeProgress): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    attempts: progress.attempts.map((attempt) =>
      migrateLegacyAttempt(attempt, attempt.evidenceType, attempt.representation),
    ),
    skillStates: Object.fromEntries(
      Object.entries(progress.skillStates).map(([skillId, state]) => [
        skillId,
        migrateVersionThreeSkillState(state),
      ]),
    ),
    placement: createPlacementState(),
  };
}

function migrateVersionThreeSkillState(state: VersionThreeSkillState): SkillState {
  const wasPrematurelyMastered =
    state.status === "mastered" || state.status === "review-due";
  return withCurrentSkillFields({
    ...state,
    status: wasPrematurelyMastered ? "proficient" : state.status,
    proficientAt: wasPrematurelyMastered ? state.lastPracticedAt : null,
    masteredAt: null,
  });
}

function migrateOldProgress(
  progress: VersionOneProgress | VersionTwoProgress,
  lessonSessions: Record<string, LegacyLessonSession>,
): LearnerProgress {
  return {
    ...progress,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    attempts: progress.attempts.map((attempt) =>
      migrateLegacyAttempt(attempt, "independent", "objects"),
    ),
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
    placement: createPlacementState(),
  };
}

function migrateLegacyAttempt(
  attempt: LegacyAttempt,
  evidenceType: MasteryEvidenceType,
  representation: RepresentationKind,
): Attempt {
  const normalizedResponse: LearnerResponse = {
    mode: "choice",
    value: attempt.validation.normalizedAnswer,
  };
  return {
    id: attempt.id,
    exerciseId: attempt.exerciseId,
    skillId: attempt.skillId,
    response: { mode: "choice", value: attempt.answer },
    validation: {
      isCorrect: attempt.validation.isCorrect,
      normalizedResponse,
      feedback: attempt.validation.feedback,
      ...(attempt.validation.misconceptionId
        ? { misconceptionId: attempt.validation.misconceptionId }
        : {}),
    },
    evidenceType,
    evidenceQuality: "supporting",
    representation,
    hintsUsed: attempt.hintsUsed,
    strongestHintLevel: Math.min(4, attempt.hintsUsed) as 0 | HintLevel,
    earnedXp: attempt.earnedXp,
    attemptedAt: attempt.attemptedAt,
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

function normalizeVersionFiveProgress(value: unknown): LearnerProgress | null {
  if (!(
    isRecord(value) &&
    isSharedProgressBase(value) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isAttempt) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  )) return null;
  const skillStates = normalizeSkillStates(value.skillStates);
  if (!skillStates) return null;
  const placement = normalizePlacementState(value.placement) ?? createPlacementState();
  return {
    ...value,
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    skillStates,
    placement,
    attempts: value.attempts.map(normalizeCurrentAttempt),
  } as LearnerProgress;
}

function normalizeCurrentAttempt(attempt: Attempt): Attempt {
  const response = normalizeCurrentResponse(attempt.response);
  const normalizedResponse = attempt.validation.normalizedResponse
    ? normalizeCurrentResponse(attempt.validation.normalizedResponse)
    : null;
  return {
    ...attempt,
    response,
    validation: {
      ...attempt.validation,
      normalizedResponse,
    },
  };
}

function normalizeCurrentResponse(response: LearnerResponse): LearnerResponse {
  if (response.mode !== "touch-sequence") return response;
  const legacy = response as unknown as { touchHistory?: string[]; touchedIds?: string[] };
  return {
    mode: "touch-sequence",
    touchHistory: [...(legacy.touchHistory ?? legacy.touchedIds ?? [])],
  };
}

function isVersionFourProgress(value: unknown): value is StoredVersionFourProgress {
  return (
    isRecord(value) &&
    isSharedProgressBase(value) &&
    isRecordOf(value.skillStates, isStoredSkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isLegacyTypedAttempt) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  );
}

function isVersionThreeProgress(value: unknown): value is VersionThreeProgress {
  return (
    isRecord(value) &&
    isSharedProgressBase(value) &&
    isRecordOf(value.skillStates, isVersionThreeSkillState) &&
    Array.isArray(value.attempts) &&
    value.attempts.every(isLegacyTypedAttempt) &&
    isRecordOf(value.lessonSessions, isLessonSessionState)
  );
}

function isVersionTwoProgress(value: unknown): value is VersionTwoProgress {
  return isRecord(value) && isOldProgressBase(value) && isRecordOf(value.lessonSessions, isLegacyLessonSession);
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

function isLegacyValidationResult(value: unknown): value is LegacyValidationResult {
  return (
    isRecord(value) &&
    typeof value.isCorrect === "boolean" &&
    typeof value.normalizedAnswer === "string" &&
    typeof value.expectedAnswer === "string" &&
    typeof value.feedback === "string" &&
    (value.misconceptionId === undefined || typeof value.misconceptionId === "string")
  );
}

function isLegacyAttempt(value: unknown): value is LegacyAttempt {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.exerciseId === "string" &&
    typeof value.skillId === "string" &&
    typeof value.answer === "string" &&
    isLegacyValidationResult(value.validation) &&
    isNonNegativeInteger(value.hintsUsed) &&
    isNonNegativeNumber(value.earnedXp) &&
    value.earnedXp <= 10 &&
    isIsoDate(value.attemptedAt)
  );
}

function isLegacyTypedAttempt(value: unknown): value is LegacyTypedAttempt {
  return (
    isLegacyAttempt(value) &&
    isEvidenceType((value as unknown as Record<string, unknown>).evidenceType) &&
    isRepresentation((value as unknown as Record<string, unknown>).representation) &&
    isHintLevel((value as unknown as Record<string, unknown>).strongestHintLevel)
  );
}

function isValidationResult(value: unknown): value is ValidationResult {
  return (
    isRecord(value) &&
    typeof value.isCorrect === "boolean" &&
    (value.normalizedResponse === null || isLearnerResponse(value.normalizedResponse)) &&
    typeof value.feedback === "string" &&
    (value.issue === undefined || [
      "empty", "too-small", "too-large", "skipped-object", "repeated-object",
      "unexpected-object", "missing-item", "repeated-item", "wrong-order",
      "invalid-total", "duplicate-decomposition", "invalid-unit", "invalid-position", "invalid-response",
    ].includes(String(value.issue))) &&
    (value.misconceptionId === undefined || typeof value.misconceptionId === "string")
  );
}

function isAttempt(value: unknown): value is Attempt {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.exerciseId === "string" &&
    typeof value.skillId === "string" &&
    isLearnerResponse(value.response) &&
    isValidationResult(value.validation) &&
    isEvidenceType(value.evidenceType) &&
    isEvidenceQuality(value.evidenceQuality) &&
    isRepresentation(value.representation) &&
    isNonNegativeInteger(value.hintsUsed) &&
    isHintLevel(value.strongestHintLevel) &&
    isNonNegativeNumber(value.earnedXp) &&
    value.earnedXp <= 10 &&
    isIsoDate(value.attemptedAt)
  );
}

function isLearnerResponse(value: unknown): value is LearnerResponse {
  if (!isRecord(value)) return false;
  if (value.mode === "choice" || value.mode === "numeric-input") {
    return (
      typeof value.value === "string" &&
      (value.mode !== "numeric-input" ||
        value.visualMode === undefined ||
        value.visualMode === "brief" ||
        value.visualMode === "persistent")
    );
  }
  if (value.mode === "touch-sequence") {
    const history = value.touchHistory ?? value.touchedIds;
    return Array.isArray(history) && history.every((id) => typeof id === "string");
  }
  if (value.mode === "ordered-sequence") {
    return Array.isArray(value.values) && value.values.every((entry) => typeof entry === "string");
  }
  if (value.mode === "number-line-placement") {
    return typeof value.value === "number" && Number.isFinite(value.value);
  }
  if (value.mode === "ten-unit-build") {
    return typeof value.onesInUnit === "number" && Number.isSafeInteger(value.onesInUnit) && value.onesInUnit >= 0;
  }
  return (
    value.mode === "part-whole-build" &&
    Number.isSafeInteger(value.partA) &&
    Number.isSafeInteger(value.partB)
  );
}

function isLegacySkillState(value: unknown): value is LegacySkillState {
  return (
    isRecord(value) &&
    typeof value.skillId === "string" &&
    isNonNegativeNumber(value.masteryScore) && value.masteryScore <= 1 &&
    isNonNegativeInteger(value.successfulAttempts) &&
    isNonNegativeInteger(value.totalAttempts) &&
    ["new", "learning", "mastered", "review-due"].includes(String(value.status)) &&
    isNullableIsoDate(value.lastPracticedAt) &&
    isNullableIsoDate(value.reviewDueAt)
  );
}

function isVersionThreeSkillState(value: unknown): value is VersionThreeSkillState {
  return isLegacySkillState(value) && isEvidenceByType((value as unknown as Record<string, unknown>).evidenceByType);
}

function isStoredSkillState(value: unknown): value is Omit<SkillState, "proficiencySource"> & { proficiencySource?: SkillState["proficiencySource"] } {
  return (
    isRecord(value) &&
    typeof value.skillId === "string" &&
    isNonNegativeNumber(value.masteryScore) && value.masteryScore <= 1 &&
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
    isNonNegativeNumber(value.awardedXp) && value.awardedXp <= 10 &&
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
  return (
    isLegacyLessonSession(value) &&
    isNonNegativeInteger((value as unknown as Record<string, unknown>).currentStepIndex) &&
    Array.isArray((value as unknown as Record<string, unknown>).completedStepIds) &&
    ((value as unknown as Record<string, unknown>).completedStepIds as unknown[]).every((id) => typeof id === "string")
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

function isEvidenceType(value: unknown): value is MasteryEvidenceType {
  return ["guided", "independent", "transfer", "misconception-recovery", "placement", "delayed-review"].includes(String(value));
}

function normalizeSkillStates(value: unknown): Record<string, SkillState> | null {
  if (!isRecord(value)) return null;
  const entries = Object.entries(value);
  if (!entries.every(([, state]) => isStoredSkillState(state))) return null;
  const normalized: Record<string, SkillState> = {};
  for (const [skillId, state] of entries) {
    if (!isStoredSkillState(state)) return null;
    normalized[skillId] = withCurrentSkillFields(state);
  }
  return normalized;
}

function withCurrentSkillFields(
  state: Omit<SkillState, "proficiencySource"> & { proficiencySource?: SkillState["proficiencySource"] },
): SkillState {
  const evidenceByType = {
    ...state.evidenceByType,
    placement: state.evidenceByType.placement ?? {
      successfulAttempts: 0,
      totalAttempts: 0,
    },
  };
  return {
    ...state,
    evidenceByType,
    proficiencySource:
      state.proficiencySource ??
      (["proficient", "review-due", "mastered"].includes(state.status)
        ? "learning"
        : null),
  };
}

function normalizePlacementState(value: unknown): PlacementState | null {
  if (!(
    isRecord(value) &&
    ["not-started", "in-progress", "completed"].includes(String(value.status)) &&
    isNonNegativeInteger(value.currentChallengeIndex) &&
    Array.isArray(value.successfulSkillIds) &&
    value.successfulSkillIds.every((id) => typeof id === "string") &&
    (value.recommendedSkillId === null || typeof value.recommendedSkillId === "string") &&
    isNullableIsoDate(value.completedAt)
  )) return null;
  const failedSkillIds = Array.isArray(value.failedSkillIds) && value.failedSkillIds.every((id) => typeof id === "string")
    ? value.failedSkillIds
    : [];
  const notTestedSkillIds = Array.isArray(value.notTestedSkillIds) && value.notTestedSkillIds.every((id) => typeof id === "string")
    ? value.notTestedSkillIds
    : [];
  const outcomes = isRecord(value.outcomes) && Object.values(value.outcomes).every((outcome) => ["passed", "failed", "not-testable"].includes(String(outcome)))
    ? value.outcomes as PlacementState["outcomes"]
    : Object.fromEntries([
        ...value.successfulSkillIds.map((id) => [id, "passed" as const]),
        ...failedSkillIds.map((id) => [id, "failed" as const]),
        ...notTestedSkillIds.map((id) => [id, "not-testable" as const]),
      ]);
  return {
    status: value.status as PlacementState["status"],
    currentChallengeIndex: value.currentChallengeIndex,
    successfulSkillIds: value.successfulSkillIds,
    failedSkillIds,
    notTestedSkillIds,
    outcomes,
    recommendedSkillId: value.recommendedSkillId,
    completedAt: value.completedAt,
  };
}

function isEvidenceQuality(value: unknown): value is EvidenceQuality {
  return value === "supporting" || value === "direct";
}

function isRepresentation(value: unknown): value is RepresentationKind {
  return ["objects", "structured-dots", "number-words", "numerals", "part-whole", "story", "equation", "number-line"].includes(String(value));
}

function isHintLevel(value: unknown): value is 0 | HintLevel {
  return Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= 4;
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
