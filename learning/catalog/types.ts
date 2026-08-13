export const curriculumLevels = [
  "foundations",
  "elementary",
  "intermediate",
  "pre-university",
  "undergraduate",
  "advanced-undergraduate",
  "graduate",
  "advanced-graduate",
  "research-preparation",
  "research-frontier",
] as const;

export type CurriculumLevel = (typeof curriculumLevels)[number];

export const curriculumStatuses = [
  "available",
  "coming-soon",
  "planned",
  "research-frontier",
] as const;

export type CurriculumStatus = (typeof curriculumStatuses)[number];
export type CurriculumNodeKind = "domain" | "track" | "course" | "module" | "topic" | "skill";

export interface CurriculumNode {
  id: string;
  kind: CurriculumNodeKind;
  title: string;
  formalTitle?: string;
  shortDescription?: string;
  branchId: string;
  branchIds: string[];
  parentId?: string;
  prerequisiteIds: string[];
  relatedIds: string[];
  level: CurriculumLevel;
  status: CurriculumStatus;
  implementedSkillId?: string;
  implementedLessonIds?: string[];
  tags: string[];
  aliases: string[];
  academicKeywords: string[];
  classificationReferences?: string[];
}

export type TopicInput = string | {
  id?: string;
  title: string;
  formalTitle?: string;
  description?: string;
  kind?: "topic" | "skill";
  level?: CurriculumLevel;
  status?: CurriculumStatus;
  prerequisiteIds?: string[];
  relatedIds?: string[];
  aliases?: string[];
  academicKeywords?: string[];
  classificationReferences?: string[];
  implementedSkillId?: string;
  implementedLessonIds?: string[];
};

export interface ModuleInput {
  id: string;
  title: string;
  description?: string;
  level?: CurriculumLevel;
  prerequisiteIds?: string[];
  relatedIds?: string[];
  topics: TopicInput[];
}

export interface TrackInput {
  id: string;
  title: string;
  description?: string;
  level?: CurriculumLevel;
  prerequisiteIds?: string[];
  relatedIds?: string[];
  classificationReferences?: string[];
  modules: ModuleInput[];
}

export interface BranchInput {
  id: string;
  title: string;
  description: string;
  level: CurriculumLevel;
  classificationReferences?: string[];
  tracks: TrackInput[];
}
