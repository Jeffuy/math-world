import type { Lesson, Skill } from "@/learning/domain/types";
import { isRegisteredGeneratorId } from "@/learning/exercises/generators";
import { misconceptions } from "@/learning/misconceptions/catalog";
import { validateLessonLanguage } from "@/learning/language/validation";

export interface LessonValidation {
  isValid: boolean;
  errors: string[];
}

export function validateLessons(
  lessons: Lesson[],
  skills: Skill[],
): LessonValidation {
  const errors: string[] = [];
  errors.push(...validateLessonLanguage(lessons).errors);
  const skillIds = new Set(skills.map((skill) => skill.id));
  const misconceptionIds = new Set(
    misconceptions.map((misconception) => misconception.id),
  );
  const lessonIds = new Set<string>();

  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) errors.push(`Duplicate lesson id: ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!skillIds.has(lesson.skillId)) {
      errors.push(`${lesson.id} references missing skill ${lesson.skillId}`);
    }
    if (lesson.steps.length === 0) errors.push(`${lesson.id} has no steps`);

    const stepIds = new Set<string>();
    const consolidationSteps = [
      lesson.consolidationSteps.independentPractice,
      lesson.consolidationSteps.transferPractice,
      ...(lesson.consolidationSteps.misconceptionRemediation
        ? [lesson.consolidationSteps.misconceptionRemediation]
        : []),
    ];
    const allSteps = [...lesson.steps, ...consolidationSteps, lesson.reviewStep];
    for (const step of allSteps) {
      if (stepIds.has(step.id)) errors.push(`${lesson.id} repeats step ${step.id}`);
      stepIds.add(step.id);

      step.hints.forEach((hint, index) => {
        if (hint.level !== index + 1) {
          errors.push(`${step.id} hint levels must start at one and stay sequential`);
        }
      });

      for (const misconceptionId of step.misconceptionIds) {
        if (!misconceptionIds.has(misconceptionId)) {
          errors.push(`${step.id} references missing misconception ${misconceptionId}`);
        }
      }

      if (!step.assessment) {
        if (["assess", "remediate", "review"].includes(step.purpose)) {
          errors.push(`${step.id} has ${step.purpose} purpose without an assessment`);
        }
        continue;
      }
      if (step.purpose === "teach") {
        errors.push(`${step.id} cannot assess during an explicit teaching step`);
      }
      if (!isRegisteredGeneratorId(step.assessment.generatorId)) {
        errors.push(`${step.id} uses unknown generator ${step.assessment.generatorId}`);
      }
      if (
        step.assessment.generatorId === "static-choice-v1" &&
        (!step.content.expectedAnswer || !step.content.choices?.length)
      ) {
        errors.push(`${step.id} needs choices and an expected answer`);
      }
      if (!isResponseCompatible(step)) {
        errors.push(
          `${step.id} cannot use ${step.assessment.responseMode} with ${step.assessment.generatorId} and ${step.interaction}`,
        );
      }
      if (
        ["independent", "transfer", "delayed-review"].includes(
          step.assessment.evidenceType,
        ) &&
        step.assessment.evidenceQuality !== "direct"
      ) {
        errors.push(`${step.id} needs direct evidence for its mastery gate`);
      }
      if (
        step.assessment.misconceptionId &&
        !misconceptionIds.has(step.assessment.misconceptionId)
      ) {
        errors.push(
          `${step.id} references missing misconception ${step.assessment.misconceptionId}`,
        );
      }
      const { min, max } = step.assessment.difficulty.quantityRange;
      if (min < 0 || max < min) errors.push(`${step.id} has an invalid quantity range`);
      if (step.interaction === "brief-visual") {
        const briefVisual = step.content.briefVisual;
        if (!briefVisual || briefVisual.exposureMs < 500 || briefVisual.exposureMs > 5_000) {
          errors.push(`${step.id} needs a comfortable configurable brief exposure`);
        }
        if (step.assessment.responseMode !== "numeric-input") {
          errors.push(`${step.id} brief visual needs numeric production`);
        }
      }

      if (
        ["transfer", "delayed-review"].includes(step.assessment.evidenceType) &&
        step.assessment.difficulty.transferDistance === "same-context"
      ) {
        errors.push(`${step.id} cannot claim transfer in the same context`);
      }
      if (
        ["transfer", "delayed-review"].includes(step.assessment.evidenceType) &&
        step.assessment.difficulty.visualSupport === "full"
      ) {
        errors.push(`${step.id} cannot claim transfer with full visual support`);
      }
      if (
        step.assessment.difficulty.transferDistance === "new-context" &&
        step.representation !== "story"
      ) {
        errors.push(`${step.id} needs a story representation for a new context`);
      }
    }

    if (!lesson.reviewStep.assessment) {
      errors.push(`${lesson.id} needs an assessed delayed review step`);
    } else if (lesson.reviewStep.assessment.evidenceType !== "delayed-review") {
      errors.push(`${lesson.reviewStep.id} must produce delayed-review evidence`);
    }

    if (
      lesson.consolidationSteps.independentPractice.assessment?.evidenceType !==
      "independent"
    ) {
      errors.push(`${lesson.id} needs independent consolidation evidence`);
    }
    if (
      lesson.consolidationSteps.transferPractice.assessment?.evidenceType !==
      "transfer"
    ) {
      errors.push(`${lesson.id} needs transfer consolidation evidence`);
    }

    const ordinaryRepresentations = new Set(
      lesson.steps
        .filter((step) => step.assessment?.evidenceType === "independent")
        .map((step) => step.representation),
    );
    if (ordinaryRepresentations.has(lesson.reviewStep.representation)) {
      errors.push(`${lesson.reviewStep.id} must vary the retained representation`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

function isResponseCompatible(step: Lesson["steps"][number]): boolean {
  const assessment = step.assessment!;
  const generatorModes: Record<string, string[]> = {
    "static-choice-v1": ["choice"],
    "subitizing-collection-v1": ["choice", "numeric-input"],
    "one-to-one-collection-v1": ["choice", "numeric-input", "touch-sequence"],
    "cardinality-collection-v1": ["choice", "numeric-input", "touch-sequence"],
    "counting-sequence-v1": ["choice", "ordered-sequence"],
    "part-whole-missing-part-v1": ["choice", "numeric-input"],
    "part-whole-build-v1": ["part-whole-build"],
    "addition-combining-v1": ["choice", "numeric-input"],
    "addition-increasing-v1": ["numeric-input", "number-line-placement"],
    "groups-of-ten-v1": ["ten-unit-build"],
    "quantity-conservation-v1": ["choice"],
    "numeral-recognition-v1": ["choice"],
    "quantity-comparison-v1": ["choice"],
    "number-order-v1": ["ordered-sequence"],
    "number-line-placement-v1": ["number-line-placement"],
    "number-bond-recognition-v1": ["choice"],
    "zero-quantity-v1": ["choice", "numeric-input"],
    "equality-comparison-v1": ["choice"],
  };
  const interactionModes: Record<string, string[]> = {
    choice: ["question", "select-answer", "teach-mascot", "rearrange"],
    "numeric-input": ["question", "brief-visual"],
    "touch-sequence": ["question", "touch-count"],
    "ordered-sequence": ["question"],
    "part-whole-build": ["question", "part-whole-builder"],
    "ten-unit-build": ["question", "regroup-ten"],
    "number-line-placement": ["question"],
  };
  return (
    generatorModes[assessment.generatorId]?.includes(assessment.responseMode) ===
      true &&
    interactionModes[assessment.responseMode]?.includes(step.interaction) === true
  );
}
