"use client";

import { useEffect, useState } from "react";
import { ObjectGroup } from "@/components/learning/object-group";
import { NumberBond } from "@/components/learning/number-bond";
import { NumberLine } from "@/components/learning/number-line";
import { TenUnit } from "@/components/learning/ten-unit";
import { Mascot } from "@/components/mascot/mascot";
import { MathExpression } from "@/components/math/math-expression";
import { CreatureGroup } from "@/components/world/math-creature";
import type {
  GeneratedExercise,
  LearnerResponse,
  LessonStep,
} from "@/learning/domain/types";
import type { CreatureVariant, LessonEnvironment } from "@/learning/environments/types";
import {
  combineCreatureActors,
  creatureActorIds,
  increaseCreatureActors,
  splitCreatureActors,
} from "@/learning/environments/mathematical-actors";
import { environmentPresentationSafety } from "@/learning/environments/safety";
import {
  isPresentationFieldHidden,
  objectGroupAccessibleLabel,
  presentedMathValue,
  resolveExercisePresentation,
} from "@/learning/exercises/presentation";
import { briefVisualExposureMs } from "@/learning/exercises/brief-visual";
import {
  numberLineSubmissionIsDisabled,
  partWholeSubmissionIsDisabled,
  responseControlIsDisabled,
} from "@/learning/exercises/assessment-integrity";
import {
  markedObjectIndexes,
  uniqueTouchedObjectIds,
} from "@/learning/exercises/touch-history";

interface LessonInteractionProps {
  step: LessonStep;
  exercise: GeneratedExercise | null;
  disabled: boolean;
  onRespond: (response: LearnerResponse) => void;
  onInteracted: () => void;
  environment?: LessonEnvironment;
  hintLevel?: number;
}

export function LessonInteraction({
  step,
  exercise,
  disabled,
  onRespond,
  onInteracted,
  environment,
  hintLevel = 0,
}: LessonInteractionProps) {
  const [interactionComplete, setInteractionComplete] = useState(false);
  const markInteracted = () => {
    setInteractionComplete(true);
    onInteracted();
  };
  const responseDisabled = responseControlIsDisabled({
    disabled,
    requiresInteractionBeforeResponse:
      exercise?.requiresInteractionBeforeResponse ?? false,
    interactionComplete,
  });
  const safety = environment
    ? environmentPresentationSafety({ environment, step, exercise, hintLevel })
    : null;
  const actors: SceneActors = {
    useCreatures: safety?.useCreatureActors ?? false,
    variant: environment?.creatureVariant ?? "meadow",
    hintStart: hintLevel > 0,
  };
  return (
    <div className="learning-interaction">
      {step.interaction === "explanation" && <ExplanationScene actors={actors} step={step} />}
      {step.interaction === "worked-example" && <WorkedExampleScene actors={actors} step={step} />}
      {step.interaction === "notice" && (
        <RevealScene actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "reflection" && (
        <RevealScene step={step} onInteracted={markInteracted} reflection />
      )}
      {step.interaction === "numeral-gallery" && (
        <NumeralGallery step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "remove-to-zero" && (
        <RemoveToZeroScene actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "touch-count" && !exercise && (
        <TouchCountScene actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "rearrange" && (
        <RearrangeScene actors={actors} step={step} exercise={exercise} onInteracted={markInteracted} />
      )}
      {step.interaction === "part-whole-builder" && !exercise && (
        <PartWholeBuilder actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "number-line-explore" && !exercise && (
        <NumberLineExplore step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "combine-groups" && (
        <CombineGroups actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "increase-group" && (
        <IncreaseGroup actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "regroup-ten" && !exercise && (
        <RegroupTenScene actors={actors} step={step} onInteracted={markInteracted} />
      )}
      {(step.interaction === "question" || step.interaction === "select-answer") && (
        <AssessmentScene actors={actors} step={step} exercise={exercise} />
      )}
      {step.interaction === "teach-mascot" && <TeachMascotScene step={step} />}

      {exercise && (
        <ResponseControl
          disabled={responseDisabled}
          exercise={exercise}
          actors={actors}
          onRespond={onRespond}
        />
      )}
    </div>
  );
}

function NumeralGallery({ step, onInteracted }: { step: LessonStep; onInteracted: () => void }) {
  const pairs = step.content.numeralPairs ?? [];
  const pages = [pairs.slice(0, 4), pairs.slice(4, 8), pairs.slice(8, 11)];
  const [visiblePages, setVisiblePages] = useState(1);
  return (
    <div className="numeral-gallery">
      <div className="numeral-pair-grid" aria-label="Numerals and their number names">
        {pages.slice(0, visiblePages).flat().map((pair) => (
          <div className="numeral-pair" key={pair.numeral}>
            <strong>{pair.numeral}</strong><span>{pair.numberWord}</span>
          </div>
        ))}
      </div>
      {visiblePages < pages.length ? (
        <button className="discovery-button" onClick={() => {
          const next = visiblePages + 1;
          setVisiblePages(next);
          if (next === pages.length) onInteracted();
        }} type="button">Show the next numerals</button>
      ) : <p className="idea-reveal">You have met every numeral from 0 to 10.</p>}
    </div>
  );
}

interface SceneActors {
  useCreatures: boolean;
  variant: CreatureVariant;
  hintStart: boolean;
}

function RemoveToZeroScene({ actors, step, onInteracted }: { actors: SceneActors; step: LessonStep; onInteracted: () => void }) {
  const [quantity, setQuantity] = useState(step.content.quantity ?? 3);
  return (
    <div className="reveal-scene">
      {quantity === 0
        ? actors.useCreatures
          ? <CreatureGroup actorIds={[]} count={0} label="Empty collection of Mibbles" variant={actors.variant} />
          : <div aria-label="Empty collection of objects" className="empty-collection">Empty collection</div>
        : <MathematicalCollection actors={actors} actorIds={creatureActorIds(quantity, "zero")} quantity={quantity} label="Objects that can be removed" />}
      <button className="discovery-button" disabled={quantity === 0} onClick={() => {
        const next = Math.max(0, quantity - 1);
        setQuantity(next);
        if (next === 0) onInteracted();
      }} type="button">Remove one object</button>
      {quantity === 0 && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function ExplanationScene({ actors, step }: { actors: SceneActors; step: LessonStep }) {
  const explanation = step.content.explanation;
  return (
    <div className="teaching-explanation">
      <ContentScene actors={actors} step={step} content={step.content} />
      {explanation && (
        <div className="teaching-copy">
          <p>{explanation.body}</p>
          {explanation.expression && (
            <MathExpression
              expression={explanation.expression}
              label={explanation.expression}
            />
          )}
          {explanation.highlight && <strong>{explanation.highlight}</strong>}
        </div>
      )}
    </div>
  );
}

function WorkedExampleScene({ actors, step }: { actors: SceneActors; step: LessonStep }) {
  const example = step.content.workedExample;
  if (!example) return null;
  return (
    <div className="worked-example">
      <ContentScene actors={actors} step={step} content={step.content} />
      <div className="worked-example-copy">
        <span className="worked-example-label">Worked example</span>
        <p className="worked-example-problem">{example.problem}</p>
        <ol>
          {example.lines.map((line) => (
            <li key={`${line.label}-${line.body}`}>
              <span>{line.label}</span>
              <p>{line.body}</p>
              {line.expression && (
                <MathExpression expression={line.expression} label={line.expression} />
              )}
            </li>
          ))}
        </ol>
        {example.conclusion && <strong className="worked-example-conclusion">{example.conclusion}</strong>}
      </div>
    </div>
  );
}

function RevealScene({
  step,
  actors,
  onInteracted,
  reflection = false,
}: {
  step: LessonStep;
  onInteracted: () => void;
  reflection?: boolean;
  actors?: SceneActors;
}) {
  const [revealed, setRevealed] = useState(false);
  const content = step.content;
  return (
    <div className="reveal-scene">
      {!reflection && <ContentScene actors={actors ?? { useCreatures: false, variant: "meadow", hintStart: false }} step={step} content={content} />}
      <button
        className="discovery-button"
        onClick={() => {
          setRevealed(true);
          onInteracted();
        }}
        type="button"
      >
        {reflection ? "Reveal the big idea" : "Reveal what matters"}
      </button>
      {revealed && <p className="idea-reveal">{content.reveal}</p>}
    </div>
  );
}

function TouchCountScene({
  actors,
  step,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  onInteracted: () => void;
}) {
  const quantity = step.content.quantity ?? 0;
  const [touched, setTouched] = useState<Set<number>>(new Set());

  function touch(index: number): void {
    if (touched.has(index)) return;
    const next = new Set(touched).add(index);
    setTouched(next);
    if (next.size === quantity) onInteracted();
  }

  return (
    <div className="touch-scene">
      <MathematicalCollection
        actors={actors}
        actorIds={creatureActorIds(quantity, "touch")}
        arrangement={step.content.arrangement}
        label={actors.useCreatures ? "Touchable group of Mibbles" : `${quantity} touchable objects`}
        onTouch={touch}
        quantity={quantity}
        touched={touched}
      />
      <p className="count-readout" aria-live="polite">
        <strong>{touched.size}</strong> of {quantity} counted
      </p>
      {touched.size === quantity && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function RearrangeScene({
  actors,
  step,
  exercise,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  exercise: GeneratedExercise | null;
  onInteracted: () => void;
}) {
  const [moved, setMoved] = useState(false);
  const content = exercise?.payload ?? step.content;
  const quantity = content.quantity ?? 0;
  return (
    <div className="rearrange-scene">
      <MathematicalCollection
        actors={actors}
        actorIds={creatureActorIds(quantity, "conservation")}
        arrangement={moved ? content.alternateArrangement : content.arrangement}
        label={objectGroupAccessibleLabel(
          content,
          "quantity",
          `${quantity} objects in ${moved ? "the second" : "the first"} arrangement`,
        )}
        quantity={quantity}
        moved={moved}
      />
      <button
        className="discovery-button"
        onClick={() => {
          setMoved((current) => !current);
          onInteracted();
        }}
        type="button"
      >
        {moved ? "Return to the first arrangement" : "Spread out the same group"}
      </button>
    </div>
  );
}

function PartWholeBuilder({
  actors,
  step,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  onInteracted: () => void;
}) {
  const total = step.content.total ?? 0;
  const [left, setLeft] = useState(step.content.groupA ?? total);
  const right = total - left;
  const [moved, setMoved] = useState(false);
  const actorSplit = splitCreatureActors(total, left, "part-whole");

  function move(nextLeft: number): void {
    setLeft(nextLeft);
    setMoved(true);
    onInteracted();
  }

  return (
    <div className="part-whole-scene">
      <div className="whole-label"><span>Whole</span><strong>{total}</strong></div>
      <div className="part-grid">
        <PartCard actors={actors} actorIds={actorSplit.partA} label="Part A" part="a" quantity={left} />
        <PartCard actors={actors} actorIds={actorSplit.partB} label="Part B" part="b" quantity={right} tone="mint" />
      </div>
      <div className="move-controls" aria-label="Move objects between parts">
        <button disabled={left <= 1} onClick={() => move(left - 1)} type="button">Move one right →</button>
        <button disabled={right <= 1} onClick={() => move(left + 1)} type="button">← Move one left</button>
      </div>
      {moved && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function CombineGroups({
  actors,
  step,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  onInteracted: () => void;
}) {
  const [combined, setCombined] = useState(false);
  const left = step.content.groupA ?? 0;
  const right = step.content.groupB ?? 0;
  const actorGroups = combineCreatureActors(left, right, "addition");
  return (
    <div className={`combine-scene ${combined ? "combine-scene-done" : ""}`}>
      {!combined ? (
        <div className="combine-groups" aria-label={`${left} objects and ${right} objects`}>
          <MathematicalCollection actors={actors} actorIds={actorGroups.first} groupId="addend-a" label={`First group: ${left}`} quantity={left} />
          <span className="combine-symbol" aria-hidden="true">+</span>
          <MathematicalCollection actors={actors} actorIds={actorGroups.second} groupId="addend-b" label={`Second group: ${right}`} quantity={right} tone="mint" />
        </div>
      ) : (
        <div className="combine-groups-complete">
          <MathematicalCollection actors={actors} actorIds={actorGroups.combined} groupId="combined" label={`Combined group: ${left + right}`} moved quantity={left + right} />
        </div>
      )}
      <button
        className="discovery-button"
        disabled={combined}
        onClick={() => {
          setCombined(true);
          onInteracted();
        }}
        type="button"
      >
        {combined ? "Groups combined" : "Combine the groups"}
      </button>
      {combined && (
        <div className="combine-result" aria-live="polite">
          <strong>{step.content.equation}</strong>
          <p>{step.content.reveal}</p>
        </div>
      )}
    </div>
  );
}

function IncreaseGroup({
  actors,
  step,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  onInteracted: () => void;
}) {
  const [increased, setIncreased] = useState(false);
  const start = step.content.startValue ?? 0;
  const change = step.content.changeValue ?? 0;
  const actorGroups = increaseCreatureActors(start, change, "increase");
  const arrivalIndexes = new Set(actorGroups.arrivals.map((_, index) => start + index));
  return (
    <div className={`increase-scene ${increased ? "increase-scene-done" : ""}`}>
      <div className="increase-stage">
        <span>{increased ? "The quantity after more arrive" : "The starting quantity"}</span>
        <MathematicalCollection
          actors={actors}
          actorIds={increased ? actorGroups.increased : actorGroups.existing}
          groupId="increase"
          label={increased ? `Grown group: ${start + change}` : `Starting group: ${start}`}
          moved={increased}
          quantity={increased ? start + change : start}
          {...(increased ? { selected: arrivalIndexes } : {})}
        />
      </div>
      <button
        className="discovery-button"
        disabled={increased}
        onClick={() => {
          setIncreased(true);
          onInteracted();
        }}
        type="button"
      >
        {increased ? `${change} more arrived` : `Let ${change} more arrive`}
      </button>
      {increased && (
        <div className="combine-result" aria-live="polite">
          <strong>{step.content.equation}</strong>
          <p>{step.content.reveal}</p>
        </div>
      )}
    </div>
  );
}

function RegroupTenScene({
  actors,
  step,
  onInteracted,
}: {
  actors: SceneActors;
  step: LessonStep;
  onInteracted: () => void;
}) {
  const totalOnes = step.content.quantity ?? 10;
  const [onesInUnit, setOnesInUnit] = useState(0);
  function moveIntoUnit(): void {
    const next = Math.min(10, onesInUnit + 1);
    setOnesInUnit(next);
    if (next === 10) onInteracted();
  }
  return (
    <div className="ten-unit-builder">
      <TenUnit
        onesInUnit={onesInUnit}
        totalOnes={totalOnes}
        useCreatures={actors.useCreatures}
        variant={actors.variant}
      />
      <div className="move-controls" aria-label="Move ones into or out of the ten unit">
        <button disabled={onesInUnit >= Math.min(10, totalOnes)} onClick={moveIntoUnit} type="button">Move one into the unit</button>
        <button disabled={onesInUnit === 0} onClick={() => setOnesInUnit((value) => value - 1)} type="button">Move one back out</button>
      </div>
      {onesInUnit === 10 && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function NumberLineExplore({ step, onInteracted }: { step: LessonStep; onInteracted: () => void }) {
  const numberLine = step.content.numberLine ?? { minimum: 0, maximum: 5, step: 1 };
  const [value, setValue] = useState(numberLine.minimum);
  const definition = {
    mode: "number-line-placement" as const,
    ...numberLine,
    targetValue: step.content.targetValue ?? numberLine.minimum,
  };
  return (
    <div className="number-line-explore">
      <NumberLine
        definition={definition}
        disabled={false}
        onChange={(next) => { setValue(next); onInteracted(); }}
        value={value}
      />
      <p className="idea-reveal">{value === definition.targetValue ? step.content.reveal : `Move to ${definition.targetValue}.`}</p>
    </div>
  );
}

function AssessmentScene({
  actors,
  step,
  exercise,
}: {
  actors: SceneActors;
  step: LessonStep;
  exercise: GeneratedExercise | null;
}) {
  const content = exercise?.payload ?? step.content;
  if (step.interaction === "brief-visual") return null;
  if (
    exercise?.response.mode === "touch-sequence" ||
    exercise?.response.mode === "ordered-sequence" ||
    exercise?.response.mode === "part-whole-build" ||
    exercise?.response.mode === "ten-unit-build"
  ) {
    return content.story ? <p className="story-card">{content.story}</p> : null;
  }
  return <ContentScene actors={actors} step={step} content={content} exercise={exercise} />;
}

function TeachMascotScene({ step }: { step: LessonStep }) {
  return (
    <div className="teach-mascot-scene">
      <Mascot expression="thinking" explorer size="large" />
      <div>
        <span>Pip’s thinking</span>
        <p>{step.prompt}</p>
      </div>
    </div>
  );
}

function ResponseControl({
  actors,
  disabled,
  exercise,
  onRespond,
}: {
  actors: SceneActors;
  disabled: boolean;
  exercise: GeneratedExercise;
  onRespond: (response: LearnerResponse) => void;
}) {
  switch (exercise.response.mode) {
    case "choice":
      return (
        <div className="answer-grid" aria-label="Choose an answer">
          {exercise.response.choices.map((choice) => (
            <button
              className="answer-button"
              disabled={disabled}
              key={choice.value}
              onClick={() => onRespond({ mode: "choice", value: choice.value })}
              type="button"
            >
              {choice.numberBond ? (
                <><NumberBond bond={choice.numberBond} /><span className="answer-choice-label">{choice.label}</span></>
              ) : choice.objectQuantity !== undefined ? (
                <ChoiceObjectGroup label={choice.label} quantity={choice.objectQuantity} />
              ) : choice.label}
            </button>
          ))}
        </div>
      );
    case "numeric-input":
      return exercise.payload.briefVisual ? (
        <BriefVisualResponseControl
          disabled={disabled}
          exercise={exercise}
          onRespond={onRespond}
        />
      ) : (
        <NumericResponseControl disabled={disabled} onRespond={onRespond} />
      );
    case "touch-sequence":
      return (
        <TouchSequenceControl
          disabled={disabled}
          definition={exercise.response}
          exercise={exercise}
          actors={actors}
          onRespond={onRespond}
        />
      );
    case "ordered-sequence":
      return (
        <OrderedSequenceControl
          disabled={disabled}
          definition={exercise.response}
          onRespond={onRespond}
        />
      );
    case "part-whole-build":
      return (
        <PartWholeResponseControl
          disabled={disabled}
          definition={exercise.response}
          exercise={exercise}
          actors={actors}
          onRespond={onRespond}
        />
      );
    case "ten-unit-build":
      return (
        <TenUnitResponseControl
          actors={actors}
          disabled={disabled}
          definition={exercise.response}
          onRespond={onRespond}
        />
      );
    case "number-line-placement":
      return <NumberLinePlacementControl disabled={disabled} definition={exercise.response} onRespond={onRespond} />;
  }
}

function ChoiceObjectGroup({ label, quantity }: { label: string; quantity: number }) {
  return (
    <span aria-label={label} className="choice-object-group">
      <span aria-hidden="true">{quantity === 0 ? "Empty" : Array.from({ length: quantity }, () => "✦").join(" ")}</span>
      <span className="answer-choice-label">{label}</span>
    </span>
  );
}

function NumberLinePlacementControl({
  definition,
  disabled,
  onRespond,
}: {
  definition: Extract<GeneratedExercise["response"], { mode: "number-line-placement" }>;
  disabled: boolean;
  onRespond: (response: LearnerResponse) => void;
}) {
  const [value, setValue] = useState<number | null>(definition.startValue ?? null);
  return (
    <div className="number-line-response">
      {definition.startValue !== undefined && definition.moveBy !== undefined && (
        <p className="number-line-journey">
          Start at <strong>{definition.startValue}</strong>. Move forward <strong>{definition.moveBy}</strong> equal steps.
        </p>
      )}
      <NumberLine definition={definition} disabled={disabled} onChange={setValue} value={value} />
      <button
        className="button button-primary response-submit"
        disabled={numberLineSubmissionIsDisabled(disabled, value)}
        onClick={() => {
          if (value !== null) onRespond({ mode: "number-line-placement", value });
        }}
        type="button"
      >Check position</button>
    </div>
  );
}

function TenUnitResponseControl({
  actors,
  disabled,
  definition,
  onRespond,
}: {
  actors: SceneActors;
  disabled: boolean;
  definition: Extract<GeneratedExercise["response"], { mode: "ten-unit-build" }>;
  onRespond: (response: LearnerResponse) => void;
}) {
  const [onesInUnit, setOnesInUnit] = useState(0);
  return (
    <div className="ten-unit-response">
      <TenUnit
        onesInUnit={onesInUnit}
        totalOnes={definition.totalOnes}
        useCreatures={actors.useCreatures}
        variant={actors.variant}
      />
      <div className="move-controls" aria-label="Build one unit of ten">
        <button
          disabled={disabled || onesInUnit >= Math.min(10, definition.totalOnes)}
          onClick={() => setOnesInUnit((value) => value + 1)}
          type="button"
        >Move one into the unit</button>
        <button
          disabled={disabled || onesInUnit === 0}
          onClick={() => setOnesInUnit((value) => value - 1)}
          type="button"
        >Move one back out</button>
      </div>
      <button
        className="button button-primary response-submit"
        disabled={disabled || onesInUnit === 0}
        onClick={() => onRespond({ mode: "ten-unit-build", onesInUnit })}
        type="button"
      >Check this ten unit</button>
    </div>
  );
}

function NumericResponseControl({
  disabled,
  onRespond,
  visualMode,
}: {
  disabled: boolean;
  onRespond: (response: LearnerResponse) => void;
  visualMode?: "brief" | "persistent";
}) {
  const [value, setValue] = useState("");
  function submit(): void {
    if (value.trim()) {
      onRespond({
        mode: "numeric-input",
        value,
        ...(visualMode ? { visualMode } : {}),
      });
    }
  }
  return (
    <form
      className="numeric-response"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor="numeric-answer">Your answer</label>
      <div>
        <input
          autoComplete="off"
          disabled={disabled}
          id="numeric-answer"
          inputMode="decimal"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          }}
          onChange={(event) => setValue(event.target.value)}
          pattern="[+-]?[0-9]*[.]?[0-9]*"
          value={value}
        />
        <button className="button button-primary" disabled={disabled || !value.trim()} type="submit">
          Check answer
        </button>
      </div>
    </form>
  );
}

function BriefVisualResponseControl({
  disabled,
  exercise,
  onRespond,
}: {
  disabled: boolean;
  exercise: GeneratedExercise;
  onRespond: (response: LearnerResponse) => void;
}) {
  const exposureMs = exercise.payload.briefVisual
    ? briefVisualExposureMs(exercise.payload)
    : 0;
  const [persistent, setPersistent] = useState(false);
  const [phase, setPhase] = useState<"ready" | "visible" | "hidden">("ready");

  useEffect(() => {
    if (phase !== "visible" || persistent) return;
    const timer = window.setTimeout(() => setPhase("hidden"), exposureMs);
    return () => window.clearTimeout(timer);
  }, [exposureMs, persistent, phase]);

  return (
    <div className="brief-visual-response">
      <div className="brief-visual-stage" aria-live="polite">
        {phase === "ready" ? (
          <>
            <strong>Ready?</strong>
            <p>The pattern will stay for a comfortable brief look. Take as long as you need to answer after it hides.</p>
            <button
              className="button button-primary"
              disabled={disabled}
              onClick={() => setPhase("visible")}
              type="button"
            >
              Show pattern
            </button>
            {exercise.payload.briefVisual?.allowPersistentView && (
              <label className="persistent-view-option">
                <input
                  checked={persistent}
                  disabled={disabled}
                  onChange={(event) => setPersistent(event.target.checked)}
                  type="checkbox"
                />
                <span><b>Keep pattern visible</b><small>You can use this option while learning.</small></span>
              </label>
            )}
          </>
        ) : phase === "visible" ? (
          <ObjectGroup
            arrangement={exercise.payload.arrangement}
            label="Briefly shown structured group of objects"
            quantity={exercise.payload.quantity ?? 0}
          />
        ) : (
          <div className="brief-visual-hidden">
            <span aria-hidden="true">◇</span>
            <strong>Pattern hidden</strong>
            <p>There is no timer now.</p>
          </div>
        )}
      </div>
      {phase !== "ready" && (
        <>
          <p className="brief-visual-question">How many?</p>
          <NumericResponseControl
            disabled={disabled || phase === "visible" && !persistent}
            onRespond={onRespond}
            visualMode={persistent ? "persistent" : "brief"}
          />
        </>
      )}
    </div>
  );
}

function TouchSequenceControl({
  actors,
  disabled,
  definition,
  exercise,
  onRespond,
}: {
  actors: SceneActors;
  disabled: boolean;
  definition: Extract<GeneratedExercise["response"], { mode: "touch-sequence" }>;
  exercise: GeneratedExercise;
  onRespond: (response: LearnerResponse) => void;
}) {
  const [touchHistory, setTouchHistory] = useState<string[]>([]);
  const markedIds = uniqueTouchedObjectIds(touchHistory);
  const touched = markedObjectIndexes(definition.targetIds, touchHistory);
  function touch(index: number): void {
    const id = definition.targetIds[index]!;
    setTouchHistory((current) => [...current, id]);
  }
  return (
    <div className="touch-response">
      <MathematicalCollection
        actors={actors}
        actorIds={definition.targetIds}
        arrangement={exercise.payload.arrangement}
        label={actors.useCreatures ? "Countable group of Mibbles" : "Countable group of objects"}
        {...(!disabled ? { onTouch: touch } : {})}
        quantity={definition.targetIds.length}
        touched={touched}
      />
      <p className="count-readout" aria-live="polite">
        <strong>{markedIds.length}</strong> of {definition.targetIds.length} marked · {touchHistory.length} touches
      </p>
      <div className="touch-response-actions">
        <button
          className="button button-primary response-submit"
          disabled={disabled || touchHistory.length === 0}
          onClick={() => onRespond({ mode: "touch-sequence", touchHistory })}
          type="button"
        >
          Check counting path
        </button>
        <button
          className="button button-quiet"
          disabled={disabled || touchHistory.length === 0}
          onClick={() => setTouchHistory([])}
          type="button"
        >
          Reset count
        </button>
      </div>
    </div>
  );
}

function OrderedSequenceControl({
  disabled,
  definition,
  onRespond,
}: {
  disabled: boolean;
  definition: Extract<GeneratedExercise["response"], { mode: "ordered-sequence" }>;
  onRespond: (response: LearnerResponse) => void;
}) {
  const [values, setValues] = useState(definition.availableValues);
  function move(index: number, offset: -1 | 1): void {
    const target = index + offset;
    if (target < 0 || target >= values.length) return;
    setValues((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }
  return (
    <div className="ordered-response">
      <ol aria-label="Values to order">
        {values.map((value, index) => (
          <li key={value}>
            <strong>{value}</strong>
            <span>
              <button aria-label={`Move ${value} earlier`} disabled={disabled || index === 0} onClick={() => move(index, -1)} type="button">←</button>
              <button aria-label={`Move ${value} later`} disabled={disabled || index === values.length - 1} onClick={() => move(index, 1)} type="button">→</button>
            </span>
          </li>
        ))}
      </ol>
      <button
        className="button button-primary response-submit"
        disabled={disabled}
        onClick={() => onRespond({ mode: "ordered-sequence", values })}
        type="button"
      >
        Check sequence
      </button>
    </div>
  );
}

function PartWholeResponseControl({
  actors,
  disabled,
  definition,
  exercise,
  onRespond,
}: {
  actors: SceneActors;
  disabled: boolean;
  definition: Extract<GeneratedExercise["response"], { mode: "part-whole-build" }>;
  exercise: GeneratedExercise;
  onRespond: (response: LearnerResponse) => void;
}) {
  const whole = definition.whole;
  const initialLeft = definition.requireDifferentFrom?.[0] ?? exercise.payload.groupA ?? 1;
  const [partA, setPartA] = useState(initialLeft);
  const [adjusted, setAdjusted] = useState(false);
  const partB = whole - partA;
  const actorSplit = splitCreatureActors(whole, partA, "part-response");
  return (
    <div className="part-whole-response">
      <div className="whole-label"><span>Whole to build</span><strong>{whole}</strong></div>
      {definition.requireDifferentFrom && (
        <p className="previous-decomposition">
          Example already used: {definition.requireDifferentFrom[0]} and {definition.requireDifferentFrom[1]}
        </p>
      )}
      <div className="part-grid">
        <PartCard actors={actors} actorIds={actorSplit.partA} label="Part A" part="a" quantity={partA} />
        <PartCard actors={actors} actorIds={actorSplit.partB} label="Part B" part="b" quantity={partB} tone="mint" />
      </div>
      <div className="move-controls" aria-label="Adjust the two parts">
        <button disabled={disabled || partA <= definition.minimumPart} onClick={() => { setPartA((value) => value - 1); setAdjusted(true); }} type="button">Move one to part B →</button>
        <button disabled={disabled || partB <= definition.minimumPart} onClick={() => { setPartA((value) => value + 1); setAdjusted(true); }} type="button">← Move one to part A</button>
      </div>
      <button
        className="button button-primary response-submit"
        disabled={partWholeSubmissionIsDisabled(disabled, adjusted)}
        onClick={() => onRespond({ mode: "part-whole-build", partA, partB })}
        type="button"
      >
        Check this build
      </button>
    </div>
  );
}

function PartCard({
  actors,
  actorIds,
  label,
  part,
  quantity,
  tone = "coral",
}: {
  actors?: SceneActors;
  actorIds?: string[];
  label: string;
  part?: "a" | "b";
  quantity: number;
  tone?: "coral" | "mint";
}) {
  return (
    <div className="part-card">
      <span>{label}</span>
      <strong>{quantity}</strong>
      <MathematicalCollection
        actors={actors ?? { useCreatures: false, variant: "meadow", hintStart: false }}
        {...(actorIds ? { actorIds } : {})}
        groupId={part ? `part-${part}` : "part"}
        label={`${label}: ${quantity}`}
        {...(part ? { part } : {})}
        quantity={quantity}
        tone={tone}
      />
    </div>
  );
}

function MathematicalCollection({
  actors,
  actorIds,
  arrangement,
  groupId,
  label,
  moved,
  onTouch,
  part,
  quantity,
  selected,
  tone = "coral",
  touched,
}: {
  actors: SceneActors;
  actorIds?: string[];
  arrangement?: LessonStep["content"]["arrangement"];
  groupId?: string;
  label: string;
  moved?: boolean;
  onTouch?: (index: number) => void;
  part?: "a" | "b";
  quantity: number;
  selected?: Set<number>;
  tone?: "coral" | "mint";
  touched?: Set<number>;
}) {
  return actors.useCreatures ? (
    <CreatureGroup
      {...(actorIds ? { actorIds } : {})}
      {...(arrangement ? { arrangement } : {})}
      count={quantity}
      {...(groupId ? { groupId } : {})}
      hintStart={actors.hintStart}
      label={label}
      {...(moved !== undefined ? { moved } : {})}
      {...(onTouch ? { onTouch } : {})}
      {...(part ? { part } : {})}
      {...(selected ? { selected } : {})}
      {...(touched ? { touched } : {})}
      variant={actors.variant}
    />
  ) : (
    <ObjectGroup
      {...(arrangement ? { arrangement } : {})}
      label={label}
      {...(onTouch ? { onTouch } : {})}
      quantity={quantity}
      {...(selected ? { touched: selected } : {})}
      tone={tone}
      {...(touched ? { touched } : {})}
    />
  );
}

function ContentScene({
  actors,
  step,
  content,
  exercise = null,
}: {
  actors: SceneActors;
  step: LessonStep;
  content: LessonStep["content"];
  exercise?: GeneratedExercise | null;
}) {
  const presentation = exercise ? resolveExercisePresentation(exercise) : null;

  if (presentation?.showStoryOnly) {
    return <p className="story-card">{content.story ?? "Use the situation described in the question."}</p>;
  }
  if (presentation?.showEquationOnly) return <p className="equation-card">{content.equation}</p>;
  if (presentation?.showSequence) return <SequenceScene sequence={content.sequence ?? []} />;
  if (step.representation === "ten-unit") {
    const totalOnes = content.quantity ?? 10;
    const onesInUnit = content.tenUnitState === "ones" ? 0 : Math.min(10, totalOnes);
    return (
      <TenUnit
        onesInUnit={onesInUnit}
        totalOnes={totalOnes}
        useCreatures={actors.useCreatures}
        variant={actors.variant}
      />
    );
  }
  if (presentation?.showPartWholeDiagram) {
    if (step.representation === "number-bond" && content.numberBond) {
      return (
        <NumberBond bond={{
          ...content.numberBond,
          whole: isPresentationFieldHidden(content, "total") ? "?" : content.numberBond.whole,
          partA: isPresentationFieldHidden(content, "groupA") ? "?" : content.numberBond.partA,
          partB: isPresentationFieldHidden(content, "groupB") ? "?" : content.numberBond.partB,
        }} />
      );
    }
    return (
      <div className="part-whole-scene part-whole-static">
        <div className="whole-label"><span>Whole</span><strong>{presentedMathValue(content, "total")}</strong></div>
        <div className="part-grid">
          <div className="part-card"><span>Part</span><strong>{presentedMathValue(content, "groupA")}</strong></div>
          <div className="part-card"><span>Part</span><strong>{presentedMathValue(content, "groupB")}</strong></div>
        </div>
      </div>
    );
  }
  if (presentation && ["objects", "structured-dots"].includes(step.representation) && !presentation.showConcreteObjects) {
    return <p className="no-visual-support">Picture the groups in your mind, then use the question.</p>;
  }
  if (!exercise && content.story) return <p className="story-card">{content.story}</p>;
  if (!exercise && content.sequence) return <SequenceScene sequence={content.sequence} />;
  if (!exercise && content.numberLine) {
    const definition = { mode: "number-line-placement" as const, ...content.numberLine, targetValue: content.targetValue ?? content.numberLine.minimum };
    return <NumberLine definition={definition} disabled onChange={() => undefined} value={definition.targetValue} />;
  }
  if (!exercise && step.representation === "number-bond" && content.numberBond) {
    return <NumberBond bond={content.numberBond} />;
  }
  if (
    content.groupA !== undefined &&
    content.total !== undefined &&
    step.representation === "part-whole"
  ) {
    return (
      <div className="part-whole-scene part-whole-static">
        <div className="whole-label"><span>Whole</span><strong>{presentedMathValue(content, "total")}</strong></div>
        <div className="part-grid">
          <div className="part-card"><span>Known part</span><strong>{presentedMathValue(content, "groupA")}</strong></div>
          <div className="part-card part-card-missing"><span>Other part</span><strong>{presentedMathValue(content, "groupB")}</strong></div>
        </div>
      </div>
    );
  }
  if (
    content.startValue !== undefined &&
    content.changeValue !== undefined &&
    content.relationship === "increase"
  ) {
    const actorGroups = increaseCreatureActors(content.startValue, content.changeValue, "increase-task");
    return (
      <div className="increase-assessment">
        <div>
          <span>Start</span>
          <MathematicalCollection
            actors={actors}
            actorIds={actorGroups.existing}
            groupId="increase-start"
            label={`Starting group: ${content.startValue}`}
            quantity={content.startValue}
          />
        </div>
        <div className="increase-arrival" aria-label={`${content.changeValue} more arrive`}>
          <span aria-hidden="true">-&gt;</span>
          <strong>{content.changeValue} more arrive</strong>
        </div>
        {content.equation && <strong className="increase-equation">{content.equation}</strong>}
      </div>
    );
  }
  if (content.groupA !== undefined && content.groupB !== undefined) {
    const groupBHidden = isPresentationFieldHidden(content, "groupB");
    return (
      <div className={`assessment-groups ${content.relationship === "missing-part" ? "assessment-groups-missing" : ""} ${actors.hintStart ? "assessment-groups-hint" : ""}`}>
        <MathematicalCollection actors={actors} actorIds={creatureActorIds(content.groupA, "comparison-a")} groupId="comparison-a" quantity={content.groupA} label={objectGroupAccessibleLabel(content, "groupA", `First group: ${content.groupA}`)} />
        <span aria-hidden="true">
          {content.relationship === "compare"
            ? "compared with"
            : content.relationship === "missing-part"
              ? groupBHidden ? "and an unknown part make" : "and together make"
              : "+"}
        </span>
        {groupBHidden ? (
          <div aria-label="Unknown part" className="hidden-part-group"><span aria-hidden="true">?</span></div>
        ) : (
          <MathematicalCollection actors={actors} actorIds={creatureActorIds(content.groupB, "comparison-b")} groupId="comparison-b" quantity={content.groupB} label={objectGroupAccessibleLabel(content, "groupB", `Second group: ${content.groupB}`)} tone="mint" />
        )}
        {content.relationship === "missing-part" && content.total !== undefined && (
          <div className="missing-part-whole"><span>Whole</span><strong>{content.total}</strong></div>
        )}
        {content.equation && <strong>{content.equation}</strong>}
      </div>
    );
  }
  if (step.representation === "numerals" && content.quantity !== undefined) {
    if (isPresentationFieldHidden(content, "quantity")) return null;
    return <p className="numeral-card" aria-label={`Numeral ${content.quantity}`}>{content.quantity}</p>;
  }
  if (content.quantity !== undefined) {
    if (content.quantity === 0) {
      return actors.useCreatures
        ? <CreatureGroup actorIds={[]} count={0} label="Empty collection of Mibbles" variant={actors.variant} />
        : <div aria-label="Empty collection of objects" className="empty-collection">Empty collection</div>;
    }
    return (
      <MathematicalCollection
        actors={actors}
        actorIds={creatureActorIds(content.quantity, "quantity")}
        arrangement={content.arrangement}
        label={objectGroupAccessibleLabel(content, "quantity", `${content.quantity} objects`)}
        quantity={content.quantity}
      />
    );
  }
  if (content.equation) return <p className="equation-card">{content.equation}</p>;
  return null;
}

function SequenceScene({ sequence }: { sequence: string[] }) {
  return (
    <ol className="sequence-strip" aria-label={`Counting sequence: ${sequence.join(", ")}`}>
      {sequence.map((word, index) => (
        <li className={word === "?" ? "sequence-missing" : ""} key={`${word}-${index}`}>
          {word}
        </li>
      ))}
    </ol>
  );
}
