import type { LearnerProgress, Lesson, Skill } from "@/learning/domain/types";

export type WorldStatus = "expanding" | "complete";
export type WorldStageKind = "playable" | "future";
export type WorldStageTopology = "single-route" | "branching" | "terminal" | "future";
export type WorldStageProgressState =
  | "locked"
  | "available"
  | "in-progress"
  | "proficient"
  | "review-due"
  | "mastered"
  | "coming-soon";
export type WorldPathStyle = "trail" | "bridge" | "runes" | "stepping-stones" | "cavern";
export type WorldPathState = "locked" | "available" | "completed" | "recommended";

export interface WorldBounds {
  width: number;
  height: number;
}

export interface WorldRegion {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: "meadow" | "grove" | "village" | "river" | "trail" | "cave" | "clearing";
}

export interface WorldStage {
  id: string;
  skillId: string;
  lessonId: string | null;
  kind: WorldStageKind;
  x: number;
  y: number;
  regionId: string;
  landmark: string;
  description: string;
}

export interface WorldLandmark {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: "village" | "bridge" | "gate" | "cave" | "peak" | "clearing";
}

export interface WorldPoint {
  x: number;
  y: number;
}

export interface WorldPathRoute {
  pathId: string;
  waypoints: WorldPoint[];
}

export interface WorldDefinition {
  id: string;
  title: string;
  subtitle: string;
  status: WorldStatus;
  bounds: WorldBounds;
  regions: WorldRegion[];
  stages: WorldStage[];
  landmarks: WorldLandmark[];
  visualRoutes: WorldPathRoute[];
  futureExit: {
    label: string;
    x: number;
    y: number;
  };
}

export interface WorldPath {
  id: string;
  fromStageId: string;
  toStageId: string;
  style: WorldPathStyle;
  waypoints: WorldPoint[];
}

export interface WorldStageView {
  stage: WorldStage;
  skill: Skill;
  lesson: Lesson | null;
  progressState: WorldStageProgressState;
  topology: WorldStageTopology;
  recommended: boolean;
  replayable: boolean;
  outgoingStageIds: string[];
}

export interface WorldValidation {
  isValid: boolean;
  errors: string[];
}

export interface WorldRuntimeInput {
  definition: WorldDefinition;
  skills: Skill[];
  lessons: Lesson[];
  progress: LearnerProgress;
  now?: Date;
  recommendedSkillId?: string | null;
}
