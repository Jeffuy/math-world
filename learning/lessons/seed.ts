import type { ExerciseTemplate, Lesson } from "@/learning/domain/types";

export const seedLessons: Lesson[] = [
  {
    id: "lesson-quantity-spark",
    skillId: "skill-recognise-quantities",
    title: "Quantity spark",
    summary: "See a group, then name how many are there.",
    exerciseTemplateIds: ["template-recognise-quantity"],
  },
];

export const seedExerciseTemplates: ExerciseTemplate[] = [
  {
    id: "template-recognise-quantity",
    skillId: "skill-recognise-quantities",
    kind: "select-number",
    prompt: "How many sparks do you see?",
    generatorId: "quantity-recognition-v1",
  },
];
