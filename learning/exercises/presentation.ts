import type {
  GeneratedExercise,
  RepresentationKind,
} from "@/learning/domain/types";

export interface ExercisePresentation {
  primaryRepresentation: RepresentationKind;
  showConcreteObjects: boolean;
  showPartWholeDiagram: boolean;
  showStoryOnly: boolean;
  showEquationOnly: boolean;
  showSequence: boolean;
}

export function resolveExercisePresentation(
  exercise: GeneratedExercise,
): ExercisePresentation {
  const representation = exercise.representation;
  const hasVisualSupport = exercise.difficulty.visualSupport !== "none";

  return {
    primaryRepresentation: representation,
    showConcreteObjects:
      hasVisualSupport &&
      (representation === "objects" || representation === "structured-dots"),
    showPartWholeDiagram:
      hasVisualSupport && representation === "part-whole",
    showStoryOnly: representation === "story",
    showEquationOnly: representation === "equation",
    showSequence:
      (representation === "number-words" || representation === "numerals") &&
      Boolean(exercise.payload.sequence?.length),
  };
}
