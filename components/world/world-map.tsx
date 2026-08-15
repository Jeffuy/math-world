"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "@/components/mascot/mascot";
import { MathCreature } from "@/components/world/math-creature";
import { WorldCharacter } from "@/components/world/world-character";
import { WorldLandscape } from "@/components/world/world-landscape";
import { seedSkills } from "@/learning/curriculum/seed";
import type { LearnerProgress } from "@/learning/domain/types";
import { buildWorldLessonHref } from "@/learning/environments/entry-context";
import { seedLessons } from "@/learning/lessons/seed";
import { selectNextActivity } from "@/learning/sessions/select-next-skill";
import { createGuestProgress, loadGuestProgress } from "@/learning/storage/guest-progress";
import { countingWilds } from "@/learning/worlds/counting-wilds";
import { loadWorldPosition, saveWorldPosition } from "@/learning/worlds/position";
import type { WorldPath, WorldStageView } from "@/learning/worlds/types";
import {
  buildWorldPaths,
  buildWorldStageViews,
  worldPathState,
  worldPathWasNewlyOpened,
  worldStageActionLabel,
  worldStageStatusLabel,
} from "@/learning/worlds/world-graph";

const initialProgress = createGuestProgress(new Date(0));
const firstStageId = countingWilds.stages[0]!.id;

export function WorldMap() {
  const reduceMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; left: number; top: number } | null>(null);
  const [progress, setProgress] = useState<LearnerProgress>(initialProgress);
  const [currentStageId, setCurrentStageId] = useState(firstStageId);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [pendingStageId, setPendingStageId] = useState<string | null>(null);
  const [pipRoute, setPipRoute] = useState<Array<{ x: number; y: number }> | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [celebrating, setCelebrating] = useState(false);
  const [returnedStageId, setReturnedStageId] = useState<string | null>(null);
  const [previouslyOpenStageIds, setPreviouslyOpenStageIds] = useState<Set<string> | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const recommended = useMemo(
    () => selectNextActivity(seedSkills, seedLessons, progress, new Date()),
    [progress],
  );
  const paths = useMemo(() => buildWorldPaths(countingWilds, seedSkills), []);
  const stageViews = useMemo(
    () => buildWorldStageViews({
      definition: countingWilds,
      skills: seedSkills,
      lessons: seedLessons,
      progress,
      recommendedSkillId: recommended?.skillId ?? null,
    }),
    [progress, recommended?.skillId],
  );
  const viewById = useMemo(() => new Map(stageViews.map((view) => [view.stage.id, view])), [stageViews]);
  const selectedView = selectedStageId ? viewById.get(selectedStageId) ?? null : null;
  const currentStage = viewById.get(currentStageId)?.stage ?? countingWilds.stages[0]!;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadGuestProgress(window.localStorage);
      const next = selectNextActivity(seedSkills, seedLessons, loaded, new Date());
      const loadedViews = buildWorldStageViews({
        definition: countingWilds,
        skills: seedSkills,
        lessons: seedLessons,
        progress: loaded,
        recommendedSkillId: next?.skillId ?? null,
      });
      const returnUrl = new URL(window.location.href);
      const returnSkillId = returnUrl.searchParams.get("return");
      const returnWorldId = returnUrl.searchParams.get("world");
      const returnStageId = returnUrl.searchParams.get("stage");
      const returnedFromKnownFrontier = returnUrl.searchParams.has("before")
        ? new Set((returnUrl.searchParams.get("before") ?? "").split(",").filter((stageId) =>
            countingWilds.stages.some((stage) => stage.id === stageId && stage.kind === "playable"),
          ))
        : null;
      const contextualReturn = returnStageId && (!returnWorldId || returnWorldId === countingWilds.id)
        ? loadedViews.find((view) => view.stage.id === returnStageId && view.skill.id === returnSkillId)
        : undefined;
      const returned = contextualReturn ?? loadedViews.find((view) => view.skill.id === returnSkillId);
      const saved = loadWorldPosition(window.localStorage, countingWilds);
      const savedView = loadedViews.find((view) => view.stage.id === saved && view.replayable);
      const recommendedView = loadedViews.find((view) => view.recommended && view.replayable);
      const fallback = loadedViews.find((view) => view.replayable) ?? loadedViews[0];
      const initial = returned ?? savedView ?? recommendedView ?? fallback;
      setProgress(loaded);
      if (initial) {
        setCurrentStageId(initial.stage.id);
        setSelectedStageId(returned?.stage.id ?? null);
        setCelebrating(Boolean(returned));
        setReturnedStageId(returned?.stage.id ?? null);
        setPreviouslyOpenStageIds(returned ? returnedFromKnownFrontier : null);
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!celebrating) return;
    const timer = window.setTimeout(() => setCelebrating(false), reduceMotion ? 50 : 900);
    return () => window.clearTimeout(timer);
  }, [celebrating, reduceMotion]);

  useEffect(() => {
    if (!returnedStageId) return;
    const timer = window.setTimeout(() => {
      setReturnedStageId(null);
      setPreviouslyOpenStageIds(null);
    }, reduceMotion ? 50 : 1400);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, returnedStageId]);

  useEffect(() => {
    function closePanel(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedStageId(null);
    }
    window.addEventListener("keydown", closePanel);
    return () => window.removeEventListener("keydown", closePanel);
  }, []);

  const focusCamera = useCallback((stageId: string, behavior: ScrollBehavior = "smooth") => {
    const viewport = viewportRef.current;
    const stage = viewById.get(stageId)?.stage;
    if (!viewport || !stage) return;
    viewport.scrollTo({
      left: clamp(stage.x - viewport.clientWidth / 2, 0, countingWilds.bounds.width - viewport.clientWidth),
      top: clamp(stage.y - viewport.clientHeight / 2, 0, countingWilds.bounds.height - viewport.clientHeight),
      behavior,
    });
  }, [viewById]);

  useEffect(() => {
    if (!hydrated || viewMode !== "map") return;
    focusCamera(currentStageId, reduceMotion ? "auto" : "smooth");
  }, [currentStageId, focusCamera, hydrated, reduceMotion, viewMode]);

  function selectStage(view: WorldStageView) {
    if (!view.replayable) {
      setSelectedStageId(view.stage.id);
      return;
    }
    if (view.stage.id === currentStageId || reduceMotion) {
      setCurrentStageId(view.stage.id);
      setSelectedStageId(view.stage.id);
      saveWorldPosition(window.localStorage, view.stage.id, countingWilds);
      return;
    }
    setSelectedStageId(null);
    setPendingStageId(view.stage.id);
    setPipRoute(buildPipRoute(currentStageId, view.stage.id, paths, stageViews));
    setCurrentStageId(view.stage.id);
  }

  function finishPipMove() {
    if (!pendingStageId) return;
    setSelectedStageId(pendingStageId);
    saveWorldPosition(window.localStorage, pendingStageId, countingWilds);
    setPendingStageId(null);
    setPipRoute(null);
  }

  function moveFocus(view: WorldStageView, key: string) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return;
    const connectedIds = paths.flatMap((path) => {
      if (path.fromStageId === view.stage.id) return [path.toStageId];
      if (path.toStageId === view.stage.id) return [path.fromStageId];
      return [];
    });
    const candidates = connectedIds
      .map((id) => viewById.get(id))
      .filter((candidate): candidate is WorldStageView => Boolean(candidate))
      .filter((candidate) => inDirection(view, candidate, key))
      .sort((left, right) => distance(view, left) - distance(view, right));
    const next = candidates[0];
    if (next) document.getElementById(`world-stage-${next.stage.id}`)?.focus();
  }

  function startPan(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a, [role='dialog']")) return;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: event.currentTarget.scrollLeft,
      top: event.currentTarget.scrollTop,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add("world-map-dragging");
  }

  function pan(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.currentTarget.scrollLeft = drag.left - (event.clientX - drag.x);
    event.currentTarget.scrollTop = drag.top - (event.clientY - drag.y);
  }

  function stopPan(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
    event.currentTarget.classList.remove("world-map-dragging");
  }

  return (
    <div className="world-experience">
      <section className="world-intro section-wrap" aria-labelledby="world-title">
        <div>
          <p className="section-kicker">World One · expanding</p>
          <h1 id="world-title">{countingWilds.title}</h1>
          <p>{countingWilds.subtitle}</p>
        </div>
        <div className="world-intro-actions" aria-label="World view controls">
          <button aria-pressed={viewMode === "map"} onClick={() => setViewMode("map")} type="button">Map view</button>
          <button aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")} type="button">List view</button>
        </div>
      </section>

      <section className="world-legend section-wrap" aria-label="Map legend">
        <span><i className="legend-rune legend-rune-yellow" /> One path opens next</span>
        <span><i className="legend-rune legend-rune-red" /> More than one path can open</span>
        <span><i className="legend-progress">✓</i> Progress is shown separately</span>
        <span><i className="legend-mist" /> Path not open yet</span>
      </section>

      {viewMode === "map" ? (
        <section className="world-map-frame" aria-label={`${countingWilds.title} illustrated stage map`}>
          <div className="world-map-toolbar">
            <p><strong>{seedLessons.length} playable stages</strong><span>Drag, scroll, or use stage arrow keys.</span></p>
            <button onClick={() => focusCamera(currentStageId)} type="button">Center Pip</button>
          </div>
          <div
            className="world-map-viewport"
            onPointerCancel={stopPan}
            onPointerDown={startPan}
            onPointerMove={pan}
            onPointerUp={stopPan}
            ref={viewportRef}
          >
            <div className="world-map-canvas" style={{ width: countingWilds.bounds.width, height: countingWilds.bounds.height }}>
              <WorldLandscape definition={countingWilds} />
              <WorldPaths highlightedFromStageId={returnedStageId} paths={paths} previouslyOpenStageIds={previouslyOpenStageIds} views={stageViews} />
              {countingWilds.regions.map((region) => (
                <div className={`world-region-label region-${region.tone}`} key={region.id} style={{ left: region.x + 18, top: region.y + 18 }}>
                  <strong>{region.name}</strong><span>{region.description}</span>
                </div>
              ))}
              {countingWilds.landmarks.map((landmark) => (
                <span className={`world-landmark-label landmark-${landmark.kind}`} key={landmark.id} style={{ left: landmark.x, top: landmark.y }}>{landmark.label}</span>
              ))}

              <div className="world-creature world-creature-one" aria-hidden="true"><MathCreature decorative expression="happy" size="small" variant="meadow" /></div>
              <div className="world-creature world-creature-two" aria-hidden="true"><MathCreature decorative expression="curious" size="small" variant="leaf" /></div>
              <div className="world-creature world-creature-three" aria-hidden="true"><MathCreature decorative expression="sleepy" size="small" variant="cave" /></div>
              <div className="world-creature world-creature-four" aria-hidden="true"><MathCreature decorative expression="calm" size="small" variant="courier" /></div>
              <div className="world-support world-support-orli"><WorldCharacter character="orli" /></div>
              <div className="world-support world-support-kivi"><WorldCharacter character="kivi" /></div>

              {stageViews.map((view) => (
                <button
                  aria-label={`${view.lesson?.title ?? view.skill.title}. ${worldStageStatusLabel(view.progressState)}. ${topologyLabel(view)}`}
                  aria-pressed={selectedStageId === view.stage.id}
                  className={`world-stage-node topology-${view.topology} progress-${view.progressState} ${view.recommended ? "stage-recommended" : ""}`}
                  id={`world-stage-${view.stage.id}`}
                  key={view.stage.id}
                  onClick={() => selectStage(view)}
                  onKeyDown={(event) => {
                    if (event.key.startsWith("Arrow")) {
                      event.preventDefault();
                      moveFocus(view, event.key);
                    }
                  }}
                  style={{ left: view.stage.x, top: view.stage.y }}
                  type="button"
                >
                  <span className="stage-rune"><span aria-hidden="true">{stageGlyph(view)}</span></span>
                  <span className="stage-node-label">{view.lesson?.title ?? view.skill.title}</span>
                  {view.recommended && <span className="stage-recommended-label">Next</span>}
                  <span className="stage-progress-mark" aria-hidden="true">{progressGlyph(view.progressState)}</span>
                </button>
              ))}

              <motion.div
                animate={pipRoute && pendingStageId ? {
                  left: pipRoute.map((point) => point.x - 26),
                  top: pipRoute.map((point) => point.y - 68),
                } : { left: currentStage.x - 26, top: currentStage.y - 68 }}
                className={`world-pip ${celebrating ? "world-pip-celebrating" : ""}`}
                initial={false}
                onAnimationComplete={finishPipMove}
                transition={reduceMotion ? { duration: 0 } : pipRoute
                  ? { duration: Math.min(.45 + pipRoute.length * .16, 1.25), ease: "easeInOut" }
                  : { type: "spring", stiffness: 145, damping: 22, mass: .65 }}
              >
                <Mascot expression={celebrating ? "celebrating" : pendingStageId ? "walking" : "curious"} explorer size="small" />
                <span>Pip</span>
              </motion.div>

              <div className="world-future-exit" style={{ left: countingWilds.futureExit.x, top: countingWilds.futureExit.y }}>
                <span aria-hidden="true">⌁</span><strong>{countingWilds.futureExit.label}</strong>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <WorldStageList onSelect={selectStage} views={stageViews} />
      )}

      {selectedView && (
        <StagePanel onClose={() => setSelectedStageId(null)} paths={paths} view={selectedView} views={stageViews} />
      )}
    </div>
  );
}

function WorldPaths({
  highlightedFromStageId,
  paths,
  previouslyOpenStageIds,
  views,
}: {
  highlightedFromStageId: string | null;
  paths: WorldPath[];
  previouslyOpenStageIds: Set<string> | null;
  views: WorldStageView[];
}) {
  const stageById = new Map(views.map((view) => [view.stage.id, view.stage]));
  return (
    <svg aria-hidden="true" className="world-path-layer" viewBox={`0 0 ${countingWilds.bounds.width} ${countingWilds.bounds.height}`}>
      {paths.map((path) => {
        const from = stageById.get(path.fromStageId);
        const to = stageById.get(path.toStageId);
        if (!from || !to) return null;
        const d = pathData(from.x, from.y, to.x, to.y, path.bend.dx, path.bend.dy);
        const state = worldPathState(path, views);
        const newlyOpen = worldPathWasNewlyOpened(path, views, highlightedFromStageId, previouslyOpenStageIds);
        return (
          <g className={`world-path path-${path.style} path-${state} ${newlyOpen ? "path-newly-open" : ""}`} key={path.id}>
            <path className="world-path-outline" d={d} />
            <path className="world-path-road" d={d} />
          </g>
        );
      })}
    </svg>
  );
}

function StagePanel({
  view,
  views,
  paths,
  onClose,
}: {
  view: WorldStageView;
  views: WorldStageView[];
  paths: WorldPath[];
  onClose: () => void;
}) {
  const outgoing = view.outgoingStageIds.map((id) => views.find((candidate) => candidate.stage.id === id)).filter(Boolean) as WorldStageView[];
  const incoming = paths.filter((path) => path.toStageId === view.stage.id).map((path) => views.find((candidate) => candidate.stage.id === path.fromStageId)).filter(Boolean) as WorldStageView[];
  return (
    <aside aria-labelledby="stage-panel-title" aria-modal="false" className="world-stage-panel" role="dialog">
      <button aria-label="Close stage details" className="stage-panel-close" onClick={onClose} type="button">×</button>
      <p className="stage-panel-landmark">{view.stage.landmark}</p>
      <h2 id="stage-panel-title">{view.lesson?.title ?? view.skill.title}</h2>
      <p>{view.stage.description}</p>
      <dl className="stage-panel-status">
        <div><dt>Status</dt><dd>{worldStageStatusLabel(view.progressState)}</dd></div>
        <div><dt>Stage stone</dt><dd>{topologyLabel(view)}</dd></div>
      </dl>
      {outgoing.length > 0 && (
        <div className="stage-panel-paths"><strong>Paths ahead</strong><ul>{outgoing.map((next) => <li key={next.stage.id}>{next.lesson?.title ?? next.skill.title}</li>)}</ul></div>
      )}
      {view.progressState === "locked" && incoming.length > 0 && (
        <div className="stage-panel-lock"><strong>Open this path first</strong><ul>{incoming.map((previous) => <li key={previous.stage.id}>{previous.lesson?.title ?? previous.skill.title}</li>)}</ul></div>
      )}
      {view.replayable && view.lesson ? (
        <Link className="button button-primary" href={buildWorldLessonHref(
          view.stage,
          countingWilds.id,
          views.filter((candidate) => candidate.replayable).map((candidate) => candidate.stage.id),
        )}>
          {worldStageActionLabel(view)} <span aria-hidden="true">→</span>
        </Link>
      ) : view.progressState === "coming-soon" ? (
        <p className="stage-panel-coming">This landmark is still taking shape.</p>
      ) : (
        <p className="stage-panel-coming">Build the connected ideas to open this stage.</p>
      )}
    </aside>
  );
}

function WorldStageList({ views, onSelect }: { views: WorldStageView[]; onSelect: (view: WorldStageView) => void }) {
  return (
    <section className="world-list section-wrap" aria-labelledby="world-list-title">
      <div className="world-list-heading"><p className="section-kicker">Non-spatial navigation</p><h2 id="world-list-title">Every stage in World One</h2><p>Choose by title and status. Map coordinates are never required.</p></div>
      <ol>
        {views.map((view) => (
          <li className={`world-list-stage progress-${view.progressState}`} key={view.stage.id}>
            <div><span>{view.stage.landmark}</span><h3>{view.lesson?.title ?? view.skill.title}</h3><p>{view.stage.description}</p></div>
            <div className="world-list-state"><strong>{worldStageStatusLabel(view.progressState)}</strong><small>{topologyLabel(view)}</small></div>
            <button aria-label={`View ${view.lesson?.title ?? view.skill.title}`} onClick={() => onSelect(view)} type="button">View stage</button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function topologyLabel(view: WorldStageView): string {
  if (view.topology === "branching") return "Opens several routes";
  if (view.topology === "single-route") return "Opens one route";
  if (view.topology === "future") return "Future landmark";
  return "Current trail end";
}

function stageGlyph(view: WorldStageView): string {
  if (view.topology === "branching") return "✣";
  if (view.topology === "single-route") return "◆";
  if (view.topology === "future") return "◇";
  return "◎";
}

function progressGlyph(state: WorldStageView["progressState"]): string {
  if (state === "mastered") return "✦";
  if (state === "review-due") return "◷";
  if (state === "proficient") return "✓";
  if (state === "in-progress") return "•";
  if (state === "locked") return "⌁";
  return "";
}

function pathData(fromX: number, fromY: number, toX: number, toY: number, dx: number, dy: number): string {
  const middleX = (fromX + toX) / 2 + dx;
  const middleY = (fromY + toY) / 2 + dy;
  return `M ${fromX} ${fromY} Q ${middleX} ${middleY} ${toX} ${toY}`;
}

function buildPipRoute(
  fromStageId: string,
  toStageId: string,
  paths: WorldPath[],
  views: WorldStageView[],
): Array<{ x: number; y: number }> {
  const stageById = new Map(views.map((view) => [view.stage.id, view.stage]));
  const replayableIds = new Set(views.filter((view) => view.replayable).map((view) => view.stage.id));
  const queue: string[][] = [[fromStageId]];
  const visited = new Set([fromStageId]);
  let stageRoute: string[] | null = null;

  while (queue.length > 0) {
    const route = queue.shift()!;
    const last = route.at(-1)!;
    if (last === toStageId) {
      stageRoute = route;
      break;
    }
    for (const path of paths) {
      const next = path.fromStageId === last
        ? path.toStageId
        : path.toStageId === last
          ? path.fromStageId
          : null;
      if (!next || visited.has(next) || (next !== toStageId && !replayableIds.has(next))) continue;
      visited.add(next);
      queue.push([...route, next]);
    }
  }

  const route = stageRoute ?? [fromStageId, toStageId];
  const points: Array<{ x: number; y: number }> = [];
  const start = stageById.get(route[0]!);
  if (start) points.push({ x: start.x, y: start.y });
  for (let index = 0; index < route.length - 1; index += 1) {
    const from = stageById.get(route[index]!);
    const to = stageById.get(route[index + 1]!);
    if (!from || !to) continue;
    const path = paths.find((candidate) =>
      (candidate.fromStageId === from.id && candidate.toStageId === to.id) ||
      (candidate.fromStageId === to.id && candidate.toStageId === from.id));
    if (path) {
      const controlX = (from.x + to.x) / 2 + path.bend.dx;
      const controlY = (from.y + to.y) / 2 + path.bend.dy;
      points.push({
        x: .25 * from.x + .5 * controlX + .25 * to.x,
        y: .25 * from.y + .5 * controlY + .25 * to.y,
      });
    }
    points.push({ x: to.x, y: to.y });
  }
  return points;
}

function inDirection(from: WorldStageView, to: WorldStageView, key: string): boolean {
  if (key === "ArrowLeft") return to.stage.x < from.stage.x;
  if (key === "ArrowRight") return to.stage.x > from.stage.x;
  if (key === "ArrowUp") return to.stage.y < from.stage.y;
  return to.stage.y > from.stage.y;
}

function distance(left: WorldStageView, right: WorldStageView): number {
  return Math.hypot(left.stage.x - right.stage.x, left.stage.y - right.stage.y);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), Math.max(minimum, maximum));
}
