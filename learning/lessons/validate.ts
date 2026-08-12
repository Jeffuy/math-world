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
    for (const step of lesson.steps) {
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
    }
  }

  return { isValid: errors.length === 0, errors };
}
