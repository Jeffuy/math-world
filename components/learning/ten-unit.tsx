import { ObjectGroup } from "@/components/learning/object-group";
import { CreatureGroup } from "@/components/world/math-creature";
import { regroupTenActors } from "@/learning/environments/mathematical-actors";
import type { CreatureVariant } from "@/learning/environments/types";

export function TenUnit({
  totalOnes,
  onesInUnit,
  useCreatures,
  variant = "meadow",
}: {
  totalOnes: number;
  onesInUnit: number;
  useCreatures: boolean;
  variant?: CreatureVariant;
}) {
  const groups = regroupTenActors(totalOnes, onesInUnit, "ten-unit");
  const complete = groups.unit.length === 10;
  return (
    <div
      aria-label={`${groups.unit.length} ones grouped into a ten unit and ${groups.loose.length} loose ones`}
      className={`ten-unit-representation ${complete ? "ten-unit-complete" : ""}`}
      data-loose-ones={groups.loose.length}
      data-ten-unit-ones={groups.unit.length}
      role="group"
    >
      <section className="ten-unit-loose">
        <span>Loose ones</span>
        {useCreatures ? (
          <CreatureGroup
            actorIds={groups.loose}
            count={groups.loose.length}
            groupId="ten-loose"
            label={`${groups.loose.length} loose Mibbles`}
            variant={variant}
          />
        ) : (
          <ObjectGroup
            arrangement="line"
            label={`${groups.loose.length} loose ones`}
            quantity={groups.loose.length}
          />
        )}
      </section>
      <section className="ten-unit-band">
        <span>{complete ? "1 ten" : `Building a ten: ${groups.unit.length} of 10`}</span>
        {useCreatures ? (
          <CreatureGroup
            actorIds={groups.unit}
            count={groups.unit.length}
            groupId="ten-bundle"
            label={`${groups.unit.length} Mibbles inside the ten unit`}
            moved
            variant={variant}
          />
        ) : (
          <ObjectGroup
            arrangement="line"
            label={`${groups.unit.length} ones inside the ten unit`}
            quantity={groups.unit.length}
            tone="mint"
          />
        )}
      </section>
    </div>
  );
}
