export function uniqueTouchedObjectIds(touchHistory: readonly string[]): string[] {
  return [...new Set(touchHistory)];
}

export function markedObjectIndexes(
  targetIds: readonly string[],
  touchHistory: readonly string[],
): Set<number> {
  return new Set(
    uniqueTouchedObjectIds(touchHistory)
      .map((id) => targetIds.indexOf(id))
      .filter((index) => index >= 0),
  );
}
