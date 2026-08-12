import type {
  GeneratedExercise,
  Lesson,
  LessonChoice,
  LessonStep,
  StepAssessment,
} from "@/learning/domain/types";
import { createSeededRandom, shuffleWithSeed } from "@/learning/math/seeded-random";

export const registeredGeneratorIds = [
  "cardinality-collection-v1",
  "part-whole-missing-part-v1",
  "addition-combining-v1",
  "static-choice-v1",
] as const;

type GeneratorId = (typeof registeredGeneratorIds)[number];

export function isRegisteredGeneratorId(value: string): value is GeneratorId {
  return registeredGeneratorIds.includes(value as GeneratorId);
}

export function generateExerciseForStep(
  lesson: Lesson,
  step: LessonStep,
  seed: number,
): GeneratedExercise {
  const assessment = step.assessment;
  if (!assessment) throw new Error(`${step.id} is not an assessed lesson step`);
  if (!isRegisteredGeneratorId(assessment.generatorId)) {
    throw new Error(`Unknown exercise generator: ${assessment.generatorId}`);
  }

  const generated = generatePayload(step, assessment, seed);
  return {
    id: `${lesson.id}:${step.id}:${seed}`,
    stepId: step.id,
    skillId: lesson.skillId,
    kind:
      assessment.generatorId === "static-choice-v1"
        ? "select-statement"
        : "select-number",
    prompt: interpolatePrompt(step.prompt, generated.payload),
    seed,
    representation: step.representation,
    difficulty: assessment.difficulty,
    payload: { ...step.content, ...generated.payload },
    expectedAnswer: generated.expectedAnswer,
    correctFeedback: assessment.correctFeedback,
    retryFeedback: assessment.retryFeedback,
    ...(assessment.misconceptionId
      ? { misconceptionId: assessment.misconceptionId }
      : {}),
  };
}

function interpolatePrompt(
  prompt: string,
  payload: LessonStep["content"],
): string {
  return prompt.replaceAll(
    /\{(quantity|groupA|groupB|total)\}/g,
    (_, key: "quantity" | "groupA" | "groupB" | "total") =>
      String(payload[key] ?? "?"),
  );
}

function generatePayload(
  step: LessonStep,
  assessment: StepAssessment,
  seed: number,
): { payload: LessonStep["content"]; expectedAnswer: string } {
  const random = createSeededRandom(seed);
  const { min, max } = assessment.difficulty.quantityRange;

  switch (assessment.generatorId) {
    case "cardinality-collection-v1": {
      const quantity = integerBetween(random, min, max);
      return {
        payload: {
          quantity,
          choices: numberChoices(quantity, min, max, seed + 17),
        },
        expectedAnswer: String(quantity),
      };
    }
    case "part-whole-missing-part-v1": {
      const total = integerBetween(random, Math.max(3, min), Math.max(3, max));
      const groupA = integerBetween(random, 1, total - 1);
      const missingPart = total - groupA;
      return {
        payload: {
          total,
          groupA,
          groupB: missingPart,
          choices: numberChoices(missingPart, 0, total, seed + 29),
        },
        expectedAnswer: String(missingPart),
      };
    }
    case "addition-combining-v1": {
      const total = integerBetween(random, Math.max(3, min), Math.max(3, max));
      const groupA = integerBetween(random, 1, total - 1);
      const groupB = total - groupA;
      return {
        payload: {
          groupA,
          groupB,
          total,
          equation: `${groupA} + ${groupB} = ?`,
          choices: numberChoices(total, min, max + 2, seed + 43),
        },
        expectedAnswer: String(total),
      };
    }
    case "static-choice-v1": {
      if (!step.content.expectedAnswer || !step.content.choices?.length) {
        throw new Error(`${step.id} needs choices and an expected answer`);
      }
      return {
        payload: { choices: step.content.choices },
        expectedAnswer: step.content.expectedAnswer,
      };
    }
  }

  throw new Error(`Unknown exercise generator: ${assessment.generatorId}`);
}

function integerBetween(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function numberChoices(
  answer: number,
  min: number,
  max: number,
  seed: number,
): LessonChoice[] {
  const values = new Set<number>([answer]);
  for (const offset of [-1, 1, -2, 2]) {
    const candidate = answer + offset;
    if (candidate >= min && candidate <= max) values.add(candidate);
    if (values.size === 3) break;
  }
  let candidate = min;
  while (values.size < 3 && candidate <= max) {
    values.add(candidate);
    candidate += 1;
  }
  while (values.size < 3) values.add(answer + values.size);

  return shuffleWithSeed([...values].slice(0, 3), seed).map((value) => ({
    value: String(value),
    label: String(value),
  }));
}
