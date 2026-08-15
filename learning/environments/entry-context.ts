import type { WorldDefinition, WorldStage } from "@/learning/worlds/types";

export interface WorldLessonEntryContext {
  fromWorld: true;
  worldId: string;
  stageId: string;
  lessonId: string;
  openStageIds: string[] | null;
}

export function buildWorldLessonHref(stage: WorldStage, worldId: string, openStageIds?: string[]): string {
  if (!stage.lessonId) return "/world";
  const params = new URLSearchParams({
    lesson: stage.lessonId,
    from: "world",
    world: worldId,
    stage: stage.id,
  });
  if (openStageIds) params.set("open", [...new Set(openStageIds)].sort().join(","));
  return `/learn?${params.toString()}`;
}

export function parseWorldLessonEntry(
  url: URL,
  world: WorldDefinition,
  activeLessonId: string,
): WorldLessonEntryContext | null {
  if (url.searchParams.get("from") !== "world") return null;
  const worldId = url.searchParams.get("world") ?? world.id;
  const requestedStageId = url.searchParams.get("stage");
  const stage = requestedStageId
    ? world.stages.find((candidate) => candidate.id === requestedStageId)
    : world.stages.find((candidate) => candidate.lessonId === activeLessonId);
  if (worldId !== world.id || !stage || stage.lessonId !== activeLessonId || stage.kind !== "playable") return null;
  const openStageIds = url.searchParams.has("open")
    ? [...new Set((url.searchParams.get("open") ?? "").split(",").filter((stageId) =>
        world.stages.some((candidate) => candidate.id === stageId && candidate.kind === "playable"),
      ))]
    : null;
  return { fromWorld: true, worldId, stageId: stage.id, lessonId: activeLessonId, openStageIds };
}

export function buildWorldReturnHref(context: WorldLessonEntryContext | null, skillId: string): string {
  const params = new URLSearchParams({ return: skillId });
  if (context) {
    params.set("world", context.worldId);
    params.set("stage", context.stageId);
    if (context.openStageIds) params.set("before", context.openStageIds.join(","));
  }
  return `/world?${params.toString()}`;
}
