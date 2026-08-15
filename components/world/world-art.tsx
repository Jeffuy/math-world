import Image from "next/image";
import {
  mibbleAssetFor,
  pipAssetFor,
  pipWalkingAssetFor,
  supportingCharacterAssetFor,
} from "@/components/world/illustrated-assets";

const actorArt = {
  archivist: supportingCharacterAssetFor("orli", "idle"),
  splitter: supportingCharacterAssetFor("kivi", "idle"),
  "mibble-meadow": mibbleAssetFor("meadow", "calm"),
  "mibble-village": mibbleAssetFor("courier", "calm"),
  "mibble-cave": mibbleAssetFor("cave", "calm"),
} as const;

const pipArt = {
  idle: pipAssetFor("idle"),
  happy: pipAssetFor("celebrating"),
  walkOne: pipWalkingAssetFor(1),
  walkTwo: pipWalkingAssetFor(2),
} as const;

export function WorldAmbientActor({ actor }: { actor: keyof typeof actorArt }) {
  return (
    <Image
      alt=""
      aria-hidden="true"
      draggable={false}
      height={96}
      sizes="96px"
      src={actorArt[actor]}
      width={96}
    />
  );
}

export function WorldPipArt({ pose }: { pose: "idle" | "walking" | "happy" }) {
  if (pose === "walking") {
    return (
      <span className="world-pip-walk-frames" aria-hidden="true">
        <Image alt="" className="world-pip-frame world-pip-frame-one" draggable={false} height={96} sizes="96px" src={pipArt.walkOne} width={96} />
        <Image alt="" className="world-pip-frame world-pip-frame-two" draggable={false} height={96} sizes="96px" src={pipArt.walkTwo} width={96} />
      </span>
    );
  }
  return (
    <Image
      alt=""
      aria-hidden="true"
      className="world-pip-frame"
      draggable={false}
      height={96}
      sizes="96px"
      src={pose === "happy" ? pipArt.happy : pipArt.idle}
      width={96}
    />
  );
}
