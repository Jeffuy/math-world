import type { LessonStepContent } from "@/learning/domain/types";
import type { CreatureVariant as MibbleVariant } from "@/learning/environments/types";
import { creatureActorIds } from "@/learning/environments/mathematical-actors";
import {
  mibbleAssetFor,
  type CreatureVisualState,
  type MibbleExpression,
} from "@/components/world/illustrated-assets";
import { AssetImage } from "@/components/world/asset-image";

export type { CreatureVariant as MibbleVariant } from "@/learning/environments/types";
export type { MibbleExpression } from "@/components/world/illustrated-assets";

export function MathCreature({
  species = "mibble",
  variant = "meadow",
  expression = "calm",
  size = "medium",
  decorative = false,
  mathematical = false,
  label,
  visualState = "default",
}: {
  species?: "mibble";
  variant?: MibbleVariant;
  expression?: MibbleExpression;
  size?: "small" | "medium" | "large";
  decorative?: boolean;
  mathematical?: boolean;
  label?: string;
  visualState?: CreatureVisualState;
}) {
  const asset = mibbleAssetFor(variant, expression, visualState);
  return (
    <span
      aria-hidden={decorative || mathematical ? "true" : undefined}
      aria-label={!decorative && !mathematical ? label ?? `${variant} Mibble` : undefined}
      className={`math-creature math-creature-${species} mibble-${variant} mibble-${expression} creature-${size}`}
      data-creature-asset={asset}
      data-creature-purpose={mathematical ? "mathematical" : "decorative"}
      data-math-creature={mathematical ? "true" : undefined}
      role={!decorative && !mathematical ? "img" : undefined}
    >
      <AssetImage alt="" aria-hidden="true" className="math-creature-image" fill sizes="64px" src={asset} />
    </span>
  );
}

export function CreatureGroup({
  count,
  variant = "meadow",
  label = "Group of Mibbles",
  animated = false,
  arrangement = "scattered",
  actorIds,
  touched,
  selected,
  moved = false,
  onTouch,
  groupId = "group",
  part,
  hintStart = false,
}: {
  count: number;
  variant?: MibbleVariant;
  label?: string;
  animated?: boolean;
  arrangement?: LessonStepContent["arrangement"];
  actorIds?: string[];
  touched?: Set<number>;
  selected?: Set<number>;
  moved?: boolean | Set<string>;
  onTouch?: (index: number) => void;
  groupId?: string;
  part?: "a" | "b";
  hintStart?: boolean;
}) {
  const safeCount = Math.max(0, Math.min(20, Math.floor(count)));
  const ids = actorIds?.slice(0, safeCount) ?? creatureActorIds(safeCount, groupId);
  return (
    <div
      aria-label={label}
      className={`creature-group creature-group-${arrangement} creature-group-${groupId} ${part ? `creature-part-${part}` : ""} ${animated ? "creature-group-animated" : ""}`}
      role={onTouch ? "group" : "img"}
    >
      {safeCount === 0 && <span aria-hidden="true" className="creature-group-empty">No Mibbles here</span>}
      {ids.map((actorId, index) => {
        const isTouched = touched?.has(index) ?? false;
        const isSelected = selected?.has(index) ?? false;
        const isMoved = typeof moved === "boolean" ? moved : moved.has(actorId);
        const creature = (
          <span
            className={`creature-actor ${isTouched ? "creature-actor-touched" : ""} ${isSelected ? "creature-actor-selected" : ""} ${isMoved ? "creature-actor-moved" : ""} ${hintStart && index === 0 ? "creature-actor-hint" : ""}`}
            data-actor-id={actorId}
          >
            <MathCreature
              expression={isTouched ? "happy" : index % 3 === 0 ? "curious" : "calm"}
              mathematical
              size="small"
              variant={variant}
              visualState={isTouched ? "touched" : "default"}
            />
          </span>
        );
        return onTouch ? (
          <button
            aria-label={`Countable Mibble${isTouched ? ", counted" : ""}`}
            aria-pressed={isTouched}
            className="creature-touch-target"
            key={actorId}
            onClick={() => onTouch(index)}
            type="button"
          >{creature}</button>
        ) : <span aria-hidden="true" key={actorId}>{creature}</span>;
      })}
    </div>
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
