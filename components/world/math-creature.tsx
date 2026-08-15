export type MibbleVariant = "meadow" | "leaf" | "courier" | "cave" | "moon";
export type MibbleExpression = "calm" | "happy" | "curious" | "sleepy";

export function MathCreature({
  species = "mibble",
  variant = "meadow",
  expression = "calm",
  size = "medium",
  decorative = false,
  mathematical = false,
  label,
}: {
  species?: "mibble";
  variant?: MibbleVariant;
  expression?: MibbleExpression;
  size?: "small" | "medium" | "large";
  decorative?: boolean;
  mathematical?: boolean;
  label?: string;
}) {
  return (
    <span
      aria-hidden={decorative || mathematical ? "true" : undefined}
      aria-label={!decorative && !mathematical ? label ?? `${variant} Mibble` : undefined}
      className={`math-creature math-creature-${species} mibble-${variant} mibble-${expression} creature-${size}`}
      data-creature-purpose={mathematical ? "mathematical" : "decorative"}
      data-math-creature={mathematical ? "true" : undefined}
      role={!decorative && !mathematical ? "img" : undefined}
    >
      <span className="mibble-body">
        <span className="mibble-mark" />
        <span className="mibble-eye mibble-eye-left" />
        <span className="mibble-eye mibble-eye-right" />
        <span className="mibble-mouth" />
      </span>
      <span className="mibble-foot mibble-foot-left" />
      <span className="mibble-foot mibble-foot-right" />
    </span>
  );
}

export function CreatureGroup({
  count,
  variant = "meadow",
  label,
  animated = false,
}: {
  count: number;
  variant?: MibbleVariant;
  label?: string;
  animated?: boolean;
}) {
  const safeCount = Math.max(0, Math.min(20, Math.floor(count)));
  return (
    <span
      aria-label={label ?? `${safeCount} Mibbles`}
      className={`creature-group ${animated ? "creature-group-animated" : ""}`}
      role="img"
    >
      {Array.from({ length: safeCount }, (_, index) => (
        <MathCreature
          expression={index % 3 === 0 ? "curious" : "calm"}
          key={index}
          mathematical
          size="small"
          variant={variant}
        />
      ))}
    </span>
  );
}

export function CreatureMathDemo() {
  return (
    <div aria-label="Creature mathematics component demonstration">
      <div>
        <CreatureGroup count={3} label="Three Mibbles" />
        <span aria-hidden="true">+</span>
        <CreatureGroup count={2} label="Two Mibbles" variant="leaf" />
        <span aria-hidden="true">→</span>
        <CreatureGroup count={5} label="Five Mibbles combined" />
      </div>
      <div>
        <CreatureGroup count={7} label="A whole of seven Mibbles" variant="cave" />
        <span aria-hidden="true">→</span>
        <CreatureGroup count={4} label="A part of four Mibbles" variant="cave" />
        <CreatureGroup count={3} label="A part of three Mibbles" variant="moon" />
      </div>
    </div>
  );
}
