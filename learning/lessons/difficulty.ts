import type { DifficultyProfile } from "@/learning/domain/types";

export function guidedConcrete(min: number, max: number): DifficultyProfile {
  return {
    quantityRange: { min, max },
    visualSupport: "full",
    reasoningSteps: 1,
    transferDistance: "same-context",
    symbolicLoad: "label",
  };
}

export function independentVisual(min: number, max: number): DifficultyProfile {
  return {
    quantityRange: { min, max },
    visualSupport: "partial",
    reasoningSteps: 1,
    transferDistance: "new-representation",
    symbolicLoad: "label",
  };
}

export function transferContext(min: number, max: number): DifficultyProfile {
  return {
    quantityRange: { min, max },
    visualSupport: "partial",
    reasoningSteps: 2,
    transferDistance: "new-context",
    symbolicLoad: "expression",
  };
}
