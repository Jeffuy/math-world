export function creatureActorIds(count: number, prefix = "mibble", start = 0): string[] {
  const safeCount = Math.max(0, Math.min(20, Math.floor(count)));
  return Array.from({ length: safeCount }, (_, index) => `${prefix}-${start + index}`);
}

export function splitCreatureActors(total: number, partA: number, prefix = "mibble") {
  const all = creatureActorIds(total, prefix);
  const safePartA = Math.max(0, Math.min(all.length, Math.floor(partA)));
  return { all, partA: all.slice(0, safePartA), partB: all.slice(safePartA) };
}

export function combineCreatureActors(groupA: number, groupB: number, prefix = "mibble") {
  const first = creatureActorIds(groupA, prefix);
  const second = creatureActorIds(groupB, prefix, first.length);
  return { first, second, combined: [...first, ...second] };
}

