import type { LessonStepContent } from "@/learning/domain/types";

interface ObjectGroupProps {
  quantity: number;
  arrangement?: LessonStepContent["arrangement"];
  label: string;
  touched?: Set<number>;
  onTouch?: (index: number) => void;
  tone?: "coral" | "mint";
}

export function ObjectGroup({
  quantity,
  arrangement = "scattered",
  label,
  touched,
  onTouch,
  tone = "coral",
}: ObjectGroupProps) {
  return (
    <div
      className={`object-group object-group-${arrangement} object-group-${tone}`}
      aria-label={label}
    >
      {Array.from({ length: quantity }, (_, index) => {
        const isTouched = touched?.has(index) ?? false;
        return onTouch ? (
          <button
            aria-label={`Spark ${index + 1}${isTouched ? ", counted" : ""}`}
            aria-pressed={isTouched}
            className={`math-object ${isTouched ? "math-object-touched" : ""}`}
            key={index}
            onClick={() => onTouch(index)}
            type="button"
          >
            <span aria-hidden="true">✦</span>
          </button>
        ) : (
          <span className="math-object" key={index} aria-hidden="true">
            ✦
          </span>
        );
      })}
    </div>
  );
}
