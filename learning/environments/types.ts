import type { RepresentationKind } from "@/learning/domain/types";

export type LessonSceneType =
  | "meadow"
  | "grove"
  | "village"
  | "bridge"
  | "empty-clearing"
  | "trail"
  | "cavern"
  | "meeting-clearing"
  | "balance-gate";

export type CreatureVariant = "meadow" | "leaf" | "courier" | "cave" | "moon";
export type MathematicalActorUse = "concrete-objects" | "transformation" | "part-whole" | "combining" | "increasing" | "grouping-ten";
export type SupportingCharacter = "orli" | "kivi";

export interface LessonEnvironment {
  id: string;
  worldId: string;
  stageId: string;
  skillId: string;
  lessonId: string;
  regionId: string;
  regionName: string;
  landmark: string;
  scene: LessonSceneType;
  introduction: string;
  backgroundLayers: Array<"sky" | "terrain" | "water" | "trees" | "stones" | "cave" | "gate" | "signs">;
  foregroundDecoration: "grass" | "leaves" | "signpost" | "bridge-rail" | "trail-stones" | "cave-edge" | "gate-posts";
  creatureVariant: CreatureVariant;
  mathematicalActorUses: MathematicalActorUse[];
  creatureRepresentations: RepresentationKind[];
  ambientActors: "none" | "separated";
  supportingCharacter?: SupportingCharacter;
  mathematicalSignage: "none" | "abstract-marks";
  ambientAnimation: "none" | "subtle";
}

export interface EnvironmentValidation {
  isValid: boolean;
  errors: string[];
}

export interface EnvironmentPresentationSafety {
  isAssessment: boolean;
  countSensitive: boolean;
  showAmbientActors: boolean;
  showMathematicalSignage: boolean;
  pipMode: "hidden" | "guide" | "hint" | "teaching";
  useCreatureActors: boolean;
}
