import type { GeneratedExercise, LessonStep } from "@/learning/domain/types";
import type { EnvironmentPresentationSafety, LessonEnvironment, MathematicalActorUse } from "@/learning/environments/types";

export function environmentPresentationSafety(input: {
  environment: LessonEnvironment;
  step: LessonStep;
  exercise: GeneratedExercise | null;
  hintLevel?: number;
}): EnvironmentPresentationSafety {
  const { environment, step, exercise } = input;
  const isAssessment = Boolean(exercise ?? step.assessment);
  const responseMode = exercise?.response.mode ?? step.assessment?.responseMode;
  const countSensitive = ["numeric-input", "touch-sequence", "part-whole-build", "ten-unit-build"].includes(responseMode ?? "") ||
    ["touch-count", "remove-to-zero", "rearrange", "part-whole-builder", "combine-groups", "increase-group", "regroup-ten"].includes(step.interaction);
  const hasHiddenMathematics = Boolean((exercise?.payload ?? step.content).hiddenFields?.length);
  const useCreatureActors = shouldUseCreatureActors(environment, step, exercise);
  return {
    isAssessment,
    countSensitive,
    showAmbientActors: environment.ambientActors === "separated" && !isAssessment && !countSensitive && !useCreatureActors,
    showMathematicalSignage: environment.mathematicalSignage === "abstract-marks" && !isAssessment && !hasHiddenMathematics,
    pipMode: step.interaction === "teach-mascot"
      ? "teaching"
      : (input.hintLevel ?? 0) > 0
        ? "hint"
        : !isAssessment && ["teach", "discover"].includes(step.purpose)
          ? "guide"
          : "hidden",
    useCreatureActors,
  };
}

export function shouldUseCreatureActors(
  environment: LessonEnvironment,
  step: LessonStep,
  exercise: GeneratedExercise | null = null,
): boolean {
  const representation = exercise?.representation ?? step.representation;
  if (!environment.creatureRepresentations.includes(representation)) return false;
  if (exercise?.difficulty.visualSupport === "none") return false;
  const requiredUse = actorUseFor(step);
  return requiredUse ? environment.mathematicalActorUses.includes(requiredUse) : false;
}

function actorUseFor(step: LessonStep): MathematicalActorUse | null {
  if (step.interaction === "rearrange") return "transformation";
  if (step.interaction === "part-whole-builder" || step.assessment?.responseMode === "part-whole-build") return "part-whole";
  if (step.interaction === "combine-groups") return "combining";
  if (step.interaction === "increase-group") return "increasing";
  if (step.interaction === "regroup-ten" || step.assessment?.responseMode === "ten-unit-build") return "grouping-ten";
  if (["touch-count", "remove-to-zero", "question", "select-answer", "notice", "explanation", "worked-example"].includes(step.interaction)) return "concrete-objects";
  return null;
}
