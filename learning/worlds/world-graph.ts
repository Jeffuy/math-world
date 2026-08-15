import { arePrerequisitesMet } from "@/learning/curriculum/graph";
import type { LearnerProgress, LearningActivity, Lesson, Skill } from "@/learning/domain/types";
import { createInitialSkillState, masteryStatusAt } from "@/learning/mastery/update-mastery";
import type {
  WorldDefinition,
  WorldPath,
  WorldPathState,
  WorldPathStyle,
  WorldStage,
  WorldStageProgressState,
  WorldStageTopology,
  WorldStageView,
  WorldValidation,
} from "@/learning/worlds/types";

export function buildWorldPaths(definition: WorldDefinition, skills: Skill[]): WorldPath[] {
  const stageBySkillId = new Map(definition.stages.map((stage) => [stage.skillId, stage]));
  const skillById = new Map(skills.map((skill) => [skill.id, skill]));
  const routeByPathId = new Map(definition.visualRoutes.map((route) => [route.pathId, route]));
  const paths: WorldPath[] = [];

  for (const destination of definition.stages) {
    const skill = skillById.get(destination.skillId);
    for (const prerequisite of skill?.prerequisites ?? []) {
      const source = stageBySkillId.get(prerequisite.skillId);
      if (!source) continue;
      const id = `${source.id}--${destination.id}`;
      const route = routeByPathId.get(id);
      paths.push({
        id,
        fromStageId: source.id,
        toStageId: destination.id,
        style: pathStyleFor(destination.regionId),
        waypoints: route?.waypoints ?? [],
      });
    }
  }
  return paths;
}

export function worldStageTopology(
  stage: WorldStage,
  paths: WorldPath[],
): WorldStageTopology {
  if (stage.kind === "future") return "future";
  const outgoing = paths.filter((path) => path.fromStageId === stage.id).length;
  if (outgoing === 0) return "terminal";
  return outgoing === 1 ? "single-route" : "branching";
}

export function worldStageProgressState(
  stage: WorldStage,
  progress: LearnerProgress,
  skill: Skill,
  lesson: Lesson | null,
  now = new Date(),
): WorldStageProgressState {
  if (stage.kind === "future") return "coming-soon";
  const state = progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);
  const session = lesson ? progress.lessonSessions[lesson.id] : undefined;
  const started = state.status !== "new" || state.totalAttempts > 0 || Boolean(session && session.currentStepIndex > 0);
  if (!started && !arePrerequisitesMet(skill, progress.skillStates)) return "locked";

  const visibleStatus = masteryStatusAt(state, now);
  if (visibleStatus === "mastered") return "mastered";
  if (visibleStatus === "review-due") return "review-due";
  if (visibleStatus === "proficient") return "proficient";
  if (visibleStatus === "learning" || started) return "in-progress";
  return "available";
}

export function worldLessonActivity(
  lessonId: string,
  definition: WorldDefinition,
  skills: Skill[],
  lessons: Lesson[],
  progress: LearnerProgress,
  now = new Date(),
): LearningActivity | null {
  const stage = definition.stages.find((candidate) => candidate.lessonId === lessonId);
  const lesson = lessons.find((candidate) => candidate.id === lessonId);
  const skill = stage ? skills.find((candidate) => candidate.id === stage.skillId) : undefined;
  if (!stage || !lesson || !skill) return null;
  const state = worldStageProgressState(stage, progress, skill, lesson, now);
  if (state === "locked" || state === "coming-soon") return null;
  return {
    kind: state === "review-due" ? "delayed-review" : "explore",
    lessonId: lesson.id,
    skillId: skill.id,
    reason: state === "review-due"
      ? "A short review is ready to check what stayed with you."
      : "Travel here from The Counting Wilds. You can revisit any path you have opened.",
  };
}

export function buildWorldStageViews(input: {
  definition: WorldDefinition;
  skills: Skill[];
  lessons: Lesson[];
  progress: LearnerProgress;
  now?: Date;
  recommendedSkillId?: string | null;
}): WorldStageView[] {
  const skillById = new Map(input.skills.map((skill) => [skill.id, skill]));
  const lessonById = new Map(input.lessons.map((lesson) => [lesson.id, lesson]));
  const paths = buildWorldPaths(input.definition, input.skills);
  const recommendedSkillId = input.recommendedSkillId ?? null;
  return input.definition.stages.flatMap((stage) => {
    const skill = skillById.get(stage.skillId);
    if (!skill) return [];
    const lesson = stage.lessonId ? lessonById.get(stage.lessonId) ?? null : null;
    const progressState = worldStageProgressState(stage, input.progress, skill, lesson, input.now);
    return [{
      stage,
      skill,
      lesson,
      progressState,
      topology: worldStageTopology(stage, paths),
      recommended: skill.id === recommendedSkillId,
      replayable: stage.kind === "playable" && progressState !== "locked",
      outgoingStageIds: paths.filter((path) => path.fromStageId === stage.id).map((path) => path.toStageId),
    }];
  });
}

export function worldPathState(
  path: WorldPath,
  views: WorldStageView[],
): WorldPathState {
  const source = views.find((view) => view.stage.id === path.fromStageId);
  const destination = views.find((view) => view.stage.id === path.toStageId);
  if (!source || !destination || ["locked", "coming-soon"].includes(destination.progressState)) return "locked";
  if (destination.recommended) return "recommended";
  if (["proficient", "review-due", "mastered"].includes(source.progressState)) return "completed";
  return "available";
}

export function worldPathWasNewlyOpened(
  path: WorldPath,
  views: WorldStageView[],
  returnedStageId: string | null,
  previouslyOpenStageIds: ReadonlySet<string> | null,
): boolean {
  if (!returnedStageId || !previouslyOpenStageIds || path.fromStageId !== returnedStageId) return false;
  const destination = views.find((view) => view.stage.id === path.toStageId);
  return !previouslyOpenStageIds.has(path.toStageId) &&
    Boolean(destination?.replayable) &&
    worldPathState(path, views) !== "locked";
}

export function worldStageStatusLabel(state: WorldStageProgressState): string {
  const labels: Record<WorldStageProgressState, string> = {
    locked: "Path not open yet",
    available: "Ready",
    "in-progress": "Learning",
    proficient: "Ready for now",
    "review-due": "Review ready",
    mastered: "Strong",
    "coming-soon": "Coming soon",
  };
  return labels[state];
}

export function worldStageActionLabel(view: WorldStageView): string {
  if (view.progressState === "review-due") return "Review";
  if (["proficient", "mastered"].includes(view.progressState)) return "Replay";
  if (view.progressState === "in-progress") return "Continue";
  return "Start";
}

export function validateWorldDefinition(
  definition: WorldDefinition,
  skills: Skill[],
  lessons: Lesson[],
): WorldValidation {
  const errors: string[] = [];
  const skillById = new Map(skills.map((skill) => [skill.id, skill]));
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const regionIds = new Set(definition.regions.map((region) => region.id));
  const stageIds = new Set<string>();
  const stagedSkills = new Set<string>();

  for (const stage of definition.stages) {
    if (stageIds.has(stage.id)) errors.push(`Duplicate world stage id: ${stage.id}`);
    stageIds.add(stage.id);
    if (stagedSkills.has(stage.skillId)) errors.push(`Duplicate world skill stage: ${stage.skillId}`);
    stagedSkills.add(stage.skillId);
    const skill = skillById.get(stage.skillId);
    if (!skill) errors.push(`${stage.id} references missing skill ${stage.skillId}`);
    if (!regionIds.has(stage.regionId)) errors.push(`${stage.id} references missing region ${stage.regionId}`);
    if (stage.x < 0 || stage.y < 0 || stage.x > definition.bounds.width || stage.y > definition.bounds.height) {
      errors.push(`${stage.id} has coordinates outside the world bounds`);
    }
    if (stage.kind === "playable") {
      const lesson = stage.lessonId ? lessonById.get(stage.lessonId) : undefined;
      if (!lesson) errors.push(`${stage.id} needs a real lesson`);
      if (lesson && lesson.skillId !== stage.skillId) errors.push(`${stage.id} lesson and skill do not match`);
    } else if (stage.lessonId !== null) {
      errors.push(`${stage.id} is future but references a lesson`);
    }
    for (const prerequisite of skill?.prerequisites ?? []) {
      if (!stagedSkills.has(prerequisite.skillId) && !definition.stages.some((candidate) => candidate.skillId === prerequisite.skillId)) {
        errors.push(`${stage.id} is missing prerequisite stage ${prerequisite.skillId}`);
      }
    }
  }

  const availableLessonSkillIds = new Set(lessons.map((lesson) => lesson.skillId));
  for (const skill of skills.filter((candidate) => candidate.releaseStatus === "available" && availableLessonSkillIds.has(candidate.id))) {
    if (!stagedSkills.has(skill.id)) errors.push(`World is missing available skill ${skill.id}`);
  }

  const paths = buildWorldPaths(definition, skills);
  const pathIds = new Set(paths.map((path) => path.id));
  const routedPathIds = new Set<string>();
  for (const route of definition.visualRoutes) {
    if (!pathIds.has(route.pathId)) errors.push(`Visual route references missing graph edge ${route.pathId}`);
    if (routedPathIds.has(route.pathId)) errors.push(`Duplicate visual route for graph edge ${route.pathId}`);
    routedPathIds.add(route.pathId);
    for (const waypoint of route.waypoints) {
      if (waypoint.x < 0 || waypoint.y < 0 || waypoint.x > definition.bounds.width || waypoint.y > definition.bounds.height) {
        errors.push(`${route.pathId} has a waypoint outside the world bounds`);
      }
    }
  }
  for (const path of paths) {
    if (!stageIds.has(path.fromStageId) || !stageIds.has(path.toStageId)) errors.push(`${path.id} references a missing stage`);
    if (!routedPathIds.has(path.id)) errors.push(`${path.id} is missing an authored visual route`);
  }
  for (const stage of definition.stages.filter((candidate) => candidate.kind === "playable")) {
    const skill = skillById.get(stage.skillId);
    if (skill && skill.prerequisites.length > 0 && !paths.some((path) => path.toStageId === stage.id)) {
      errors.push(`${stage.id} is an orphan non-root stage`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

function pathStyleFor(regionId: string): WorldPathStyle {
  if (regionId === "comparison-crossing") return "bridge";
  if (regionId === "symbol-village") return "runes";
  if (regionId === "number-trail") return "stepping-stones";
  if (regionId === "splitstone-caverns") return "cavern";
  return "trail";
}
