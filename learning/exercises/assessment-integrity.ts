import type { GeneratedExercise, LessonStepContent, PresentationField } from "@/learning/domain/types";

export function responseControlIsDisabled(input: {
  disabled: boolean;
  requiresInteractionBeforeResponse: boolean;
  interactionComplete: boolean;
}): boolean {
  return input.disabled || (
    input.requiresInteractionBeforeResponse && !input.interactionComplete
  );
}

export function numberLineSubmissionIsDisabled(
  disabled: boolean,
  value: number | null,
): boolean {
  return disabled || value === null;
}

export function partWholeSubmissionIsDisabled(
  disabled: boolean,
  adjusted: boolean,
): boolean {
  return disabled || !adjusted;
}

export function numericTargetLeaksInPrompt(exercise: GeneratedExercise): boolean {
  if (exercise.response.mode !== "numeric-input") return false;
  const expectedValue = exercise.response.expectedValue;
  const hiddenValues = (exercise.payload.hiddenFields ?? [])
    .map((field) => exercise.payload[field])
    .filter((value): value is number => typeof value === "number")
    .filter((value) => value === expectedValue);
  return hiddenValues.some((value) => new RegExp(`(^|\\D)${value}(\\D|$)`).test(exercise.prompt));
}

export function hiddenValueLeaksInLabel(
  content: LessonStepContent,
  field: PresentationField,
  label: string,
): boolean {
  if (!content.hiddenFields?.includes(field)) return false;
  const value = content[field];
  return typeof value === "number" && new RegExp(`(^|\\D)${value}(\\D|$)`).test(label);
}

export function correctChoiceIndex(exercise: GeneratedExercise): number | null {
  if (exercise.response.mode !== "choice") return null;
  const expectedValue = exercise.response.expectedValue;
  return exercise.response.choices.findIndex((choice) => choice.value === expectedValue);
}
