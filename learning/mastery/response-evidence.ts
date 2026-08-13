import type {
  EvidenceQuality,
  GeneratedExercise,
  LearnerResponse,
} from "@/learning/domain/types";

export function evidenceQualityForResponse(
  exercise: GeneratedExercise,
  response: LearnerResponse,
): EvidenceQuality {
  if (
    response.mode === "numeric-input" &&
    exercise.payload.briefVisual?.allowPersistentView
  ) {
    return response.visualMode === "brief" ? exercise.evidenceQuality : "supporting";
  }
  return exercise.evidenceQuality;
}
