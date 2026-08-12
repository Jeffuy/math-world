import type { GeneratedExercise, ValidationResult } from "@/learning/domain/types";

export function normalizeAnswer(answer: string): string {
  const trimmed = answer.trim();
  if (trimmed === "") return "";
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? String(numeric) : trimmed.toLowerCase();
}

export function validateAnswer(
  exercise: GeneratedExercise,
  answer: string,
): ValidationResult {
  const normalizedAnswer = normalizeAnswer(answer);
  const expectedAnswer = normalizeAnswer(exercise.expectedAnswer);
  const isCorrect = normalizedAnswer === expectedAnswer;

  return {
    isCorrect,
    normalizedAnswer,
    expectedAnswer,
    feedback: isCorrect ? exercise.correctFeedback : exercise.retryFeedback,
    ...(!isCorrect && exercise.misconceptionId
      ? { misconceptionId: exercise.misconceptionId }
      : {}),
  };
}
