"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import {
  LessonEntryTransition,
  LessonEnvironmentShell,
  LessonStageHeader,
  LessonTrailProgress,
  StageCompletionEmblem,
} from "@/components/learning/lesson-environment";
import { FoundationPlacement } from "@/components/learning/foundation-placement";
import { Mascot } from "@/components/mascot/mascot";
import type { PipExpression } from "@/components/mascot/mascot";
import { MasteryMeter } from "@/components/progress/mastery-meter";
import { seedSkillById, seedSkills } from "@/learning/curriculum/seed";
import type {
  HintLevel,
  LearnerResponse,
  LearnerProgress,
  LearningActivity,
  ValidationResult,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { validateResponse } from "@/learning/exercises/validation";
import { resolveLessonEnvironment } from "@/learning/environments/counting-wilds-lessons";
import {
  buildWorldReturnHref,
  parseWorldLessonEntry,
  type WorldLessonEntryContext,
} from "@/learning/environments/entry-context";
import { environmentPresentationSafety } from "@/learning/environments/safety";
import type { LessonEnvironment } from "@/learning/environments/types";
import { seedLessonById, seedLessons } from "@/learning/lessons/seed";
import {
  createInitialSkillState,
  masteryStatusAt,
} from "@/learning/mastery/update-mastery";
import { getMisconception } from "@/learning/misconceptions/catalog";
import {
  advanceCompletedExercise,
  applyExerciseAttempt,
  completeLessonStep,
  getExerciseInstanceState,
  getLessonSession,
  restartLessonJourney,
  retireAttemptedExercise,
} from "@/learning/sessions/exercise-session";
import {
  lessonAccessFor,
  selectNextActivity,
} from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";
import { beginFoundationPlacement } from "@/learning/placement/foundation-placement";
import { countingWilds } from "@/learning/worlds/counting-wilds";
import { worldLessonActivity } from "@/learning/worlds/world-graph";

const initialProgress = createGuestProgress(new Date(0));
const initialActivity = selectNextActivity(
  seedSkills,
  seedLessons,
  initialProgress,
  new Date(0),
)!;

export function LessonPlayer() {
  const reduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [progress, setProgress] = useState<LearnerProgress>(initialProgress);
  const [activity, setActivity] = useState<LearningActivity>(initialActivity);
  const [hintLevel, setHintLevel] = useState(0);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [interactionReady, setInteractionReady] = useState(false);
  const [lastEvidenceAccepted, setLastEvidenceAccepted] = useState(true);
  const [showPlacement, setShowPlacement] = useState(false);
  const [entryContext, setEntryContext] = useState<WorldLessonEntryContext | null>(null);
  const [showEntryTransition, setShowEntryTransition] = useState(false);
  const [reviewJourneyComplete, setReviewJourneyComplete] = useState(false);

  const lesson = seedLessonById.get(activity.lessonId)!;
  const skill = seedSkillById.get(lesson.skillId)!;
  const environment = resolveLessonEnvironment(skill.id);
  const session = getLessonSession(progress, lesson.id, lesson.initialSeed);
  const isReview = activity.kind === "delayed-review";
  const isWaiting = activity.kind === "wait-for-review";
  const isConsolidation = [
    "independent-practice",
    "transfer-practice",
    "misconception-remediation",
  ].includes(activity.kind);
  const stepIndex = Math.min(session.currentStepIndex, lesson.steps.length);
  const step = isReview
    ? lesson.reviewStep
    : isWaiting
      ? undefined
      : activity.kind === "independent-practice"
        ? lesson.consolidationSteps.independentPractice
        : activity.kind === "transfer-practice"
          ? lesson.consolidationSteps.transferPractice
          : activity.kind === "misconception-remediation"
            ? lesson.consolidationSteps.misconceptionRemediation
            : lesson.steps[stepIndex];
  const exercise = step?.assessment
    ? generateExerciseForStep(lesson, step, session.currentSeed)
    : null;
  const exerciseState = exercise
    ? getExerciseInstanceState(progress, session, exercise.id)
    : null;
  const exerciseCompleted = exerciseState?.completed ?? false;
  const skillState =
    progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);
  const visibleStatus = masteryStatusAt(skillState, new Date());
  const misconception = getMisconception(result?.misconceptionId);
  const lessonComplete = !isReview && !isWaiting && !isConsolidation && step === undefined;
  const journeyComplete = lessonComplete || reviewJourneyComplete;
  const environmentSafety = step
    ? environmentPresentationSafety({ environment, step, exercise, hintLevel })
    : null;
  const recommendedNow = selectNextActivity(
    seedSkills,
    seedLessons,
    progress,
    new Date(),
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadGuestProgress(window.localStorage);
      const url = new URL(window.location.href);
      const requestedLessonId = url.searchParams.get("lesson");
      let preparedProgress = loaded;
      const requestedWorldActivity = requestedLessonId
        ? worldLessonActivity(
            requestedLessonId,
            countingWilds,
            seedSkills,
            seedLessons,
            loaded,
            new Date(),
          )
        : null;
      const requestedLesson = requestedLessonId ? seedLessonById.get(requestedLessonId) : undefined;
      const requestedSkillState = requestedLesson
        ? loaded.skillStates[requestedLesson.skillId]
        : undefined;
      const requestedSession = requestedLessonId
        ? loaded.lessonSessions[requestedLessonId]
        : undefined;
      if (
        requestedWorldActivity?.kind === "explore" &&
        requestedLesson &&
        requestedSession &&
        requestedSession.currentStepIndex >= requestedLesson.steps.length &&
        requestedSkillState &&
        ["proficient", "mastered"].includes(requestedSkillState.status)
      ) {
        preparedProgress = restartLessonJourney(
          loaded,
          requestedLesson.id,
          requestedLesson.initialSeed,
        );
        saveGuestProgress(window.localStorage, preparedProgress);
      }
      const recommended = selectNextActivity(seedSkills, seedLessons, preparedProgress, new Date());
      const worldActivity = requestedWorldActivity?.kind === "explore" &&
        requestedSkillState?.status === "learning" &&
        recommended?.skillId === requestedWorldActivity.skillId
        ? recommended
        : requestedWorldActivity;
      const nextActivity = worldActivity ?? recommended ?? initialActivity;
      const nextContext = parseWorldLessonEntry(url, countingWilds, nextActivity.lessonId);
      const replayingCompletedStage = requestedWorldActivity?.kind === "explore" &&
        requestedSkillState !== undefined &&
        ["proficient", "mastered"].includes(requestedSkillState.status);
      setProgress(preparedProgress);
      setActivity(nextActivity);
      setEntryContext(nextContext);
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setShowEntryTransition(Boolean(nextContext && !replayingCompletedStage && !prefersReducedMotion));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!showEntryTransition) return;
    const timer = window.setTimeout(() => setShowEntryTransition(false), 850);
    return () => window.clearTimeout(timer);
  }, [showEntryTransition]);

  function persist(next: LearnerProgress): void {
    setProgress(next);
    saveGuestProgress(window.localStorage, next);
  }

  function chooseLesson(lessonId: string): void {
    const chosen = seedLessonById.get(lessonId)!;
    setActivity({
      kind: "explore",
      lessonId,
      skillId: chosen.skillId,
      reason: "Explore this idea freely. Your main path will still build the earlier ideas first.",
    });
    setEntryContext(null);
    setReviewJourneyComplete(false);
    resetStepView();
    focusHeading();
  }

  function returnToRecommendation(): void {
    const next = selectNextActivity(seedSkills, seedLessons, progress, new Date());
    if (next) setActivity(next);
    setEntryContext(null);
    setReviewJourneyComplete(false);
    resetStepView();
    focusHeading();
  }

  function submitResponse(response: LearnerResponse): void {
    if (
      !step?.assessment ||
      !exercise ||
      exerciseCompleted ||
      result?.isCorrect ||
      (isReview && result !== null)
    ) return;

    const validation = validateResponse(exercise, response);
    const attemptedAt = new Date().toISOString();
    const applied = applyExerciseAttempt({
      progress,
      lessonId: lesson.id,
      initialSeed: lesson.initialSeed,
      exercise,
      skill,
      response,
      validation,
      evidenceType: step.assessment.evidenceType,
      representation: step.representation,
      hintsUsed: hintLevel,
      strongestHintLevel: hintLevel as 0 | HintLevel,
      attemptId: globalThis.crypto.randomUUID(),
      attemptedAt,
    });
    setResult(validation);
    setLastEvidenceAccepted(applied.acceptedForMastery);
    persist(applied.progress);
  }

  function continueLesson(): void {
    if (!step || isReview) return;
    if (step.assessment && !exerciseCompleted && !result?.isCorrect) return;
    const passiveTeaching = ["explanation", "worked-example"].includes(
      step.interaction,
    );
    if (!step.assessment && !passiveTeaching && !interactionReady) return;

    if (isConsolidation && exercise) {
      const advanced = advanceCompletedExercise(
        progress,
        lesson.id,
        lesson.initialSeed,
        exercise.id,
      );
      moveToRecommended({ ...advanced, updatedAt: new Date().toISOString() });
      return;
    }

    const completed = completeLessonStep(
      progress,
      lesson.id,
      lesson.initialSeed,
      step.id,
      stepIndex + 1,
      exercise?.id,
    );
    if (completed === progress) return;
    persist({ ...completed, updatedAt: new Date().toISOString() });
    resetStepView();
    focusHeading();
  }

  function finishReview(): void {
    if (!exercise || (!result && !exerciseCompleted)) return;
    const reviewPassed = result?.isCorrect ?? exerciseCompleted;
    const afterReview = reviewPassed
      ? advanceCompletedExercise(
          progress,
          lesson.id,
          lesson.initialSeed,
          exercise.id,
        )
      : retireAttemptedExercise(
          progress,
          lesson.id,
          lesson.initialSeed,
          exercise.id,
        );
    const finished = { ...afterReview, updatedAt: new Date().toISOString() };
    if (reviewPassed) {
      persist(finished);
      setReviewJourneyComplete(true);
      focusHeading();
      return;
    }
    moveToRecommended(finished);
  }

  function continueAfterJourney(): void {
    moveToRecommended({ ...progress, updatedAt: new Date().toISOString() });
  }

  function moveToRecommended(nextProgress: LearnerProgress): void {
    let preparedProgress = nextProgress;
    let next = selectNextActivity(
      seedSkills,
      seedLessons,
      preparedProgress,
      new Date(),
    );
    if (next?.kind === "start") {
      const nextLesson = seedLessonById.get(next.lessonId)!;
      const nextSession = getLessonSession(
        preparedProgress,
        nextLesson.id,
        nextLesson.initialSeed,
      );
      if (nextSession.currentStepIndex >= nextLesson.steps.length) {
        preparedProgress = restartLessonJourney(
          preparedProgress,
          nextLesson.id,
          nextLesson.initialSeed,
        );
        next = selectNextActivity(
          seedSkills,
          seedLessons,
          preparedProgress,
          new Date(),
        );
      }
    }
    persist(preparedProgress);
    if (next) setActivity(next);
    setEntryContext(null);
    setReviewJourneyComplete(false);
    resetStepView();
    focusHeading();
  }

  function resetStepView(): void {
    setHintLevel(0);
    setResult(null);
    setInteractionReady(false);
    setLastEvidenceAccepted(true);
  }

  function focusHeading(): void {
    window.requestAnimationFrame(() => headingRef.current?.focus());
  }

  function revealNextHint(): void {
    if (!step || hintLevel >= step.hints.length) return;
    setHintLevel((current) => current + 1);
  }

  function startPlacement(): void {
    const next = progress.placement.status === "in-progress"
      ? progress
      : beginFoundationPlacement(progress);
    persist(next);
    setShowPlacement(true);
  }

  function exitPlacement(): void {
    setShowPlacement(false);
    const next = selectNextActivity(seedSkills, seedLessons, progress, new Date());
    if (next) setActivity(next);
    resetStepView();
  }

  const progressPercentage = isReview || isWaiting || isConsolidation
    ? 100
    : Math.round((stepIndex / lesson.steps.length) * 100);

  if (showPlacement) {
    return (
      <FoundationPlacement
        onExit={exitPlacement}
        onProgress={persist}
        progress={progress}
      />
    );
  }

  return (
    <LessonEnvironmentShell environment={environment} safety={environmentSafety}>
      <LessonEntryTransition environment={environment} visible={showEntryTransition} />
      <LessonStageHeader
        actions={(
          <>
            {progress.placement.status !== "completed" && activity.kind !== "explore" && (
              <button className="button button-primary" onClick={startPlacement} type="button">
                {progress.placement.status === "in-progress" ? "Continue placement" : "Find my starting point"}
              </button>
            )}
            {activity.kind === "explore" && (
              <button className="button button-dark" onClick={returnToRecommendation} type="button">
                Continue learning <span aria-hidden="true">→</span>
              </button>
            )}
          </>
        )}
        activityLabel={activityKicker(activity)}
        environment={environment}
        objective={lesson.objective}
        reason={activity.reason}
        safety={environmentSafety}
        title={activityHeading(activity, lesson.title)}
      />

      <details className="lesson-library">
        <summary>Explore the lesson library</summary>
        <p>You can explore any lesson. Your main path builds ideas in a useful order.</p>
        <div className="lesson-tabs">
          {seedLessons.map((candidate) => {
            const candidateSkill = seedSkillById.get(candidate.skillId)!;
            const access = lessonAccessFor(
              candidateSkill,
              progress,
              recommendedNow?.skillId ?? null,
            );
            return (
              <button
                aria-current={candidate.id === lesson.id ? "page" : undefined}
                className={candidate.id === lesson.id ? "lesson-tab-active" : ""}
                key={candidate.id}
                onClick={() => chooseLesson(candidate.id)}
                type="button"
              >
                <small>{accessLabel(access)}</small>
                <strong>{candidate.title}</strong>
              </button>
            );
          })}
        </div>
      </details>

      <div className="lesson-layout">
        <aside className="lesson-sidebar" aria-label="Learning progress">
          <div>
            <p className="section-kicker">{skill.domain}</p>
            <h2>{lesson.title}</h2>
            <p>{lesson.objective}</p>
          </div>
          <MasteryMeter
            reviewDueAt={skillState.reviewDueAt}
            score={skillState.masteryScore}
            status={visibleStatus}
          />
          <div className="learning-status-card">
            <span>How this idea is growing</span>
            <ul>
              <li className={skillState.evidenceByType.independent.successfulAttempts > 0 ? "milestone-met" : ""}>Use it on your own</li>
              <li className={skillState.evidenceByType.transfer.successfulAttempts > 0 ? "milestone-met" : ""}>Use it somewhere new</li>
              <li className={skillState.evidenceByType["delayed-review"].successfulAttempts > 0 ? "milestone-met" : ""}>Remember it later</li>
            </ul>
          </div>
          <div className="effort-card">
            <span>Effort XP</span>
            <strong>{progress.totalXp}</strong>
            <p>Thoughtful effort counts even while an idea is still forming.</p>
          </div>
          <p className="saved-note"><span aria-hidden="true">✓</span> Progress stays on this device</p>
        </aside>

        <section className="exercise-card" aria-labelledby="lesson-step-heading">
          <div className="exercise-meta">
            <span>{isReview ? "Remember it later" : isWaiting ? "Review scheduled" : isConsolidation ? "Quick practice" : journeyComplete ? "Lesson complete" : `${step?.phase ?? "learning"} · step ${stepIndex + 1} of ${lesson.steps.length}`}</span>
            <span>{progressPercentage}% of this journey</span>
          </div>
          <div className="exercise-rule" aria-hidden="true"><span style={{ width: `${progressPercentage}%` }} /></div>
          <LessonTrailProgress
            complete={journeyComplete || isWaiting || isConsolidation}
            current={isReview ? (reviewJourneyComplete ? 1 : 0) : stepIndex}
            total={isReview ? 1 : lesson.steps.length}
          />

          <AnimatePresence mode="wait">
            {isWaiting ? (
              <WaitingForReview
                key={`${lesson.id}-waiting`}
                lessonTitle={lesson.title}
                reviewDueAt={skillState.reviewDueAt}
              />
            ) : journeyComplete ? (
              <JourneyComplete
                environment={environment}
                key={`${lesson.id}-complete`}
                nextActivity={recommendedNow}
                onContinue={continueAfterJourney}
                returnHref={buildWorldReturnHref(entryContext, skill.id)}
                reviewed={reviewJourneyComplete}
                status={visibleStatus}
              />
            ) : step ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="exercise-stage"
                exit={reduceMotion ? {} : { opacity: 0, y: -8 }}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                key={`${lesson.id}:${step.id}`}
                transition={{ duration: 0.2 }}
              >
                <p className="exercise-overline">{isReview ? "Check what stayed" : purposeLabel(step.purpose)}</p>
                <h2 id="lesson-step-heading" ref={headingRef} tabIndex={-1}>{step.title}</h2>
                <p className="step-prompt">{exercise?.prompt ?? step.prompt}</p>
                <p className="step-guidance">{step.guidance}</p>
                <LessonInteraction
                  disabled={exerciseCompleted || Boolean(result?.isCorrect) || (isReview && result !== null)}
                  environment={environment}
                  exercise={exercise}
                  hintLevel={hintLevel}
                  onRespond={submitResponse}
                  onInteracted={() => setInteractionReady(true)}
                  step={step}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          {step && !journeyComplete && (
            <>
              <div className="exercise-help">
                {step.hints.length > 0 && !exerciseCompleted && !result?.isCorrect && (
                  <button className="hint-button" onClick={revealNextHint} type="button">
                    <span aria-hidden="true">◇</span>{" "}
                    {hintLevel === 0 ? "Show a hint" : hintLevel < step.hints.length ? "Show the next hint" : "All hints revealed"}
                  </button>
                )}
                {hintLevel > 0 && (
                  <div className="hint-copy" aria-live="polite">
                    <span>Hint {hintLevel} of {step.hints.length}</span>
                    <p>{step.hints[hintLevel - 1]?.text}</p>
                  </div>
                )}
              </div>

              <div className={`feedback-panel ${result ? (result.isCorrect ? "feedback-correct" : "feedback-retry") : ""}`} aria-live="polite">
                {(!step.assessment || result || exerciseCompleted) && (
                  <Mascot expression={feedbackPipExpression(result, exerciseCompleted, interactionReady)} explorer size="small" />
                )}
                <div>
                  {result ? (
                    <>
                      <strong>{result.isCorrect ? "That idea holds." : misconception?.title ?? "Try another look."}</strong>
                      <p>{result.feedback}</p>
                      {result.isCorrect && !lastEvidenceAccepted && (
                        <p className="remediation-copy">
                          <b>Learning note:</b>{" "}
                          {exercise?.evidenceQuality === "supporting"
                            ? "This answer helps you practise. Try the full challenge when you are ready."
                            : "Your effort is saved. Build the earlier ideas before using this lesson on your main path."}
                        </p>
                      )}
                      {!result.isCorrect && misconception && (
                        <p className="remediation-copy"><b>Try this:</b> {misconception.remediation}</p>
                      )}
                    </>
                  ) : exerciseCompleted ? (
                    <><strong>Response saved.</strong><p>Continue when you are ready.</p></>
                  ) : step.assessment ? (
                    <><strong>Your turn.</strong><p>Choose an answer, then revise your thinking if needed.</p></>
                  ) : interactionReady ? (
                    <><strong>Ready to continue.</strong><p>Hold onto what changed—and what stayed true.</p></>
                  ) : (
                    <><strong>Explore first.</strong><p>Use the interaction before moving to the next idea.</p></>
                  )}
                </div>
                {isReview && (result || exerciseCompleted) && (
                  <button className="button button-primary" onClick={finishReview} type="button">
                    {result?.isCorrect || exerciseCompleted ? "Continue learning" : "Rebuild this idea"} <span aria-hidden="true">→</span>
                  </button>
                )}
                {!isReview && (result?.isCorrect || exerciseCompleted || (!step.assessment && (interactionReady || ["explanation", "worked-example"].includes(step.interaction)))) && (
                  <button className="button button-primary" onClick={continueLesson} type="button">
                    {isConsolidation ? "Next useful activity" : "Next idea"} <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </LessonEnvironmentShell>
  );
}

function JourneyComplete({
  environment,
  nextActivity,
  onContinue,
  returnHref,
  reviewed,
  status,
}: {
  environment: LessonEnvironment;
  nextActivity: LearningActivity | null;
  onContinue: () => void;
  returnHref: string;
  reviewed: boolean;
  status: string;
}) {
  const proficient = ["proficient", "review-due", "mastered"].includes(status);
  return (
    <motion.div animate={{ opacity: 1, y: 0 }} className="lesson-complete" initial={{ opacity: 0, y: 8 }}>
      <StageCompletionEmblem environment={environment} mastered={status === "mastered"} />
      <Mascot expression="celebrating" explorer size="large" />
      <p className="exercise-overline">{reviewed ? "Review complete" : proficient ? "Ready for now" : "Understanding is growing"}</p>
      <h2 id="lesson-step-heading">{reviewed ? "This idea stayed with you." : proficient ? "You can use this idea today." : "This idea is taking shape."}</h2>
      <p>{reviewed ? `${environment.landmark} remembers your return.` : proficient ? "A later review will check whether it stayed with you." : "Mathworld will choose the most useful next practice or earlier idea."}</p>
      <div className="lesson-complete-actions">
        <Link className="button button-primary" href={returnHref}>
          Back to the world <span aria-hidden="true">→</span>
        </Link>
        {nextActivity && (
          <button className="button button-quiet" onClick={onContinue} type="button">
            {nextActionLabel(nextActivity)}
          </button>
        )}
      </div>
    </motion.div>
  );
}

function feedbackPipExpression(
  result: ValidationResult | null,
  exerciseCompleted: boolean,
  interactionReady: boolean,
): PipExpression {
  if (result?.isCorrect) return "celebrating";
  if (result) return result.misconceptionId ? "confused" : "thinking";
  if (exerciseCompleted) return "idle";
  return interactionReady ? "curious" : "thinking";
}

function WaitingForReview({
  lessonTitle,
  reviewDueAt,
}: {
  lessonTitle: string;
  reviewDueAt: string | null;
}) {
  return (
    <motion.div animate={{ opacity: 1 }} className="lesson-complete" initial={{ opacity: 0 }}>
      <Mascot explorer size="large" />
      <p className="exercise-overline">Ready for now</p>
      <h2 id="lesson-step-heading">Let this idea rest.</h2>
      <p>You showed that you can use “{lessonTitle}”. We will ask about it again {reviewDueAt ? formatReviewDate(reviewDueAt) : "later"}.</p>
      <p className="waiting-note">You can explore another lesson, or return when the review is ready.</p>
    </motion.div>
  );
}

function activityKicker(activity: LearningActivity): string {
  if (activity.kind === "delayed-review") return "Review ready";
  if (activity.kind === "explore") return "Exploration mode";
  if (activity.kind === "wait-for-review") return "Good stopping point";
  if (["independent-practice", "transfer-practice", "misconception-remediation"].includes(activity.kind)) return "Quick practice";
  return "Continue learning";
}

function activityHeading(activity: LearningActivity, lessonTitle: string): string {
  if (activity.kind === "delayed-review") return `Remember ${lessonTitle.toLowerCase()}?`;
  if (activity.kind === "wait-for-review") return "You have done the useful work for now.";
  if (activity.kind === "independent-practice") return `Use ${lessonTitle.toLowerCase()} independently`;
  if (activity.kind === "transfer-practice") return `Use ${lessonTitle.toLowerCase()} somewhere new`;
  if (activity.kind === "misconception-remediation") return `Rebuild one part of ${lessonTitle.toLowerCase()}`;
  return lessonTitle;
}

function accessLabel(access: string): string {
  if (access === "recommended") return "Recommended";
  if (access === "needs-foundation") return "Explore · foundation first";
  return "Available to explore";
}

function nextActionLabel(activity: LearningActivity): string {
  if (activity.kind === "delayed-review") return "Complete the ready review";
  if (activity.kind === "strengthen-foundation") return "Strengthen this foundation";
  if (activity.kind === "continue") return "Continue this idea";
  if (activity.kind === "independent-practice") return "Try one independent challenge";
  if (activity.kind === "transfer-practice") return "Try one transfer challenge";
  if (activity.kind === "misconception-remediation") return "Repair the misconception";
  if (activity.kind === "wait-for-review") return "See the review plan";
  return "Begin the next idea";
}

function formatReviewDate(value: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
}

function purposeLabel(purpose: string): string {
  const labels: Record<string, string> = {
    teach: "Learn the idea",
    discover: "Discover what stays true",
    practise: "Practice with support",
    assess: "Show your understanding",
    remediate: "Repair the idea",
    reflect: "Reflect on the relationship",
    review: "Reflect and review",
  };
  return labels[purpose] ?? purpose;
}
