import type { NumberLinePlacementResponseDefinition } from "@/learning/domain/types";

export function numberLineValues(
  definition: Pick<NumberLinePlacementResponseDefinition, "minimum" | "maximum" | "step">,
): number[] {
  const count = Math.floor((definition.maximum - definition.minimum) / definition.step);
  return Array.from({ length: count + 1 }, (_, index) => definition.minimum + index * definition.step);
}

export function adjustNumberLineValue(
  value: number | null,
  direction: -1 | 1,
  definition: Pick<NumberLinePlacementResponseDefinition, "minimum" | "maximum" | "step">,
): number {
  if (value === null) return definition.minimum;
  return Math.min(definition.maximum, Math.max(definition.minimum, value + direction * definition.step));
}

export function isDiscreteNumberLineValue(
  value: number,
  definition: Pick<NumberLinePlacementResponseDefinition, "minimum" | "maximum" | "step">,
): boolean {
  if (!Number.isFinite(value) || value < definition.minimum || value > definition.maximum) return false;
  const stepIndex = (value - definition.minimum) / definition.step;
  return Number.isInteger(stepIndex);
}
