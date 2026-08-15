import Image from "next/image";

const WORLD_ART_ROOT = "/assets/mathworld-world1-assets";

const actorArt = {
  archivist: `${WORLD_ART_ROOT}/characters/support/archivist_idle.png`,
  splitter: `${WORLD_ART_ROOT}/characters/support/splitter_idle.png`,
  "mibble-meadow": `${WORLD_ART_ROOT}/creatures/mibbles/mibble_meadow_idle.png`,
  "mibble-village": `${WORLD_ART_ROOT}/creatures/mibbles/mibble_village_sign.png`,
  "mibble-cave": `${WORLD_ART_ROOT}/creatures/mibbles/mibble_cave.png`,
} as const;

const pipArt = {
  idle: `${WORLD_ART_ROOT}/characters/pip/pip_idle.png`,
  happy: `${WORLD_ART_ROOT}/characters/pip/pip_happy.png`,
  walkOne: `${WORLD_ART_ROOT}/characters/pip/pip_walk_1.png`,
  walkTwo: `${WORLD_ART_ROOT}/characters/pip/pip_walk_2.png`,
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
