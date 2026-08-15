import type {
  CreatureVariant,
  LessonSceneType,
  SupportingCharacter,
} from "@/learning/environments/types";

export const WORLD_ONE_ASSET_ROOT = "/assets/mathworld-world1-assets";
export const WORLD_ONE_BACKGROUND_ASSET = `${WORLD_ONE_ASSET_ROOT}/world/counting-wilds-background.webp`;

export type MibbleExpression = "calm" | "happy" | "curious" | "sleepy";
export type CreatureVisualState = "default" | "touched";
export type PipExpression =
  | "idle"
  | "walking"
  | "curious"
  | "thinking"
  | "celebrating"
  | "confused"
  | "pointing"
  | "sleeping";
export type SupportingCharacterPose = "idle" | "explaining" | "happy";

export function mibbleAssetFor(
  variant: CreatureVariant,
  expression: MibbleExpression,
  state: CreatureVisualState = "default",
): string {
  if (expression === "sleepy") return `${WORLD_ONE_ASSET_ROOT}/creatures/mibbles/mibble_sleep.png`;
  if (variant === "meadow" && state === "touched") return `${WORLD_ONE_ASSET_ROOT}/creatures/mibbles/mibble_meadow_tapped.png`;
  if (variant === "meadow" && expression === "happy") return `${WORLD_ONE_ASSET_ROOT}/creatures/mibbles/mibble_meadow_happy.png`;
  const byVariant: Record<CreatureVariant, string> = {
    meadow: "mibble_meadow_idle.png",
    leaf: "mibble_leaf.png",
    cave: "mibble_cave.png",
    courier: "mibble_village_sign.png",
    moon: "mibble_hop.png",
  };
  return `${WORLD_ONE_ASSET_ROOT}/creatures/mibbles/${byVariant[variant]}`;
}

export function pipAssetFor(expression: PipExpression): string {
  const byExpression: Record<PipExpression, string> = {
    idle: "pip_idle.png",
    walking: "pip_walk_1.png",
    curious: "pip_idle.png",
    thinking: "pip_thinking.png",
    celebrating: "pip_happy.png",
    confused: "pip_thinking.png",
    pointing: "pip_pointing.png",
    sleeping: "pip_idle.png",
  };
  return `${WORLD_ONE_ASSET_ROOT}/characters/pip/${byExpression[expression]}`;
}

export function pipWalkingAssetFor(frame: 1 | 2): string {
  return `${WORLD_ONE_ASSET_ROOT}/characters/pip/pip_walk_${frame}.png`;
}

export function supportingCharacterAssetFor(
  character: SupportingCharacter,
  pose: SupportingCharacterPose,
): string {
  const byCharacter: Record<SupportingCharacter, Record<SupportingCharacterPose, string>> = {
    orli: {
      idle: "archivist_idle.png",
      explaining: "archivist_explaining.png",
      happy: "archivist_happy.png",
    },
    kivi: {
      idle: "splitter_idle.png",
      explaining: "splitter_splitting.png",
      happy: "splitter_happy.png",
    },
  };
  return `${WORLD_ONE_ASSET_ROOT}/characters/support/${byCharacter[character][pose]}`;
}

export interface LessonLandmarkAsset {
  src: string;
  width: number;
  height: number;
}

export function lessonLandmarkAssetFor(scene: LessonSceneType): LessonLandmarkAsset | null {
  const byScene: Partial<Record<LessonSceneType, Omit<LessonLandmarkAsset, "src"> & { file: string }>> = {
    village: { file: "symbol_village.png", width: 431, height: 455 },
    bridge: { file: "comparison_bridge.png", width: 395, height: 359 },
    "empty-clearing": { file: "empty_clearing_marker.png", width: 320, height: 373 },
    trail: { file: "number_trail_gate.png", width: 456, height: 494 },
    cavern: { file: "splitstone_cavern.png", width: 510, height: 440 },
    "balance-gate": { file: "balance_gate.png", width: 453, height: 430 },
  };
  const asset = byScene[scene];
  return asset ? {
    src: `${WORLD_ONE_ASSET_ROOT}/landmarks/${asset.file}`,
    width: asset.width,
    height: asset.height,
  } : null;
}
