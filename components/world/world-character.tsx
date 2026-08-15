export function WorldCharacter({ character }: { character: "orli" | "kivi" }) {
  const label = character === "orli"
    ? "Orli, the quiet keeper of signs"
    : "Kivi, the Splitstone pathfinder";
  return (
    <span className={`world-character world-character-${character}`} role="img" aria-label={label}>
      <span className="world-character-body" />
      <span className="world-character-eye world-character-eye-left" />
      <span className="world-character-eye world-character-eye-right" />
      <span className="world-character-detail" />
    </span>
  );
}
