import type {
  GeneratedExercise,
  MasteryEvidenceType,
} from "@/learning/domain/types";

export function isEvidenceProfileEligible(
  exercise: GeneratedExercise,
  evidenceType: MasteryEvidenceType,
): boolean {
  if (
    ["independent", "transfer", "placement", "delayed-review"].includes(evidenceType) &&
    exercise.evidenceQuality !== "direct"
  ) {
    return false;
  }
  if (evidenceType !== "transfer" && evidenceType !== "delayed-review") {
    return true;
  }

  return (
    exercise.difficulty.transferDistance !== "same-context" &&
    exercise.difficulty.visualSupport !== "full"
  );
}
