"use client";

import { useState } from "react";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import { Mascot } from "@/components/mascot/mascot";
import type { LearnerProgress, LearnerResponse, ValidationResult } from "@/learning/domain/types";
import { validateResponse } from "@/learning/exercises/validation";
import {
  applyPlacementResponse,
  placementChallengeAt,
  placementChallengeCount,
} from "@/learning/placement/foundation-placement";

export function FoundationPlacement({
  onExit,
  onProgress,
  progress,
}: {
  onExit: () => void;
  onProgress: (progress: LearnerProgress) => void;
  progress: LearnerProgress;
}) {
  const [displayIndex, setDisplayIndex] = useState(progress.placement.currentChallengeIndex);
  const challenge = placementChallengeAt(displayIndex);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [direct, setDirect] = useState(true);

  if (!challenge || (progress.placement.status === "completed" && !result)) {
    const recommendedSkill = progress.placement.recommendedSkillId;
    return (
      <section className="placement-card">
        <Mascot size="large" />
        <p className="section-kicker">Placement complete</p>
        <h1>{recommendedSkill ? "Your starting point is ready." : "You can begin after the current foundations."}</h1>
        <p>
          Placement records provisional proficiency, not retained mastery. Fresh reviews will still check what stays with you.
        </p>
        <button className="button button-primary" onClick={onExit} type="button">Continue learning <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  function respond(response: LearnerResponse): void {
    if (result) return;
    const validation = validateResponse(challenge!.exercise, response);
    const applied = applyPlacementResponse({
      progress,
      challenge: challenge!,
      response,
      validation,
      attemptId: globalThis.crypto.randomUUID(),
      attemptedAt: new Date().toISOString(),
    });
    setResult(validation);
    setDirect(applied.evidenceWasDirect);
    onProgress(applied.progress);
  }

  function next(): void {
    setResult(null);
    setDirect(true);
    if (progress.placement.status === "completed") onExit();
    else setDisplayIndex(progress.placement.currentChallengeIndex);
  }

  return (
    <section className="placement-card" aria-labelledby="placement-title">
      <div className="placement-topline">
        <div>
          <p className="section-kicker">Find my starting point</p>
          <h1 id="placement-title">{challenge.label}</h1>
          <p>Challenge {challenge.index + 1} of {placementChallengeCount} · no speed score</p>
        </div>
        <button className="button button-quiet" onClick={onExit} type="button">Leave placement</button>
      </div>
      <div className="placement-progress" aria-label={`Challenge ${challenge.index + 1} of ${placementChallengeCount}`} role="progressbar" aria-valuemin={0} aria-valuemax={placementChallengeCount} aria-valuenow={challenge.index}>
        <span style={{ width: `${challenge.index / placementChallengeCount * 100}%` }} />
      </div>
      <div className="placement-challenge">
        <h2>{challenge.step.title}</h2>
        <p className="step-prompt">{challenge.exercise.prompt}</p>
        <p className="step-guidance">{challenge.step.guidance}</p>
        <LessonInteraction disabled={Boolean(result)} exercise={challenge.exercise} onInteracted={() => undefined} onRespond={respond} step={challenge.step} />
      </div>
      {result && (
        <div className={`placement-feedback ${result.isCorrect && direct ? "placement-feedback-pass" : ""}`} aria-live="polite">
          <div>
            <strong>{result.isCorrect && direct ? "This foundation looks ready." : result.isCorrect ? "This mode supports learning." : "This is a useful starting point."}</strong>
            <p>{result.isCorrect && !direct ? "Keeping the pattern visible cannot be used to skip direct subitising practice, but the same accessible mode remains available while learning." : result.feedback}</p>
          </div>
          <button className="button button-primary" onClick={next} type="button">
            {result.isCorrect && direct && progress.placement.status !== "completed" ? "Next challenge" : "Continue learning"} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  );
}
