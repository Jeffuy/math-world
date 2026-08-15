import type {
  GeneratedExercise,
  LessonStepContent,
  PresentationField,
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

export function isPresentationFieldHidden(
  content: LessonStepContent,
  field: PresentationField,
): boolean {
  return content.hiddenFields?.includes(field) ?? false;
}

export function presentedMathValue(
  content: LessonStepContent,
  field: PresentationField,
): number | "?" | undefined {
  return isPresentationFieldHidden(content, field) ? "?" : content[field];
}

export function objectGroupAccessibleLabel(
  content: LessonStepContent,
  field: Extract<PresentationField, "quantity" | "groupA" | "groupB">,
  givenLabel: string,
): string {
  return isPresentationFieldHidden(content, field)
    ? "Group of countable objects"
    : givenLabel;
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
      hasVisualSupport && ["part-whole", "number-bond"].includes(representation),
    showStoryOnly: representation === "story",
    showEquationOnly: representation === "equation",
    showSequence:
      (representation === "number-words" || representation === "numerals") &&
      Boolean(exercise.payload.sequence?.length),
  };
}
