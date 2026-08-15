export type SkillReleaseStatus = "available" | "coming-soon" | "hidden";

export type RepresentationKind =
  | "objects"
  | "structured-dots"
  | "number-words"
  | "numerals"
  | "part-whole"
  | "number-bond"
  | "ten-unit"
  | "story"
  | "equation"
  | "number-line";

export type MasteryEvidenceType =
  | "guided"
  | "independent"
  | "transfer"
  | "misconception-recovery"
  | "placement"
  | "delayed-review";

export type LanguageComplexity = "visual" | "minimal" | "plain" | "formal";

export type HintLevel = 1 | 2 | 3 | 4;

export interface MasteryConfiguration {
  masteryThreshold: number;
  minimumSuccessfulAttempts: number;
  minimumIndependentSuccesses: number;
  minimumTransferSuccesses: number;
  reviewIntervalDays: number;
}

export interface SkillPrerequisite {
  skillId: string;
  requiredMastery: number;
}

export interface Skill {
  id: string;
  slug: string;
  title: string;
  domain: string;
  mathematicalIdea: string;
  prerequisites: SkillPrerequisite[];
  learningObjectives: string[];
  representations: RepresentationKind[];
  misconceptionIds: string[];
  mastery: MasteryConfiguration;
  releaseStatus: SkillReleaseStatus;
}

export type LessonPhase =
  | "see"
  | "touch"
  | "discover"
  | "guided"
  | "independent"
  | "explain"
  | "transfer"
  | "review"
  | "master";

export type LessonStepPurpose =
  | "teach"
  | "discover"
  | "practise"
  | "assess"
  | "remediate"
  | "reflect"
  | "review";

export type LessonInteractionKind =
  | "explanation"
  | "worked-example"
  | "notice"
  | "brief-visual"
  | "numeral-gallery"
  | "remove-to-zero"
  | "touch-count"
  | "rearrange"
  | "part-whole-builder"
  | "number-line-explore"
  | "combine-groups"
  | "increase-group"
  | "regroup-ten"
  | "question"
  | "select-answer"
  | "teach-mascot"
  | "reflection";

export type ResponseMode =
  | "choice"
  | "numeric-input"
  | "touch-sequence"
  | "ordered-sequence"
  | "part-whole-build"
  | "ten-unit-build"
  | "number-line-placement";

export type EvidenceQuality = "supporting" | "direct";

export interface DifficultyProfile {
  quantityRange: { min: number; max: number };
  visualSupport: "full" | "partial" | "none";
  reasoningSteps: 1 | 2 | 3;
  transferDistance: "same-context" | "new-representation" | "new-context";
  symbolicLoad: "none" | "label" | "expression";
}

export interface ProgressiveHint {
  level: HintLevel;
  kind: "visual-cue" | "attention-cue" | "strategy" | "worked-step";
  text: string;
}

export interface LessonChoice {
  value: string;
  label: string;
  objectQuantity?: number;
  numberBond?: NumberBondContent;
}

export type PresentationField =
  | "quantity"
  | "groupA"
  | "groupB"
  | "total"
  | "targetValue"
  | "startValue"
  | "changeValue";

export interface NumberBondContent {
  whole: number;
  partA: number;
  partB: number;
  showLabels?: boolean;
}

export interface SequenceFeedback {
  repeatedItem: string;
  missingItem: string;
  wrongOrder: string;
}

export interface TeachingExplanation {
  body: string;
  highlight?: string;
  expression?: string;
}

export interface WorkedExampleLine {
  label: string;
  body: string;
  expression?: string;
}

export interface WorkedExample {
  problem: string;
  lines: WorkedExampleLine[];
  conclusion?: string;
}

export interface LessonStepContent {
  quantity?: number;
  groupA?: number;
  groupB?: number;
  total?: number;
  startValue?: number;
  changeValue?: number;
  onesPerTen?: number;
  tenUnits?: number;
  tenUnitState?: "ones" | "bundled" | "equivalence";
  arrangement?: "scattered" | "line" | "circle" | "five-frame";
  alternateArrangement?: "scattered" | "line" | "circle" | "five-frame";
  story?: string;
  storyItems?: string;
  equation?: string;
  choices?: LessonChoice[];
  expectedAnswer?: string;
  reveal?: string;
  sequence?: string[];
  numeralPairs?: { numeral: number; numberWord: string }[];
  numberWord?: string;
  hiddenFields?: PresentationField[];
  numberBond?: NumberBondContent;
  numberBondTask?: "identify-whole" | "identify-parts" | "match-objects";
  zeroTask?: "empty-to-number" | "symbol-to-group" | "word-to-symbol";
  equalityForm?: "objects" | "same-number" | "whole-and-parts" | "equivalent-parts";
  explanation?: TeachingExplanation;
  workedExample?: WorkedExample;
  requireDifferentDecomposition?: boolean;
  briefVisual?: {
    exposureMs: number;
    allowPersistentView: boolean;
  };
  targetValue?: number;
  numberLine?: {
    minimum: number;
    maximum: number;
    step: number;
  };
  relationship?: "compare" | "combine" | "missing-part" | "increase" | "regroup-ten";
}

export interface StepAssessment {
  generatorId: string;
  responseMode: ResponseMode;
  evidenceType: MasteryEvidenceType;
  evidenceQuality: EvidenceQuality;
  difficulty: DifficultyProfile;
  correctFeedback: string;
  retryFeedback: string;
  misconceptionId?: string;
  requiresInteractionBeforeResponse?: boolean;
  sequenceFeedback?: SequenceFeedback;
}

export interface LessonStep {
  id: string;
  phase: LessonPhase;
  purpose: LessonStepPurpose;
  title: string;
  prompt: string;
  guidance: string;
  languageLevel?: LanguageComplexity;
  interaction: LessonInteractionKind;
  representation: RepresentationKind;
  content: LessonStepContent;
  hints: ProgressiveHint[];
  misconceptionIds: string[];
  assessment?: StepAssessment;
}

export interface Lesson {
  id: string;
  skillId: string;
  title: string;
  summary: string;
  objective: string;
  languageLevel: LanguageComplexity;
  initialSeed: number;
  steps: LessonStep[];
  consolidationSteps: {
    independentPractice: LessonStep;
    transferPractice: LessonStep;
    misconceptionRemediation?: LessonStep;
  };
  reviewStep: LessonStep;
}

export interface ChoiceResponseDefinition {
  mode: "choice";
  choices: LessonChoice[];
  expectedValue: string;
}

export interface NumericResponseDefinition {
  mode: "numeric-input";
  expectedValue: number;
  allowEquivalentDecimal: boolean;
}

export interface TouchSequenceResponseDefinition {
  mode: "touch-sequence";
  targetIds: string[];
}

export interface OrderedSequenceResponseDefinition {
  mode: "ordered-sequence";
  availableValues: string[];
  expectedSequence: string[];
}

export interface PartWholeResponseDefinition {
  mode: "part-whole-build";
  whole: number;
  minimumPart: number;
  requireDifferentFrom?: [number, number];
}

export interface NumberLinePlacementResponseDefinition {
  mode: "number-line-placement";
  minimum: number;
  maximum: number;
  targetValue: number;
  step: number;
  startValue?: number;
  moveBy?: number;
}

export interface TenUnitBuildResponseDefinition {
  mode: "ten-unit-build";
  totalOnes: number;
  onesPerUnit: 10;
}

export type ResponseDefinition =
  | ChoiceResponseDefinition
  | NumericResponseDefinition
  | TouchSequenceResponseDefinition
  | OrderedSequenceResponseDefinition
  | PartWholeResponseDefinition
  | TenUnitBuildResponseDefinition
  | NumberLinePlacementResponseDefinition;

export type LearnerResponse =
  | { mode: "choice"; value: string }
  | {
      mode: "numeric-input";
      value: string;
      visualMode?: "brief" | "persistent";
    }
  | { mode: "touch-sequence"; touchHistory: string[] }
  | { mode: "ordered-sequence"; values: string[] }
  | { mode: "part-whole-build"; partA: number; partB: number }
  | { mode: "ten-unit-build"; onesInUnit: number }
  | { mode: "number-line-placement"; value: number };

export interface GeneratedExercise {
  id: string;
  stepId: string;
  skillId: string;
  prompt: string;
  seed: number;
  representation: RepresentationKind;
  difficulty: DifficultyProfile;
  payload: LessonStepContent;
  response: ResponseDefinition;
  evidenceQuality: EvidenceQuality;
  correctFeedback: string;
  retryFeedback: string;
  requiresInteractionBeforeResponse: boolean;
  sequenceFeedback?: SequenceFeedback;
  misconceptionId?: string;
}

export interface ValidationResult {
  isCorrect: boolean;
  normalizedResponse: LearnerResponse | null;
  feedback: string;
  issue?:
    | "empty"
    | "too-small"
    | "too-large"
    | "skipped-object"
    | "repeated-object"
    | "unexpected-object"
    | "missing-item"
    | "repeated-item"
    | "wrong-order"
    | "invalid-total"
    | "duplicate-decomposition"
    | "invalid-unit"
    | "invalid-position"
    | "invalid-response";
  misconceptionId?: string;
}

export interface Attempt {
  id: string;
  exerciseId: string;
  skillId: string;
  response: LearnerResponse;
  validation: ValidationResult;
  evidenceType: MasteryEvidenceType;
  evidenceQuality: EvidenceQuality;
  representation: RepresentationKind;
  hintsUsed: number;
  strongestHintLevel: 0 | HintLevel;
  earnedXp: number;
  attemptedAt: string;
}

export interface ExerciseInstanceState {
  exerciseId: string;
  attempts: number;
  incorrectAttempts: number;
  awardedXp: number;
  completed: boolean;
  completedAt: string | null;
}

export interface LessonSessionState {
  lessonId: string;
  currentSeed: number;
  currentStepIndex: number;
  completedStepIds: string[];
  exerciseStates: Record<string, ExerciseInstanceState>;
}

export type MasteryStatus =
  | "new"
  | "learning"
  | "proficient"
  | "review-due"
  | "mastered";

export interface EvidenceCount {
  successfulAttempts: number;
  totalAttempts: number;
}

export type EvidenceByType = Record<MasteryEvidenceType, EvidenceCount>;

export interface SkillState {
  skillId: string;
  masteryScore: number;
  successfulAttempts: number;
  totalAttempts: number;
  evidenceByType: EvidenceByType;
  status: MasteryStatus;
  lastPracticedAt: string | null;
  proficientAt: string | null;
  reviewDueAt: string | null;
  masteredAt: string | null;
  proficiencySource: "learning" | "placement" | null;
}

export interface PlacementState {
  status: "not-started" | "in-progress" | "completed";
  currentChallengeIndex: number;
  successfulSkillIds: string[];
  failedSkillIds: string[];
  notTestedSkillIds: string[];
  outcomes: Record<string, "passed" | "failed" | "not-testable">;
  recommendedSkillId: string | null;
  completedAt: string | null;
}

export interface LearnerProgress {
  schemaVersion: 5;
  learnerId: string;
  totalXp: number;
  currentStreak: number;
  skillStates: Record<string, SkillState>;
  lessonSessions: Record<string, LessonSessionState>;
  attempts: Attempt[];
  rewards: Reward[];
  placement: PlacementState;
  updatedAt: string;
}

export type LearningActivityKind =
  | "start"
  | "continue"
  | "strengthen-foundation"
  | "independent-practice"
  | "transfer-practice"
  | "misconception-remediation"
  | "delayed-review"
  | "explore"
  | "wait-for-review";

export interface LearningActivity {
  kind: LearningActivityKind;
  skillId: string;
  lessonId: string;
  reason: string;
}

export interface Reward {
  id: string;
  kind: "xp-milestone" | "skill-mastered" | "review-complete";
  title: string;
  earnedAt: string;
}

export interface Misconception {
  id: string;
  title: string;
  diagnosis: string;
  remediation: string;
  representation: RepresentationKind;
}
