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
  "addition-increasing-v1",
  "groups-of-ten-v1",
  "quantity-conservation-v1",
  "numeral-recognition-v1",
  "quantity-comparison-v1",
  "number-order-v1",
  "number-line-placement-v1",
  "number-bond-recognition-v1",
  "zero-quantity-v1",
  "equality-comparison-v1",
  "static-choice-v1",
] as const;

export const foundationNumberWords = [
  "zero", "one", "two", "three", "four", "five",
  "six", "seven", "eight", "nine", "ten",
] as const;

type GeneratorId = (typeof registeredGeneratorIds)[number];

interface GeneratedTask {
  payload: LessonStep["content"];
  response: ResponseDefinition;
  correctFeedback?: string;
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
    correctFeedback: generated.correctFeedback ?? assessment.correctFeedback,
    retryFeedback: assessment.retryFeedback,
    requiresInteractionBeforeResponse:
      assessment.requiresInteractionBeforeResponse ?? false,
    ...(sequenceFeedbackFor(step, assessment)
      ? { sequenceFeedback: sequenceFeedbackFor(step, assessment)! }
      : {}),
    ...(assessment.misconceptionId
      ? { misconceptionId: assessment.misconceptionId }
      : {}),
  };
}

function sequenceFeedbackFor(
  step: LessonStep,
  assessment: StepAssessment,
): StepAssessment["sequenceFeedback"] {
  if (assessment.sequenceFeedback) return assessment.sequenceFeedback;
  if (assessment.responseMode !== "ordered-sequence") return undefined;
  return step.representation === "number-words"
    ? {
        repeatedItem: "One counting word appears twice. Use each word once.",
        missingItem: "The sequence is incomplete. Place every counting word before checking.",
        wrongOrder: "The counting words are all present, but one is out of order. Find the first break.",
      }
    : {
        repeatedItem: "One number appears twice. Use each number once.",
        missingItem: "The sequence is incomplete. Place every number before checking.",
        wrongOrder: "The numbers are all present, but one is out of order. Find the first break.",
      };
}

function interpolatePrompt(
  prompt: string,
  payload: LessonStep["content"],
): string {
  return prompt
    .replace("{sequence}", payload.sequence?.join(", ") ?? "?")
    .replaceAll("{storyItems}", payload.storyItems ?? "?")
    .replaceAll("{numberWord}", payload.numberWord ?? "?")
    .replaceAll(
      /\{(quantity|groupA|groupB|total|targetValue|startValue|changeValue)\}/g,
      (_, key: "quantity" | "groupA" | "groupB" | "total" | "targetValue" | "startValue" | "changeValue") =>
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
        ...(assessment.responseMode === "numeric-input" || assessment.responseMode === "choice"
          ? { hiddenFields: ["quantity" as const] }
          : {}),
        ...(arrangement ? { arrangement } : {}),
        ...(step.representation === "story"
          ? { storyItems: countableStoryItems(quantity) }
          : {}),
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
          hiddenFields: ["groupB"],
          relationship: "missing-part",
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
          hiddenFields: ["total"],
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
    case "addition-increasing-v1": {
      if (!["numeric-input", "number-line-placement"].includes(assessment.responseMode)) {
        throw new Error(`${step.id} must use numeric-input or number-line-placement`);
      }
      const total = integerBetween(random, Math.max(4, min), Math.max(4, max));
      const changeValue = integerBetween(random, 1, Math.min(4, total - 1));
      const startValue = total - changeValue;
      const numberLine = { minimum: 0, maximum: Math.max(max, total), step: 1 };
      const payload: LessonStep["content"] = {
        startValue,
        changeValue,
        total,
        targetValue: total,
        hiddenFields: ["total"],
        relationship: "increase",
        equation: `${startValue} + ${changeValue} = ?`,
        ...(assessment.responseMode === "number-line-placement" ? { numberLine } : {}),
      };
      return assessment.responseMode === "number-line-placement"
        ? {
            payload,
            response: {
              mode: "number-line-placement",
              ...numberLine,
              targetValue: total,
              startValue,
              moveBy: changeValue,
            },
          }
        : {
            payload,
            response: {
              mode: "numeric-input",
              expectedValue: total,
              allowEquivalentDecimal: true,
            },
          };
    }
    case "groups-of-ten-v1": {
      if (assessment.responseMode !== "ten-unit-build") {
        throw new Error(`${step.id} must use ten-unit-build`);
      }
      const totalOnes = integerBetween(random, Math.max(10, min), Math.max(10, max));
      return {
        payload: {
          quantity: totalOnes,
          onesPerTen: 10,
          tenUnits: 1,
          relationship: "regroup-ten",
          tenUnitState: "ones",
        },
        response: {
          mode: "ten-unit-build",
          totalOnes,
          onesPerUnit: 10,
        },
      };
    }
    case "quantity-conservation-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const quantity = integerBetween(random, min, max);
      const choices = shuffleWithSeed([
        { value: "same", label: "The same amount" },
        { value: "more", label: "More" },
        { value: "fewer", label: "Fewer" },
      ], seed + 47);
      return {
        payload: {
          quantity,
          hiddenFields: ["quantity"],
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
        payload: {
          quantity,
          numberWord: foundationNumberWords[quantity] ?? String(quantity),
          hiddenFields: ["quantity"],
          choices,
        },
        response: { mode: "choice", choices, expectedValue: String(quantity) },
      };
    }
    case "quantity-comparison-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const groupA = integerBetween(random, min, max);
      const groupB = integerBetween(random, min, max);
      const expectedValue = groupA === groupB ? "same" : groupA > groupB ? "more" : "fewer";
      const choices = shuffleWithSeed([
        { value: "more", label: "More" },
        { value: "fewer", label: "Fewer" },
        { value: "same", label: "The same amount" },
      ], seed + 57);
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
    case "number-bond-recognition-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const total = integerBetween(random, Math.max(4, min), Math.max(4, max));
      const groupA = integerBetween(random, 1, total - 1);
      const groupB = total - groupA;
      const numberBond = { whole: total, partA: groupA, partB: groupB };
      const task = step.content.numberBondTask ?? "identify-whole";
      const showRoleLabels = ["guided", "misconception-recovery"].includes(
        assessment.evidenceType,
      );
      if (task === "identify-whole") {
        const choices = numberChoices(total, Math.max(0, min - 2), max + 2, seed + 61);
        return {
          payload: { total, groupA, groupB, numberBond: { ...numberBond, showLabels: showRoleLabels }, choices },
          response: { mode: "choice", choices, expectedValue: String(total) },
        };
      }
      if (task === "identify-parts") {
        const answer = `${groupA}-${groupB}`;
        const alternatives = uniquePartPairs(total, groupA, groupB).slice(0, 2);
        const choices = shuffleWithSeed(
          [
            { value: answer, label: `${groupA} and ${groupB}` },
            ...alternatives.map(([partA, partB]) => ({
              value: `${partA}-${partB}`,
              label: `${partA} and ${partB}`,
            })),
          ],
          seed + 67,
        );
        return {
          payload: { total, groupA, groupB, numberBond: { ...numberBond, showLabels: showRoleLabels }, choices },
          response: { mode: "choice", choices, expectedValue: answer },
        };
      }
      const alternatives = uniquePartPairs(total, groupA, groupB).slice(0, 2);
      const choices = shuffleWithSeed(
        [
          bondChoice(total, groupA, groupB),
          ...alternatives.map(([partA, partB]) => bondChoice(total, partA, partB)),
        ],
        seed + 71,
      );
      return {
        payload: { total, groupA, groupB, relationship: "combine", choices },
        response: {
          mode: "choice",
          choices,
          expectedValue: `bond-${total}-${groupA}-${groupB}`,
        },
      };
    }
    case "zero-quantity-v1": {
      const task = step.content.zeroTask ?? "empty-to-number";
      if (task === "empty-to-number") {
        if (assessment.responseMode !== "numeric-input") throw new Error(`${step.id} must use numeric-input`);
        return {
          payload: { quantity: 0, hiddenFields: ["quantity"] },
          response: { mode: "numeric-input", expectedValue: 0, allowEquivalentDecimal: true },
        };
      }
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      if (task === "word-to-symbol") {
        const choices = numberChoices(0, 0, 3, seed + 73);
        return {
          payload: { numberWord: "zero", quantity: 0, hiddenFields: ["quantity"], choices },
          response: { mode: "choice", choices, expectedValue: "0" },
        };
      }
      const choices = shuffleWithSeed(
        [0, 1, 2].map((quantity) => ({
          value: String(quantity),
          label: quantity === 0 ? "Empty group" : `Group with ${quantity === 1 ? "one object" : "two objects"}`,
          objectQuantity: quantity,
        })),
        seed + 79,
      );
      return {
        payload: { quantity: 0, hiddenFields: ["quantity"], choices },
        response: { mode: "choice", choices, expectedValue: "0" },
      };
    }
    case "equality-comparison-v1": {
      if (assessment.responseMode !== "choice") throw new Error(`${step.id} must use choice`);
      const form = step.content.equalityForm ?? "objects";
      const equal = random() >= 0.5;
      const total = integerBetween(random, Math.max(2, min), Math.max(2, max));
      const other = equal ? total : total === max ? total - 1 : total + 1;
      const choices = shuffleWithSeed([
        { value: "equal", label: "Yes, same value" },
        { value: "not-equal", label: "No, different values" },
      ], seed + 83);
      let payload: LessonStep["content"];
      if (form === "objects") {
        payload = { groupA: total, groupB: other, relationship: "compare", choices };
      } else if (form === "same-number") {
        payload = { equation: `${total} = ${other}`, choices };
      } else if (form === "whole-and-parts") {
        const partA = integerBetween(random, 1, total - 1);
        const partB = total - partA + (equal ? 0 : 1);
        payload = { total, groupA: partA, groupB: partB, equation: `${total} = ${partA} + ${partB}`, choices };
      } else {
        const leftA = integerBetween(random, 1, total - 1);
        const leftB = total - leftA;
        const rightA = integerBetween(random, 1, total - 1);
        const rightB = total - rightA + (equal ? 0 : 1);
        payload = { equation: `${leftA} + ${leftB} = ${rightA} + ${rightB}`, choices };
      }
      return {
        payload,
        response: { mode: "choice", choices, expectedValue: equal ? "equal" : "not-equal" },
        correctFeedback: equal
          ? "You checked that both sides have the same value."
          : "You checked that the two sides have different values.",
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

function uniquePartPairs(total: number, partA: number, partB: number): [number, number][] {
  const target = [partA, partB].sort((left, right) => left - right).join("-");
  const pairs: [number, number][] = [];
  for (let left = 1; left < total; left += 1) {
    const right = total - left;
    if ([left, right].sort((a, b) => a - b).join("-") !== target) pairs.push([left, right]);
  }
  if (pairs.length === 0) pairs.push([0, total]);
  if (pairs.length === 1) pairs.push([total, 0]);
  return pairs;
}

function bondChoice(total: number, partA: number, partB: number): LessonChoice {
  return {
    value: `bond-${total}-${partA}-${partB}`,
    label: `Whole ${total}; parts ${partA} and ${partB}`,
    numberBond: { whole: total, partA, partB },
  };
}

function countableStoryItems(quantity: number): string {
  const names = [
    "red token", "blue token", "green token", "yellow token", "white token", "black token",
    "round token", "square token", "striped token", "spotted token", "small token", "large token",
  ].slice(0, quantity).map((name) => `a ${name}`);
  if (names.length <= 1) return names[0] ?? "no tokens";
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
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
