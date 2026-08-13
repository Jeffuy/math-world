import type {
  GeneratedExercise,
  Lesson,
  LessonChoice,
  LessonStep,
  ResponseDefinition,
  StepAssessment,
} from "@/learning/domain/types";
import { createSeededRandom, shuffleWithSeed } from "@/learning/math/seeded-random";

export const registeredGeneratorIds = [
  "subitizing-collection-v1",
  "one-to-one-collection-v1",
  "counting-sequence-v1",
  "cardinality-collection-v1",
  "part-whole-missing-part-v1",
  "part-whole-build-v1",
  "addition-combining-v1",
  "quantity-conservation-v1",
  "numeral-recognition-v1",
  "quantity-comparison-v1",
  "number-order-v1",
  "number-line-placement-v1",
  "number-bond-missing-part-v1",
  "static-choice-v1",
] as const;

type GeneratorId = (typeof registeredGeneratorIds)[number];

interface GeneratedTask {
  payload: LessonStep["content"];
  response: ResponseDefinition;
}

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

  const generated = generateTask(step, assessment, seed);
  return {
    id: `${lesson.id}:${step.id}:${seed}`,
    stepId: step.id,
    skillId: lesson.skillId,
    prompt: interpolatePrompt(step.prompt, generated.payload),
    seed,
    representation: step.representation,
    difficulty: assessment.difficulty,
    payload: { ...step.content, ...generated.payload },
    response: generated.response,
    evidenceQuality: assessment.evidenceQuality,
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
  return prompt.replace("{sequence}", payload.sequence?.join(", ") ?? "?").replaceAll(
    /\{(quantity|groupA|groupB|total|targetValue)\}/g,
    (_, key: "quantity" | "groupA" | "groupB" | "total" | "targetValue") =>
      String(payload[key] ?? "?"),
  );
}

function generateTask(
  step: LessonStep,
  assessment: StepAssessment,
  seed: number,
): GeneratedTask {
  const random = createSeededRandom(seed);
  const { min, max } = assessment.difficulty.quantityRange;

  switch (assessment.generatorId) {
    case "subitizing-collection-v1":
    case "one-to-one-collection-v1":
    case "cardinality-collection-v1": {
      const quantity = integerBetween(random, min, max);
      const arrangement = assessment.generatorId === "subitizing-collection-v1"
        ? step.content.arrangement ?? "five-frame"
        : step.content.arrangement;
      const payload = {
        quantity,
        ...(arrangement ? { arrangement } : {}),
      };
      return {
        payload: {
          ...payload,
          ...(assessment.responseMode === "choice"
            ? { choices: numberChoices(quantity, min, max, seed + 17) }
            : {}),
        },
        response: numberResponse(
          assessment.responseMode,
          quantity,
          min,
          max,
          seed + 17,
        ),
      };
    }
    case "counting-sequence-v1": {
      const words = ["one", "two", "three", "four", "five", "six", "seven", "eight"];
      const sequenceLength = integerBetween(random, Math.max(3, min), Math.min(8, max));
      const expectedSequence = words.slice(0, sequenceLength);

      if (assessment.responseMode === "ordered-sequence") {
        let availableValues = shuffleWithSeed(expectedSequence, seed + 23);
        if (availableValues.every((value, index) => value === expectedSequence[index])) {
          availableValues = [...availableValues.slice(1), availableValues[0]!];
        }
        return {
          payload: { sequence: expectedSequence },
          response: {
            mode: "ordered-sequence",
            availableValues,
            expectedSequence,
          },
        };
      }

      if (assessment.responseMode !== "choice") {
        throw new Error(`${step.id} cannot use ${assessment.responseMode} for a counting sequence`);
      }
      const missingIndex = integerBetween(random, 1, sequenceLength - 1);
      const expectedValue = expectedSequence[missingIndex]!;
      const sequence = [...expectedSequence];
      sequence[missingIndex] = "?";
      const distractors = shuffleWithSeed(
        words.filter((word) => word !== expectedValue),
        seed + 19,
      ).slice(0, 2);
      const choices = shuffleWithSeed(
        [expectedValue, ...distractors],
        seed + 23,
      ).map((word) => ({ value: word, label: word }));
      return {
        payload: { sequence, choices },
        response: { mode: "choice", choices, expectedValue },
      };
    }
    case "part-whole-missing-part-v1": {
      const total = integerBetween(random, Math.max(3, min), Math.max(3, max));
      const groupA = integerBetween(random, 1, total - 1);
      const missingPart = total - groupA;
      const choices = numberChoices(missingPart, 0, total, seed + 29);
      return {
        payload: {
          total,
          groupA,
          groupB: missingPart,
          equation: `${groupA} + ? = ${total}`,
          ...(assessment.responseMode === "choice" ? { choices } : {}),
        },
        response: numberResponse(
          assessment.responseMode,
          missingPart,
          0,
          total,
          seed + 29,
        ),
      };
    }
    case "part-whole-build-v1": {
      if (assessment.responseMode !== "part-whole-build") {
        throw new Error(`${step.id} must use part-whole-build`);
      }
      const total = integerBetween(random, Math.max(3, min), Math.max(3, max));
      const groupA = step.content.groupA ?? integerBetween(random, 1, total - 1);
      const groupB = total - groupA;
      return {
        payload: { total, groupA, groupB },
        response: {
          mode: "part-whole-build",
          whole: total,
          minimumPart: 1,
          ...(step.content.requireDifferentDecomposition
            ? { requireDifferentFrom: [groupA, groupB] as [number, number] }
            : {}),
        },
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
          ...(assessment.responseMode === "choice"
            ? { choices: numberChoices(total, min, max + 2, seed + 43) }
            : {}),
        },
        response: numberResponse(
          assessment.responseMode,
          total,
          min,
          max + 2,
          seed + 43,
        ),
      };
    }
    case "quantity-conservation-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const quantity = integerBetween(random, min, max);
      const choices = [
        { value: "same", label: "The same amount" },
        { value: "more", label: "More" },
        { value: "fewer", label: "Fewer" },
      ];
      return {
        payload: {
          quantity,
          arrangement: step.content.arrangement ?? "five-frame",
          alternateArrangement: step.content.alternateArrangement ?? "scattered",
          choices,
        },
        response: { mode: "choice", choices, expectedValue: "same" },
      };
    }
    case "numeral-recognition-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const quantity = integerBetween(random, min, max);
      const choices = numberChoices(quantity, min, max, seed + 53);
      return {
        payload: { quantity, choices },
        response: { mode: "choice", choices, expectedValue: String(quantity) },
      };
    }
    case "quantity-comparison-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const groupA = integerBetween(random, min, max);
      const groupB = integerBetween(random, min, max);
      const expectedValue = groupA === groupB ? "same" : groupA > groupB ? "more" : "fewer";
      const choices = [
        { value: "more", label: "More" },
        { value: "fewer", label: "Fewer" },
        { value: "same", label: "The same amount" },
      ];
      return {
        payload: { groupA, groupB, relationship: "compare", choices },
        response: { mode: "choice", choices, expectedValue },
      };
    }
    case "number-order-v1": {
      if (assessment.responseMode !== "ordered-sequence") throw new Error(`${step.id} must use ordered-sequence`);
      const length = Math.min(4, Math.max(3, max - min + 1));
      const start = integerBetween(random, min, Math.max(min, max - length + 1));
      const expectedSequence = Array.from({ length }, (_, index) => String(start + index));
      let availableValues = shuffleWithSeed(expectedSequence, seed + 59);
      if (availableValues.every((value, index) => value === expectedSequence[index])) availableValues = [...availableValues.slice(1), availableValues[0]!];
      return { payload: { sequence: expectedSequence }, response: { mode: "ordered-sequence", availableValues, expectedSequence } };
    }
    case "number-line-placement-v1": {
      if (assessment.responseMode !== "number-line-placement") throw new Error(`${step.id} must use number-line-placement`);
      const minimum = min;
      const maximum = max;
      const stepSize = step.content.numberLine?.step ?? 1;
      const steps = Math.floor((maximum - minimum) / stepSize);
      const targetValue = minimum + integerBetween(random, 0, steps) * stepSize;
      return {
        payload: { targetValue, numberLine: { minimum, maximum, step: stepSize } },
        response: { mode: "number-line-placement", minimum, maximum, targetValue, step: stepSize },
      };
    }
    case "number-bond-missing-part-v1": {
      if (assessment.responseMode !== "numeric-input") throw new Error(`${step.id} must use numeric-input`);
      const total = integerBetween(random, Math.max(3, min), Math.max(3, max));
      const groupA = integerBetween(random, 1, total - 1);
      const groupB = total - groupA;
      return {
        payload: { total, groupA, groupB, equation: `${groupA} + ? = ${total}` },
        response: { mode: "numeric-input", expectedValue: groupB, allowEquivalentDecimal: true },
      };
    }
    case "static-choice-v1": {
      if (
        assessment.responseMode !== "choice" ||
        !step.content.expectedAnswer ||
        !step.content.choices?.length
      ) {
        throw new Error(`${step.id} needs a choice response, choices, and an expected answer`);
      }
      return {
        payload: { choices: step.content.choices },
        response: {
          mode: "choice",
          choices: step.content.choices,
          expectedValue: step.content.expectedAnswer,
        },
      };
    }
  }

  throw new Error(`Unknown exercise generator: ${assessment.generatorId}`);
}

function numberResponse(
  mode: StepAssessment["responseMode"],
  answer: number,
  min: number,
  max: number,
  seed: number,
): ResponseDefinition {
  if (mode === "numeric-input") {
    return {
      mode: "numeric-input",
      expectedValue: answer,
      allowEquivalentDecimal: true,
    };
  }
  if (mode === "choice") {
    const choices = numberChoices(answer, min, max, seed);
    return { mode: "choice", choices, expectedValue: String(answer) };
  }
  if (mode === "touch-sequence") {
    return {
      mode: "touch-sequence",
      targetIds: Array.from({ length: answer }, (_, index) => `object-${index + 1}`),
    };
  }
  throw new Error(`Response mode ${mode} cannot answer a generated number`);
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
