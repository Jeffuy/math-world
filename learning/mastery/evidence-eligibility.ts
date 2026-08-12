import type {
  GeneratedExercise,
  MasteryEvidenceType,
} from "@/learning/domain/types";

export function isEvidenceProfileEligible(
  exercise: GeneratedExercise,
  evidenceType: MasteryEvidenceType,
): boolean {
  if (evidenceType !== "transfer" && evidenceType !== "delayed-review") {
    return true;
  }

  return (
    exercise.difficulty.transferDistance !== "same-context" &&
    exercise.difficulty.visualSupport !== "full"
  );
}
