"use client";

import type { KeyboardEvent } from "react";
import type { NumberLinePlacementResponseDefinition } from "@/learning/domain/types";
import { adjustNumberLineValue, numberLineValues } from "@/learning/exercises/number-line";

export function NumberLine({
  definition,
  disabled,
  onChange,
  value,
}: {
  definition: NumberLinePlacementResponseDefinition;
  disabled: boolean;
  onChange: (value: number) => void;
  value: number | null;
}) {
  const values = numberLineValues(definition);
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const direction = ["ArrowLeft", "ArrowDown"].includes(event.key)
      ? -1
      : ["ArrowRight", "ArrowUp"].includes(event.key)
        ? 1
        : null;
    if (direction !== null) {
      event.preventDefault();
      onChange(adjustNumberLineValue(value, direction, definition));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      onChange(event.key === "Home" ? definition.minimum : definition.maximum);
    }
  }

  return (
    <div className="number-line-control">
      <div className="number-line-value" aria-live="polite"><span>Selected position</span><strong>{value ?? "None"}</strong></div>
      <div className="number-line-track-wrap">
        <input
          aria-label={`Position on number line from ${definition.minimum} to ${definition.maximum}`}
          aria-valuetext={value === null ? "No position selected" : String(value)}
          className={value === null ? "number-line-unselected" : undefined}
          disabled={disabled}
          max={definition.maximum}
          min={definition.minimum}
          onChange={(event) => onChange(Number(event.target.value))}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => {
            if (value === null) onChange(Number(event.currentTarget.value));
          }}
          step={definition.step}
          type="range"
          value={value ?? definition.minimum}
        />
        <ol aria-hidden="true" className="number-line-ticks">
          {values.map((tick) => <li key={tick}><i /><span>{tick}</span></li>)}
        </ol>
      </div>
      <div className="number-line-buttons" aria-label="Adjust position">
        <button
          disabled={disabled || value === definition.minimum}
          onClick={() => onChange(adjustNumberLineValue(value, -1, definition))}
          type="button"
        >Move left</button>
        <button
          disabled={disabled || value === definition.maximum}
          onClick={() => onChange(adjustNumberLineValue(value, 1, definition))}
          type="button"
        >Move right</button>
      </div>
    </div>
  );
}
