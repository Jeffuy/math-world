import { AssetImage } from "@/components/world/asset-image";
import {
  supportingCharacterAssetFor,
  type SupportingCharacterPose,
} from "@/components/world/illustrated-assets";
import type { SupportingCharacter } from "@/learning/environments/types";

export function WorldCharacter({
  character,
  pose = "idle",
}: {
  character: SupportingCharacter;
  pose?: SupportingCharacterPose;
}) {
  const label = character === "orli"
    ? "Orli, the quiet keeper of signs"
    : "Kivi, the Splitstone pathfinder";
  const asset = supportingCharacterAssetFor(character, pose);
  return (
    <span className={`world-character world-character-${character} character-pose-${pose}`} data-character-asset={asset} role="img" aria-label={label}>
      <AssetImage alt="" aria-hidden="true" className="world-character-image" fill sizes="96px" src={asset} />
    </span>
  );
}
