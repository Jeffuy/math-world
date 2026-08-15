import type { WorldDefinition } from "@/learning/worlds/types";

export const WORLD_POSITION_KEY = "mathworld.world.counting-wilds.position";

export function loadWorldPosition(
  storage: Pick<Storage, "getItem">,
  definition: WorldDefinition,
): string | null {
  const stageId = storage.getItem(WORLD_POSITION_KEY);
  return stageId && definition.stages.some((stage) => stage.id === stageId) ? stageId : null;
}

export function saveWorldPosition(
  storage: Pick<Storage, "setItem">,
  stageId: string,
  definition: WorldDefinition,
): void {
  if (definition.stages.some((stage) => stage.id === stageId)) {
    storage.setItem(WORLD_POSITION_KEY, stageId);
  }
}
