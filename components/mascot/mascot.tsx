export type PipExpression =
  | "idle"
  | "walking"
  | "curious"
  | "thinking"
  | "celebrating"
  | "confused"
  | "pointing"
  | "sleeping";

export function Mascot({
  size = "medium",
  expression = "idle",
  explorer = false,
}: {
  size?: "small" | "medium" | "large";
  expression?: PipExpression;
  explorer?: boolean;
}) {
  return (
    <div
      className={`mascot mascot-${size} mascot-${expression} ${explorer ? "mascot-explorer" : ""}`}
      role="img"
      aria-label={`Pip, the Mathworld guide, ${expression}`}
    >
      <span className="mascot-compass" aria-hidden="true" />
      <span className="mascot-eye mascot-eye-left" />
      <span className="mascot-eye mascot-eye-right" />
      <span className="mascot-smile" />
      <span className="mascot-foot mascot-foot-left" />
      <span className="mascot-foot mascot-foot-right" />
      <span className="mascot-arm" />
      <span className="mascot-spark" aria-hidden="true">✦</span>
    </div>
  );
}
