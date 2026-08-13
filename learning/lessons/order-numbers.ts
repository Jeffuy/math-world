import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "number-order-neighbour-confusion";
const orderAssessment = {
  generatorId: "number-order-v1",
  responseMode: "ordered-sequence" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "The numbers are in order from smaller to larger.",
  retryFeedback: "Start with the smallest number and count forward one step at a time.",
  misconceptionId,
};

export const orderNumbersLesson: Lesson = {
  id: "lesson-order-numbers",
  skillId: "skill-order-numbers",
  title: "Put numbers in order",
  summary: "Use before, after, and between to arrange numbers.",
  objective: "Order whole numbers and identify their neighbours.",
  languageLevel: "minimal",
  initialSeed: 5501,
  steps: [
    { id: "order-notice-neighbours", phase: "see", purpose: "discover", title: "Find the neighbours", prompt: "Look at 3, 4, 5.", guidance: "Four comes after three and before five.", interaction: "notice", representation: "numerals", content: { sequence: ["3", "4", "5"], reveal: "Four is between three and five." }, hints: [], misconceptionIds: [] },
    { id: "order-explain-size", phase: "explain", purpose: "teach", title: "Order tells position", prompt: "Counting forward moves to larger whole numbers.", guidance: "Each next number is one more.", interaction: "explanation", representation: "numerals", content: { sequence: ["2", "3", "4", "5"], explanation: { body: "A number before another is smaller in this counting order. A number after it is larger.", highlight: "Before, between, and after describe number positions." } }, hints: [], misconceptionIds: [] },
    { id: "order-worked-mixed", phase: "explain", purpose: "teach", title: "Untangle a mixed row", prompt: "Put 6, 4, 5 in order.", guidance: "Follow the smallest-first check.", interaction: "worked-example", representation: "numerals", content: { sequence: ["6", "4", "5"], workedExample: { problem: "Arrange 6, 4, 5 from smaller to larger.", lines: [{ label: "Smallest", body: "Four comes first." }, { label: "Next", body: "Count forward from four to five." }, { label: "Last", body: "Six comes after five." }], conclusion: "The order is 4, 5, 6." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "order-guided", title: "Arrange three or four numbers", prompt: "Move the numbers from smaller to larger.", guidance: "Use the earlier and later buttons.", interaction: "question", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Find the smallest shown number first." }, { level: 2, kind: "strategy", text: "Count forward to place each next number." }], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: guidedConcrete(0, 6) } }),
    assessedFoundationStep("independent", { id: "order-independent", title: "Build the number order", prompt: "Move the numbers from smaller to larger.", guidance: "Check what comes before, between, and after.", interaction: "question", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Read the row from left to right after each move." }], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: independentVisual(0, 10) } }),
    assessedFoundationStep("transfer", { id: "order-transfer-tickets", title: "Order ticket numbers", prompt: "Put these ticket numbers in order from smallest to largest.", guidance: "The setting changed, but the number positions did not.", interaction: "question", representation: "story", content: { story: "Several numbered tickets need to be placed in order." }, hints: [{ level: 1, kind: "strategy", text: "Choose the smallest ticket first, then count forward." }], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: transferContext(1, 10) } }),
    { id: "order-reflect", phase: "review", purpose: "reflect", title: "Use position words", prompt: "How are before, after, and between connected?", guidance: "Think about a row of ordered numbers.", interaction: "reflection", representation: "numerals", content: { reveal: "In an ordered row, smaller numbers come before larger numbers, and a number can sit between two neighbours." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "order-consolidate-independent", title: "Order another set", prompt: "Arrange the numbers from smaller to larger.", guidance: "Move each number into its place.", interaction: "question", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Begin with the smallest." }], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: independentVisual(0, 12) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "order-consolidate-transfer", title: "Order room numbers", prompt: "Put the room numbers in order from smallest to largest.", guidance: "Use number order, not the order in which they were listed.", interaction: "question", representation: "story", content: { story: "Room-number cards have been mixed." }, hints: [{ level: 1, kind: "strategy", text: "Read each card, then choose the smallest." }], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: transferContext(1, 12) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "order-remediation", title: "Find what comes next", prompt: "Which number comes after 5?", guidance: "Count forward one step.", interaction: "select-answer", representation: "numerals", content: { sequence: ["4", "5", "?"], choices: [{ value: "6", label: "6" }, { value: "4", label: "4" }], expectedAnswer: "6" }, hints: [{ level: 1, kind: "attention-cue", text: "Say four, five, then the next number." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(4, 6), correctFeedback: "Six comes after five.", retryFeedback: "Four comes before five. Count one step forward instead.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "order-delayed-review", title: "Place numbers along a path", prompt: "Arrange the numbers from smaller to larger.", guidance: "Think of their positions on a number line.", interaction: "question", representation: "number-line", content: {}, hints: [], misconceptionIds: [misconceptionId], assessment: { ...orderAssessment, difficulty: independentVisual(0, 12) } }),
};
