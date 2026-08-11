export type SkillReleaseStatus = "available" | "coming-soon" | "hidden";

export interface MasteryConfiguration {
  masteryThreshold: number;
  minimumSuccessfulAttempts: number;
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
  difficulty: number;
  prerequisites: SkillPrerequisite[];
  learningObjectives: string[];
  mastery: MasteryConfiguration;
  releaseStatus: SkillReleaseStatus;
}

export interface Lesson {
  id: string;
  skillId: string;
  title: string;
  summary: string;
  exerciseTemplateIds: string[];
}

export type ExerciseKind = "select-number" | "compare-quantities" | "numeric-input";

export interface ExerciseTemplate {
  id: string;
  skillId: string;
  kind: ExerciseKind;
  prompt: string;
  generatorId: string;
}

export interface GeneratedExercise {
  id: string;
  templateId: string;
  skillId: string;
  kind: ExerciseKind;
  prompt: string;
  seed: number;
  payload: {
    quantity?: number;
    leftQuantity?: number;
    rightQuantity?: number;
    options?: number[];
  };
  expectedAnswer: string;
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
  hintsUsed: number;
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
  exerciseStates: Record<string, ExerciseInstanceState>;
}

export type MasteryStatus = "new" | "learning" | "mastered" | "review-due";

export interface SkillState {
  skillId: string;
  masteryScore: number;
  successfulAttempts: number;
  totalAttempts: number;
  status: MasteryStatus;
  lastPracticedAt: string | null;
  reviewDueAt: string | null;
}

export interface LearnerProgress {
  schemaVersion: 2;
  learnerId: string;
  totalXp: number;
  currentStreak: number;
  skillStates: Record<string, SkillState>;
  lessonSessions: Record<string, LessonSessionState>;
  attempts: Attempt[];
  rewards: Reward[];
  updatedAt: string;
}

export interface Reward {
  id: string;
  kind: "xp-milestone" | "skill-mastered" | "review-complete";
  title: string;
  earnedAt: string;
}
