export type SkillReleaseStatus = "available" | "coming-soon" | "hidden";

export type RepresentationKind =
  | "objects"
  | "structured-dots"
  | "number-words"
  | "numerals"
  | "part-whole"
  | "story"
  | "equation"
  | "number-line";

export type MasteryEvidenceType =
  | "guided"
  | "independent"
  | "transfer"
  | "misconception-recovery"
  | "delayed-review";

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

export type LessonInteractionKind =
  | "notice"
  | "touch-count"
  | "rearrange"
  | "part-whole-builder"
  | "combine-groups"
  | "select-answer"
  | "teach-mascot"
  | "reflection";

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
}

export interface LessonStepContent {
  quantity?: number;
  groupA?: number;
  groupB?: number;
  total?: number;
  arrangement?: "scattered" | "line" | "circle" | "five-frame";
  alternateArrangement?: "scattered" | "line" | "circle" | "five-frame";
  story?: string;
  equation?: string;
  choices?: LessonChoice[];
  expectedAnswer?: string;
  reveal?: string;
  sequence?: string[];
}

export interface StepAssessment {
  generatorId: string;
  evidenceType: MasteryEvidenceType;
  difficulty: DifficultyProfile;
  correctFeedback: string;
  retryFeedback: string;
  misconceptionId?: string;
}

export interface LessonStep {
  id: string;
  phase: LessonPhase;
  title: string;
  prompt: string;
  guidance: string;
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
  initialSeed: number;
  steps: LessonStep[];
  reviewStep: LessonStep;
}

export type ExerciseKind = "select-number" | "select-statement";

export interface GeneratedExercise {
  id: string;
  stepId: string;
  skillId: string;
  kind: ExerciseKind;
  prompt: string;
  seed: number;
  representation: RepresentationKind;
  difficulty: DifficultyProfile;
  payload: LessonStepContent;
  expectedAnswer: string;
  correctFeedback: string;
  retryFeedback: string;
  misconceptionId?: string;
}

export interface ValidationResult {
  isCorrect: boolean;
  normalizedAnswer: string;
  expectedAnswer: string;
  feedback: string;
  misconceptionId?: string;
}

export interface Attempt {
  id: string;
  exerciseId: string;
  skillId: string;
  answer: string;
  validation: ValidationResult;
  evidenceType: MasteryEvidenceType;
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
}

export interface LearnerProgress {
  schemaVersion: 4;
  learnerId: string;
  totalXp: number;
  currentStreak: number;
  skillStates: Record<string, SkillState>;
  lessonSessions: Record<string, LessonSessionState>;
  attempts: Attempt[];
  rewards: Reward[];
  updatedAt: string;
}

export type LearningActivityKind =
  | "start"
  | "continue"
  | "strengthen-foundation"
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
