import type { ReactNode } from "react";
import { Mascot } from "@/components/mascot/mascot";
import { MathCreature } from "@/components/world/math-creature";
import { WorldCharacter } from "@/components/world/world-character";
import {
  lessonLandmarkAssetFor,
  WORLD_ONE_BACKGROUND_ASSET,
} from "@/components/world/illustrated-assets";
import { AssetImage } from "@/components/world/asset-image";
import type { EnvironmentPresentationSafety, LessonEnvironment } from "@/learning/environments/types";

export function LessonEnvironmentShell({
  environment,
  safety,
  children,
}: {
  environment: LessonEnvironment;
  safety: EnvironmentPresentationSafety | null;
  children: ReactNode;
}) {
  return (
    <div className={`lesson-environment-shell lesson-scene-${environment.scene}`} data-world-id={environment.worldId}>
      <LessonEnvironmentBackdrop environment={environment} safety={safety} />
      <div className="lesson-environment-content">{children}</div>
    </div>
  );
}

export function LessonEnvironmentBackdrop({
  environment,
  safety,
}: {
  environment: LessonEnvironment;
  safety: EnvironmentPresentationSafety | null;
}) {
  const showAmbient = safety?.showAmbientActors ?? false;
  const landmarkAsset = lessonLandmarkAssetFor(environment.scene);
  const supportingPose = safety?.showMathematicalSignage
    ? "explaining"
    : safety?.pipMode === "guide"
      ? "happy"
      : "idle";
  return (
    <div aria-hidden="true" className={`lesson-environment-backdrop ambient-${environment.ambientAnimation}`}>
      <AssetImage alt="" aria-hidden="true" className="lesson-world-background" fill sizes="(max-width: 900px) 100vw, 1200px" src={WORLD_ONE_BACKGROUND_ASSET} />
      <span className="lesson-backdrop-wash" />
      {landmarkAsset && (
        <AssetImage
          alt=""
          aria-hidden="true"
          className="lesson-backdrop-landmark"
          data-landmark-kind={environment.scene}
          height={landmarkAsset.height}
          sizes="280px"
          src={landmarkAsset.src}
          width={landmarkAsset.width}
        />
      )}
      <span className={`lesson-foreground lesson-foreground-${environment.foregroundDecoration}`} />
      {safety?.showMathematicalSignage && (
        <span className="lesson-safe-signage" data-assessment-signage="safe">◇ · ∥</span>
      )}
      {showAmbient && (
        <div className="lesson-ambient-actors" data-ambient-actor-group="true">
          <MathCreature decorative expression="curious" size="small" variant={environment.creatureVariant} />
          <MathCreature decorative expression="calm" size="small" variant={environment.creatureVariant} />
        </div>
      )}
      {showAmbient && environment.supportingCharacter && (
        <div className="lesson-supporting-character"><WorldCharacter character={environment.supportingCharacter} pose={supportingPose} /></div>
      )}
    </div>
  );
}

export function LessonStageHeader({
  environment,
  activityLabel,
  title,
  reason,
  objective,
  safety,
  actions,
}: {
  environment: LessonEnvironment;
  activityLabel: string;
  title: string;
  reason: string;
  objective: string;
  safety: EnvironmentPresentationSafety | null;
  actions?: ReactNode;
}) {
  const showPip = safety && safety.pipMode !== "hidden" && safety.pipMode !== "teaching";
  return (
    <section className="lesson-stage-header" aria-labelledby="guided-heading">
      <div className="lesson-stage-identity">
        <p className="lesson-location-name">{environment.regionName} <span aria-hidden="true">·</span> {environment.landmark}</p>
        <p className="section-kicker">{activityLabel}</p>
        <h1 id="guided-heading">{title}</h1>
        <p className="lesson-stage-objective">{objective}</p>
        <p className="lesson-stage-reason">{reason}</p>
      </div>
      {(showPip || actions) && (
        <div className="lesson-stage-side">
          {showPip && (
            <div className={`lesson-header-pip pip-mode-${safety.pipMode}`}>
              <Mascot expression={safety.pipMode === "hint" ? "pointing" : "curious"} explorer size="small" />
              <span>{safety.pipMode === "hint" ? "Look at what stays connected." : "Let’s try the idea."}</span>
            </div>
          )}
          {actions && <div className="guided-actions">{actions}</div>}
        </div>
      )}
    </section>
  );
}

export function LessonEntryTransition({
  environment,
  visible,
}: {
  environment: LessonEnvironment;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <div className={`lesson-entry-transition scene-${environment.scene}`} role="status" aria-live="polite">
      <Mascot expression="walking" explorer size="large" />
      <div>
        <span>Entering {environment.regionName}</span>
        <strong>{environment.landmark}</strong>
        <p>{environment.introduction}</p>
      </div>
    </div>
  );
}

export function LessonTrailProgress({
  current,
  total,
  complete,
}: {
  current: number;
  total: number;
  complete: boolean;
}) {
  const safeTotal = Math.max(1, total);
  const value = complete ? safeTotal : Math.min(Math.max(current, 0), safeTotal);
  return (
    <div
      aria-label={`Stage progress: ${value} of ${safeTotal}`}
      aria-valuemax={safeTotal}
      aria-valuemin={0}
      aria-valuenow={value}
      className="lesson-trail-progress"
      role="progressbar"
    >
      {Array.from({ length: safeTotal }, (_, index) => (
        <span className={index < value ? "trail-step-complete" : index === value ? "trail-step-current" : ""} key={index} />
      ))}
    </div>
  );
}

export function StageCompletionEmblem({ environment, mastered }: { environment: LessonEnvironment; mastered: boolean }) {
  return (
    <div className={`stage-completion-emblem ${mastered ? "stage-emblem-mastered" : ""}`} aria-hidden="true">
      <span>{mastered ? "✦" : "✓"}</span>
      <i data-scene={environment.scene} />
    </div>
  );
}
