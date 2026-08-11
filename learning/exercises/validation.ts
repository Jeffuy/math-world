import type { GeneratedExercise, ValidationResult } from "@/learning/domain/types";

export function normalizeNumericAnswer(answer: string): string {
  const trimmed = answer.trim();
  if (trimmed === "") return "";
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? String(numeric) : trimmed.toLowerCase();
}

export function validateAnswer(
  exercise: GeneratedExercise,
  answer: string,
): ValidationResult {
  const normalizedAnswer = normalizeNumericAnswer(answer);
  const expectedAnswer = normalizeNumericAnswer(exercise.expectedAnswer);
  const isCorrect = normalizedAnswer === expectedAnswer;

  return {
    isCorrect,
    normalizedAnswer,
    expectedAnswer,
    feedback: isCorrect
      ? "Yes — you saw the whole group!"
      : "Not quite yet. Touch each spark once, then try again.",
    ...(isCorrect ? {} : { misconceptionId: "quantity-one-to-one-correspondence" }),
  };
}
