"use client";

import { useEffect, useState } from "react";
import { ObjectGroup } from "@/components/learning/object-group";
import { NumberBond } from "@/components/learning/number-bond";
import { NumberLine } from "@/components/learning/number-line";
import { Mascot } from "@/components/mascot/mascot";
import { MathExpression } from "@/components/math/math-expression";
import type {
  GeneratedExercise,
  LearnerResponse,
  LessonStep,
} from "@/learning/domain/types";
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
}

export function LessonInteraction({
  step,
  exercise,
  disabled,
  onRespond,
  onInteracted,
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
  return (
    <div className="learning-interaction">
      {step.interaction === "explanation" && <ExplanationScene step={step} />}
      {step.interaction === "worked-example" && <WorkedExampleScene step={step} />}
      {step.interaction === "notice" && (
        <RevealScene step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "reflection" && (
        <RevealScene step={step} onInteracted={markInteracted} reflection />
      )}
      {step.interaction === "numeral-gallery" && (
        <NumeralGallery step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "remove-to-zero" && (
        <RemoveToZeroScene step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "touch-count" && !exercise && (
        <TouchCountScene step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "rearrange" && (
        <RearrangeScene step={step} exercise={exercise} onInteracted={markInteracted} />
      )}
      {step.interaction === "part-whole-builder" && !exercise && (
        <PartWholeBuilder step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "number-line-explore" && !exercise && (
        <NumberLineExplore step={step} onInteracted={markInteracted} />
      )}
      {step.interaction === "combine-groups" && (
        <CombineGroups step={step} onInteracted={markInteracted} />
      )}
      {(step.interaction === "question" || step.interaction === "select-answer") && (
        <AssessmentScene step={step} exercise={exercise} />
      )}
      {step.interaction === "teach-mascot" && <TeachMascotScene step={step} />}

      {exercise && (
        <ResponseControl
          disabled={responseDisabled}
          exercise={exercise}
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

function RemoveToZeroScene({ step, onInteracted }: { step: LessonStep; onInteracted: () => void }) {
  const [quantity, setQuantity] = useState(step.content.quantity ?? 3);
  return (
    <div className="reveal-scene">
      {quantity === 0
        ? <div aria-label="Empty collection of objects" className="empty-collection">Empty collection</div>
        : <ObjectGroup quantity={quantity} label="Objects that can be removed" />}
      <button className="discovery-button" disabled={quantity === 0} onClick={() => {
        const next = Math.max(0, quantity - 1);
        setQuantity(next);
        if (next === 0) onInteracted();
      }} type="button">Remove one object</button>
      {quantity === 0 && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function ExplanationScene({ step }: { step: LessonStep }) {
  const explanation = step.content.explanation;
  return (
    <div className="teaching-explanation">
      <ContentScene step={step} content={step.content} />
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

function WorkedExampleScene({ step }: { step: LessonStep }) {
  const example = step.content.workedExample;
  if (!example) return null;
  return (
    <div className="worked-example">
      <ContentScene step={step} content={step.content} />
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
  onInteracted,
  reflection = false,
}: {
  step: LessonStep;
  onInteracted: () => void;
  reflection?: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const content = step.content;
  return (
    <div className="reveal-scene">
      {!reflection && <ContentScene step={step} content={content} />}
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
  step,
  onInteracted,
}: {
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
      <ObjectGroup
        arrangement={step.content.arrangement}
        label={`${quantity} touchable sparks`}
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
  step,
  exercise,
  onInteracted,
}: {
  step: LessonStep;
  exercise: GeneratedExercise | null;
  onInteracted: () => void;
}) {
  const [moved, setMoved] = useState(false);
  const content = exercise?.payload ?? step.content;
  const quantity = content.quantity ?? 0;
  return (
    <div className="rearrange-scene">
      <ObjectGroup
        arrangement={moved ? content.alternateArrangement : content.arrangement}
        label={objectGroupAccessibleLabel(
          content,
          "quantity",
          `${quantity} sparks in ${moved ? "the second" : "the first"} arrangement`,
        )}
        quantity={quantity}
      />
      <button
        className="discovery-button"
        onClick={() => {
          setMoved((current) => !current);
          onInteracted();
        }}
        type="button"
      >
        {moved ? "Return to the first arrangement" : "Spread out the same sparks"}
      </button>
    </div>
  );
}

function PartWholeBuilder({
  step,
  onInteracted,
}: {
  step: LessonStep;
  onInteracted: () => void;
}) {
  const total = step.content.total ?? 0;
  const [left, setLeft] = useState(step.content.groupA ?? total);
  const right = total - left;
  const [moved, setMoved] = useState(false);

  function move(nextLeft: number): void {
    setLeft(nextLeft);
    setMoved(true);
    onInteracted();
  }

  return (
    <div className="part-whole-scene">
      <div className="whole-label"><span>Whole</span><strong>{total}</strong></div>
      <div className="part-grid">
        <PartCard label="Part A" quantity={left} />
        <PartCard label="Part B" quantity={right} tone="mint" />
      </div>
      <div className="move-controls" aria-label="Move sparks between parts">
        <button disabled={left <= 1} onClick={() => move(left - 1)} type="button">Move one right →</button>
        <button disabled={right <= 1} onClick={() => move(left + 1)} type="button">← Move one left</button>
      </div>
      {moved && <p className="idea-reveal">{step.content.reveal}</p>}
    </div>
  );
}

function CombineGroups({
  step,
  onInteracted,
}: {
  step: LessonStep;
  onInteracted: () => void;
}) {
  const [combined, setCombined] = useState(false);
  const left = step.content.groupA ?? 0;
  const right = step.content.groupB ?? 0;
  return (
    <div className={`combine-scene ${combined ? "combine-scene-done" : ""}`}>
      <div className="combine-groups" aria-label={`${left} sparks and ${right} sparks`}>
        <ObjectGroup quantity={left} label={`First group: ${left}`} />
        <span className="combine-symbol" aria-hidden="true">+</span>
        <ObjectGroup quantity={right} label={`Second group: ${right}`} tone="mint" />
      </div>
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
  step,
  exercise,
}: {
  step: LessonStep;
  exercise: GeneratedExercise | null;
}) {
  const content = exercise?.payload ?? step.content;
  if (step.interaction === "brief-visual") return null;
  if (
    exercise?.response.mode === "touch-sequence" ||
    exercise?.response.mode === "ordered-sequence" ||
    exercise?.response.mode === "part-whole-build"
  ) {
    return content.story ? <p className="story-card">{content.story}</p> : null;
  }
  return <ContentScene step={step} content={content} exercise={exercise} />;
}

function TeachMascotScene({ step }: { step: LessonStep }) {
  return (
    <div className="teach-mascot-scene">
      <Mascot size="large" />
      <div>
        <span>Pip’s thinking</span>
        <p>{step.prompt}</p>
      </div>
    </div>
  );
}

function ResponseControl({
  disabled,
  exercise,
  onRespond,
}: {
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
  const [value, setValue] = useState<number | null>(null);
  return (
    <div className="number-line-response">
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
  disabled,
  definition,
  exercise,
  onRespond,
}: {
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
      <ObjectGroup
        arrangement={exercise.payload.arrangement}
        label={`${definition.targetIds.length} objects to count`}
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
  disabled,
  definition,
  exercise,
  onRespond,
}: {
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
  return (
    <div className="part-whole-response">
      <div className="whole-label"><span>Whole to build</span><strong>{whole}</strong></div>
      {definition.requireDifferentFrom && (
        <p className="previous-decomposition">
          Example already used: {definition.requireDifferentFrom[0]} and {definition.requireDifferentFrom[1]}
        </p>
      )}
      <div className="part-grid">
        <PartCard label="Part A" quantity={partA} />
        <PartCard label="Part B" quantity={partB} tone="mint" />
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
  label,
  quantity,
  tone = "coral",
}: {
  label: string;
  quantity: number;
  tone?: "coral" | "mint";
}) {
  return (
    <div className="part-card">
      <span>{label}</span>
      <strong>{quantity}</strong>
      <ObjectGroup quantity={quantity} label={`${label}: ${quantity}`} tone={tone} />
    </div>
  );
}

function ContentScene({
  step,
  content,
  exercise = null,
}: {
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
  if (content.groupA !== undefined && content.groupB !== undefined) {
    return (
      <div className="assessment-groups">
        <ObjectGroup quantity={content.groupA} label={objectGroupAccessibleLabel(content, "groupA", `First group: ${content.groupA}`)} />
        <span aria-hidden="true">{content.relationship === "compare" ? "compared with" : "+"}</span>
        <ObjectGroup quantity={content.groupB} label={objectGroupAccessibleLabel(content, "groupB", `Second group: ${content.groupB}`)} tone="mint" />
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
      return <div aria-label="Empty collection of objects" className="empty-collection">Empty collection</div>;
    }
    return (
      <ObjectGroup
        arrangement={content.arrangement}
        label={objectGroupAccessibleLabel(content, "quantity", `${content.quantity} sparks`)}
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
