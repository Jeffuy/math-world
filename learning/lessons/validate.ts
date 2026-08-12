import type { Lesson, Skill } from "@/learning/domain/types";
import { isRegisteredGeneratorId } from "@/learning/exercises/generators";
import { misconceptions } from "@/learning/misconceptions/catalog";

export interface LessonValidation {
  isValid: boolean;
  errors: string[];
}

export function validateLessons(
  lessons: Lesson[],
  skills: Skill[],
): LessonValidation {
  const errors: string[] = [];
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
    const allSteps = [...lesson.steps, lesson.reviewStep];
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

      if (!step.assessment) continue;
      if (!isRegisteredGeneratorId(step.assessment.generatorId)) {
        errors.push(`${step.id} uses unknown generator ${step.assessment.generatorId}`);
      }
      if (
        step.assessment.generatorId === "static-choice-v1" &&
        (!step.content.expectedAnswer || !step.content.choices?.length)
      ) {
        errors.push(`${step.id} needs choices and an expected answer`);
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
