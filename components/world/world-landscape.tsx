import Image from "next/image";
import type { WorldDefinition } from "@/learning/worlds/types";

const WORLD_ART_ROOT = "/assets/mathworld-world1-assets";

export function WorldLandscape({ definition }: { definition: WorldDefinition }) {
  return (
    <Image
      alt=""
      aria-hidden="true"
      className="world-landscape"
      draggable={false}
      height={definition.bounds.height}
      priority
      sizes="1672px"
      src={`${WORLD_ART_ROOT}/world/counting-wilds-background.webp`}
      width={definition.bounds.width}
    />
  );
}
