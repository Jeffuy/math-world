"use client";

import { useState } from "react";
import { Mascot } from "@/components/mascot/mascot";
import { ObjectGroup } from "@/components/learning/object-group";
import type { GeneratedExercise, LessonStep } from "@/learning/domain/types";
import { resolveExercisePresentation } from "@/learning/exercises/presentation";

interface LessonInteractionProps {
  step: LessonStep;
  exercise: GeneratedExercise | null;
  disabled: boolean;
  onAnswer: (answer: string) => void;
  onInteracted: () => void;
}

export function LessonInteraction({
  step,
  exercise,
  disabled,
  onAnswer,
  onInteracted,
}: LessonInteractionProps) {
  const content = exercise?.payload ?? step.content;

  return (
    <div className="learning-interaction">
      {step.interaction === "notice" && (
        <RevealScene step={step} onInteracted={onInteracted} />
      )}
      {step.interaction === "reflection" && (
        <RevealScene step={step} onInteracted={onInteracted} reflection />
      )}
      {step.interaction === "touch-count" && (
        <TouchCountScene step={step} onInteracted={onInteracted} />
      )}
      {step.interaction === "rearrange" && (
        <RearrangeScene step={step} onInteracted={onInteracted} />
      )}
      {step.interaction === "part-whole-builder" && (
        <PartWholeBuilder step={step} onInteracted={onInteracted} />
      )}
      {step.interaction === "combine-groups" && (
        <CombineGroups step={step} onInteracted={onInteracted} />
      )}
      {step.interaction === "select-answer" && (
        <AssessmentScene step={step} exercise={exercise} />
      )}
      {step.interaction === "teach-mascot" && (
        <TeachMascotScene step={step} />
      )}

      {step.assessment && (
        <div className="answer-grid" aria-label="Choose an answer">
          {content.choices?.map((choice) => (
            <button
              className="answer-button"
              disabled={disabled}
              key={choice.value}
              onClick={() => onAnswer(choice.value)}
              type="button"
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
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
  onInteracted,
}: {
  step: LessonStep;
  onInteracted: () => void;
}) {
  const [moved, setMoved] = useState(false);
  const quantity = step.content.quantity ?? 0;
  return (
    <div className="rearrange-scene">
      <ObjectGroup
        arrangement={
          moved ? step.content.alternateArrangement : step.content.arrangement
        }
        label={`${quantity} sparks in ${moved ? "the second" : "the first"} arrangement`}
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
        <div className="part-card">
          <span>Part</span><strong>{left}</strong>
          <ObjectGroup quantity={left} label={`Left part: ${left}`} />
        </div>
        <div className="part-card">
          <span>Part</span><strong>{right}</strong>
          <ObjectGroup quantity={right} label={`Right part: ${right}`} tone="mint" />
        </div>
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

function AssessmentScene({
  step,
  exercise,
}: {
  step: LessonStep;
  exercise: GeneratedExercise | null;
}) {
  const content = exercise?.payload ?? step.content;
  return <ContentScene step={step} content={content} exercise={exercise} assessed />;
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

function ContentScene({
  step,
  content,
  exercise = null,
  assessed = false,
}: {
  step: LessonStep;
  content: LessonStep["content"];
  exercise?: GeneratedExercise | null;
  assessed?: boolean;
}) {
  const presentation = exercise
    ? resolveExercisePresentation(exercise)
    : null;

  if (presentation?.showStoryOnly) {
    return <p className="story-card">{content.story ?? "Use the situation described in the question."}</p>;
  }

  if (presentation?.showEquationOnly) {
    return <p className="equation-card">{content.equation}</p>;
  }

  if (presentation?.showSequence) {
    return <SequenceScene sequence={content.sequence ?? []} />;
  }

  if (presentation?.showPartWholeDiagram) {
    const findMissingPart = step.assessment?.generatorId === "part-whole-missing-part-v1";
    return (
      <div className="part-whole-scene part-whole-static">
        <div className="whole-label">
          <span>Whole</span>
          <strong>{findMissingPart ? content.total : "?"}</strong>
        </div>
        <div className="part-grid">
          <div className="part-card"><span>Part</span><strong>{content.groupA}</strong></div>
          <div className="part-card"><span>Part</span><strong>{content.groupB}</strong></div>
        </div>
      </div>
    );
  }

  if (presentation && !presentation.showConcreteObjects) {
    return <p className="no-visual-support">Use the information in the question. The complete object model is intentionally hidden.</p>;
  }

  if (!exercise && content.story) {
    return <p className="story-card">{content.story}</p>;
  }

  if (!exercise && content.sequence) {
    return <SequenceScene sequence={content.sequence} />;
  }

  if (
    content.groupA !== undefined &&
    content.total !== undefined &&
    (!exercise && step.representation === "part-whole" ||
      step.assessment?.generatorId === "part-whole-missing-part-v1")
  ) {
    const hideSecondPart = assessed && step.assessment?.generatorId === "part-whole-missing-part-v1";
    return (
      <div className="part-whole-scene part-whole-static">
        <div className="whole-label"><span>Whole</span><strong>{content.total}</strong></div>
        <div className="part-grid">
          <div className="part-card"><span>Known part</span><strong>{content.groupA}</strong></div>
          <div className="part-card part-card-missing"><span>Other part</span><strong>{hideSecondPart ? "?" : content.groupB}</strong></div>
        </div>
      </div>
    );
  }

  if (content.groupA !== undefined && content.groupB !== undefined) {
    return (
      <div className="assessment-groups">
        <ObjectGroup quantity={content.groupA} label={`First group: ${content.groupA}`} />
        <span aria-hidden="true">+</span>
        <ObjectGroup quantity={content.groupB} label={`Second group: ${content.groupB}`} tone="mint" />
        {content.equation && <strong>{content.equation}</strong>}
      </div>
    );
  }

  if (content.quantity !== undefined) {
    return (
      <ObjectGroup
        arrangement={content.arrangement}
        label={`${content.quantity} sparks`}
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
