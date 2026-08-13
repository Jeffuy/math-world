import type {
  LessonStep,
  MasteryEvidenceType,
  StepAssessment,
} from "@/learning/domain/types";

type AssessedStepInput = Omit<LessonStep, "phase" | "purpose" | "assessment"> & {
  assessment: Omit<StepAssessment, "evidenceType">;
};

export function assessedFoundationStep(
  evidenceType: MasteryEvidenceType,
  input: AssessedStepInput,
): LessonStep {
  const phaseByEvidence: Record<MasteryEvidenceType, LessonStep["phase"]> = {
    guided: "guided",
    independent: "independent",
    transfer: "transfer",
    "misconception-recovery": "explain",
    placement: "independent",
    "delayed-review": "review",
  };
  const purposeByEvidence: Record<MasteryEvidenceType, LessonStep["purpose"]> = {
    guided: "practise",
    independent: "assess",
    transfer: "assess",
    "misconception-recovery": "remediate",
    placement: "assess",
    "delayed-review": "review",
  };
  return {
    ...input,
    phase: phaseByEvidence[evidenceType],
    purpose: purposeByEvidence[evidenceType],
    assessment: { ...input.assessment, evidenceType },
  };
}
