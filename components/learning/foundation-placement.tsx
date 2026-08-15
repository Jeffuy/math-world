"use client";

import { useState } from "react";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import { Mascot } from "@/components/mascot/mascot";
import type { LearnerProgress, LearnerResponse, ValidationResult } from "@/learning/domain/types";
import { validateResponse } from "@/learning/exercises/validation";
import { seedLessons } from "@/learning/lessons/seed";
import { applyPlacementResponse, placementChallengeAt, placementChallengeCount } from "@/learning/placement/foundation-placement";

export function FoundationPlacement({ onExit, onProgress, progress }: {
  onExit: () => void;
  onProgress: (progress: LearnerProgress) => void;
  progress: LearnerProgress;
}) {
  const [displayIndex, setDisplayIndex] = useState(progress.placement.currentChallengeIndex);
  const challenge = placementChallengeAt(displayIndex);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [direct, setDirect] = useState(true);

  if (!challenge || (progress.placement.status === "completed" && !result)) {
    const recommended = progress.placement.recommendedSkillId
      ? seedLessons.find((lesson) => lesson.skillId === progress.placement.recommendedSkillId)
      : null;
    return (
      <section className="placement-card">
        <Mascot size="large" />
        <p className="section-kicker">Starting point ready</p>
        <h1>{recommended ? `A useful next idea is “${recommended.title}”.` : "Your next useful idea is ready."}</h1>
        <p>We checked every idea that was ready. We will ask about successful ideas again later.</p>
        <div className="placement-summary" aria-label="Placement summary">
          <p><strong>{progress.placement.successfulSkillIds.length}</strong><span>ready now</span></p>
          <p><strong>{progress.placement.failedSkillIds.length}</strong><span>worth learning next</span></p>
          <p><strong>{progress.placement.notTestedSkillIds.length}</strong><span>saved for later</span></p>
        </div>
        <button className="button button-primary" onClick={onExit} type="button">Continue learning <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  function respond(response: LearnerResponse): void {
    if (result) return;
    const validation = validateResponse(challenge!.exercise, response);
    const applied = applyPlacementResponse({ progress, challenge: challenge!, response, validation, attemptId: globalThis.crypto.randomUUID(), attemptedAt: new Date().toISOString() });
    setResult(validation);
    setDirect(applied.evidenceWasDirect);
    onProgress(applied.progress);
  }

  function next(): void {
    setResult(null);
    setDirect(true);
    setDisplayIndex(progress.placement.currentChallengeIndex);
  }

  const activeNumber = challenge.index + 1;
  return (
    <section className="placement-card" aria-labelledby="placement-title">
      <div className="placement-topline">
        <div><p className="section-kicker">Find my starting point</p><h1 id="placement-title">{challenge.label}</h1><p>Challenge {activeNumber} of {placementChallengeCount} · take your time</p></div>
        <button className="button button-quiet" onClick={onExit} type="button">Leave for now</button>
      </div>
      <div className="placement-progress" aria-label={`Challenge ${activeNumber} of ${placementChallengeCount}`} role="progressbar" aria-valuemin={1} aria-valuemax={placementChallengeCount} aria-valuenow={activeNumber}>
        <span style={{ width: `${activeNumber / placementChallengeCount * 100}%` }} />
      </div>
      <div className="placement-challenge">
        <h2>{challenge.step.title}</h2><p className="step-prompt">{challenge.exercise.prompt}</p><p className="step-guidance">{challenge.step.guidance}</p>
        <LessonInteraction disabled={Boolean(result)} exercise={challenge.exercise} key={challenge.exercise.id} onInteracted={() => undefined} onRespond={respond} step={challenge.step} />
      </div>
      {result && (
        <div className={`placement-feedback ${result.isCorrect && direct ? "placement-feedback-pass" : ""}`} aria-live="polite">
          <div>
            <strong>{result.isCorrect && direct ? "This idea is ready for now." : result.isCorrect ? "This option helped you practise." : "We found an idea to build."}</strong>
            <p>{result.isCorrect && !direct ? "You can keep using this option. We will also continue with the other ready ideas." : result.feedback}</p>
          </div>
          <button className="button button-primary" onClick={next} type="button">
            {progress.placement.status === "completed" ? "See my result" : "Next challenge"} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </section>
  );
}
