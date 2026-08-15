import type {
  GeneratedExercise,
  LearnerResponse,
  ValidationResult,
} from "@/learning/domain/types";
import { isDiscreteNumberLineValue } from "@/learning/exercises/number-line";

export function normalizeNumericInput(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return null;
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : null;
}

export function validateResponse(
  exercise: GeneratedExercise,
  response: LearnerResponse,
): ValidationResult {
  if (exercise.response.mode !== response.mode) {
    return result(false, null, exercise.retryFeedback, "invalid-response");
  }

  switch (exercise.response.mode) {
    case "choice": {
      if (response.mode !== "choice") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const normalizedValue = response.value.trim().toLowerCase();
      const expectedValue = exercise.response.expectedValue.trim().toLowerCase();
      const isCorrect = normalizedValue !== "" && normalizedValue === expectedValue;
      return result(
        isCorrect,
        { mode: "choice", value: normalizedValue },
        isCorrect ? exercise.correctFeedback : exercise.retryFeedback,
        normalizedValue === "" ? "empty" : undefined,
        !isCorrect && normalizedValue !== "" ? exercise.misconceptionId : undefined,
      );
    }
    case "numeric-input": {
      if (response.mode !== "numeric-input") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const numeric = normalizeNumericInput(response.value);
      if (numeric === null) {
        return result(
          false,
          null,
          response.value.trim() === ""
            ? "Enter a number before submitting."
            : "Use a number such as 5 or 5.0.",
          response.value.trim() === "" ? "empty" : "invalid-response",
        );
      }
      const normalizedResponse: LearnerResponse = {
        mode: "numeric-input",
        value: String(numeric),
        ...(response.visualMode ? { visualMode: response.visualMode } : {}),
      };
      const isCorrect = numeric === exercise.response.expectedValue;
      if (isCorrect) {
        return result(true, normalizedResponse, exercise.correctFeedback);
      }

      const issue = numeric < exercise.response.expectedValue ? "too-small" : "too-large";
      if (exercise.payload.relationship === "missing-part") {
        const repeatedKnownPart = numeric === exercise.payload.groupA;
        return result(
          false,
          normalizedResponse,
          repeatedKnownPart
            ? "That is the known part. Find the other part that completes the whole."
            : issue === "too-small"
              ? "That part is too small to complete the whole."
              : "That part is too large for the whole.",
          issue,
          repeatedKnownPart ? exercise.misconceptionId : undefined,
        );
      }
      if (exercise.payload.relationship === "increase") {
        const usedGivenAmount = numeric === exercise.payload.startValue || numeric === exercise.payload.changeValue;
        return result(
          false,
          normalizedResponse,
          usedGivenAmount
            ? "That is one given amount. Find the quantity after the increase."
            : issue === "too-small"
              ? "The quantity grew, so the result must be larger than the start."
              : "That result is too large. Check how many were added.",
          issue,
          usedGivenAmount ? exercise.misconceptionId : undefined,
        );
      }
      const omittedGroup =
        numeric === exercise.payload.groupA || numeric === exercise.payload.groupB;
      const feedback = omittedGroup
        ? "That answer matches one part. The whole needs every part in the situation."
        : issue === "too-small"
          ? "Your answer is smaller than the whole. Check whether anything was skipped."
          : "Your answer is larger than the whole. Check whether anything was counted twice.";
      return result(
        false,
        normalizedResponse,
        feedback,
        issue,
        omittedGroup ? exercise.misconceptionId : undefined,
      );
    }
    case "touch-sequence": {
      if (response.mode !== "touch-sequence") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const targetIds = exercise.response.targetIds;
      const touchHistory = [...response.touchHistory];
      const normalizedResponse: LearnerResponse = {
        mode: "touch-sequence",
        touchHistory,
      };
      const uniqueTouched = new Set(touchHistory);
      if (uniqueTouched.size !== touchHistory.length) {
        return result(
          false,
          normalizedResponse,
          "One object was counted more than once. Keep each marked object in the finished set.",
          "repeated-object",
          exercise.misconceptionId,
        );
      }
      if (touchHistory.some((id) => !targetIds.includes(id))) {
        return result(
          false,
          normalizedResponse,
          "The counting path included something outside this collection.",
          "unexpected-object",
        );
      }
      const missing = targetIds.filter((id) => !uniqueTouched.has(id));
      if (missing.length > 0) {
        return result(
          false,
          normalizedResponse,
          `${missing.length} ${missing.length === 1 ? "object was" : "objects were"} skipped. Find every unmarked object.`,
          "skipped-object",
          exercise.misconceptionId,
        );
      }
      return result(true, normalizedResponse, exercise.correctFeedback);
    }
    case "ordered-sequence": {
      if (response.mode !== "ordered-sequence") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const values = response.values.map((value) => value.trim().toLowerCase());
      const normalizedResponse: LearnerResponse = { mode: "ordered-sequence", values };
      if (new Set(values).size !== values.length) {
        return result(
          false,
          normalizedResponse,
          exercise.sequenceFeedback?.repeatedItem ??
            "One item appears more than once. Use each item exactly once.",
          "repeated-item",
          exercise.misconceptionId,
        );
      }
      if (
        values.length !== exercise.response.expectedSequence.length ||
        exercise.response.expectedSequence.some((value) => !values.includes(value))
      ) {
        return result(
          false,
          normalizedResponse,
          exercise.sequenceFeedback?.missingItem ??
            "The sequence is incomplete. Place every item before checking.",
          "missing-item",
          exercise.misconceptionId,
        );
      }
      const isCorrect = exercise.response.expectedSequence.every(
        (value, index) => value === values[index],
      );
      return result(
        isCorrect,
        normalizedResponse,
        isCorrect
          ? exercise.correctFeedback
          : exercise.sequenceFeedback?.wrongOrder ??
            "Every item is present, but one is out of order. Find the first break.",
        isCorrect ? undefined : "wrong-order",
        isCorrect ? undefined : exercise.misconceptionId,
      );
    }
    case "part-whole-build": {
      if (response.mode !== "part-whole-build") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const normalizedResponse: LearnerResponse = {
        mode: "part-whole-build",
        partA: response.partA,
        partB: response.partB,
      };
      const validParts =
        Number.isSafeInteger(response.partA) &&
        Number.isSafeInteger(response.partB) &&
        response.partA >= exercise.response.minimumPart &&
        response.partB >= exercise.response.minimumPart;
      if (!validParts || response.partA + response.partB !== exercise.response.whole) {
        return result(
          false,
          normalizedResponse,
          `These parts make ${response.partA + response.partB}, not ${exercise.response.whole}. Move a counter and check the whole again.`,
          "invalid-total",
          exercise.misconceptionId,
        );
      }
      if (
        exercise.response.requireDifferentFrom &&
        sameUnorderedPair(
          [response.partA, response.partB],
          exercise.response.requireDifferentFrom,
        )
      ) {
        return result(
          false,
          normalizedResponse,
          "That is the example you already saw. Build the same whole with a different pair of parts.",
          "duplicate-decomposition",
        );
      }
      return result(true, normalizedResponse, exercise.correctFeedback);
    }
    case "ten-unit-build": {
      if (response.mode !== "ten-unit-build") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const normalizedResponse: LearnerResponse = {
        mode: "ten-unit-build",
        onesInUnit: response.onesInUnit,
      };
      const validCount = Number.isSafeInteger(response.onesInUnit) &&
        response.onesInUnit >= 0 &&
        response.onesInUnit <= exercise.response.totalOnes;
      if (!validCount || response.onesInUnit !== exercise.response.onesPerUnit) {
        return result(
          false,
          normalizedResponse,
          response.onesInUnit < exercise.response.onesPerUnit
            ? "A ten unit needs more ones. Keep grouping until it contains ten."
            : "One ten unit contains exactly ten ones. Leave any extra ones loose.",
          "invalid-unit",
          exercise.misconceptionId,
        );
      }
      return result(true, normalizedResponse, exercise.correctFeedback);
    }
    case "number-line-placement": {
      if (response.mode !== "number-line-placement") {
        return result(false, null, exercise.retryFeedback, "invalid-response");
      }
      const normalizedResponse: LearnerResponse = { mode: "number-line-placement", value: response.value };
      if (!isDiscreteNumberLineValue(response.value, exercise.response)) {
        return result(false, normalizedResponse, "Choose one of the marked positions on the line.", "invalid-position");
      }
      const isCorrect = response.value === exercise.response.targetValue;
      return result(
        isCorrect,
        normalizedResponse,
        isCorrect
          ? exercise.correctFeedback
          : response.value < exercise.response.targetValue
            ? "That position is too far left. Move toward larger numbers."
            : "That position is too far right. Move toward smaller numbers.",
        isCorrect ? undefined : "invalid-position",
        isCorrect ? undefined : exercise.misconceptionId,
      );
    }
  }
}

function sameUnorderedPair(
  left: [number, number],
  right: [number, number],
): boolean {
  return [...left].sort((a, b) => a - b).every(
    (value, index) => value === [...right].sort((a, b) => a - b)[index],
  );
}

function result(
  isCorrect: boolean,
  normalizedResponse: LearnerResponse | null,
  feedback: string,
  issue?: ValidationResult["issue"],
  misconceptionId?: string,
): ValidationResult {
  return {
    isCorrect,
    normalizedResponse,
    feedback,
    ...(issue ? { issue } : {}),
    ...(misconceptionId ? { misconceptionId } : {}),
  };
}
