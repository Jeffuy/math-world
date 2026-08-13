import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "number-line-position-spacing";
const lineAssessment = {
  generatorId: "number-line-placement-v1",
  responseMode: "number-line-placement" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You placed the number at its marked position.",
  retryFeedback: "Start at zero and move one equal step for each next number.",
  misconceptionId,
};

export const numberLineIntuitionLesson: Lesson = {
  id: "lesson-number-line-intuition",
  skillId: "skill-number-line-intuition",
  title: "Place numbers on a line",
  summary: "Use equal steps to locate whole numbers.",
  objective: "Place a whole number at its position on a number line.",
  languageLevel: "minimal",
  initialSeed: 5603,
  steps: [
    { id: "line-explore-three", phase: "touch", purpose: "discover", title: "Move along the line", prompt: "Move the marker to 3.", guidance: "Each marked step moves to the next whole number.", interaction: "number-line-explore", representation: "number-line", content: { targetValue: 3, numberLine: { minimum: 0, maximum: 5, step: 1 }, reveal: "Three is three equal steps to the right of zero." }, hints: [{ level: 1, kind: "visual-cue", text: "Begin at zero and count the marks." }], misconceptionIds: [] },
    { id: "line-explain-positions", phase: "explain", purpose: "teach", title: "Numbers have fixed positions", prompt: "A number line keeps numbers in order with equal steps.", guidance: "Moving right reaches larger whole numbers.", interaction: "explanation", representation: "number-line", content: { targetValue: 4, numberLine: { minimum: 0, maximum: 5, step: 1 }, explanation: { body: "Zero starts this line. Each tick to the right adds one.", highlight: "The labels and equal ticks determine each position." } }, hints: [], misconceptionIds: [] },
    { id: "line-worked-four", phase: "explain", purpose: "teach", title: "Locate four", prompt: "Find 4 on a line from 0 to 6.", guidance: "Follow the step-by-step example.", interaction: "worked-example", representation: "number-line", content: { targetValue: 4, numberLine: { minimum: 0, maximum: 6, step: 1 }, workedExample: { problem: "Where should 4 go?", lines: [{ label: "Start", body: "Find zero at the left endpoint." }, { label: "Step", body: "Move through one, two, three, and four." }, { label: "Place", body: "Stop on the tick labelled 4." }], conclusion: "Four belongs four equal steps to the right of zero." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "line-guided", title: "Place a number", prompt: "Place {targetValue} on the number line.", guidance: "Drag the marker, use arrow keys, or use the move buttons.", interaction: "question", representation: "number-line", content: { numberLine: { minimum: 0, maximum: 5, step: 1 } }, hints: [{ level: 1, kind: "visual-cue", text: "Find zero before moving." }, { level: 2, kind: "strategy", text: "Count one marked step for each next number." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: guidedConcrete(0, 5) } }),
    assessedFoundationStep("independent", { id: "line-independent", title: "Locate the target", prompt: "Place {targetValue} on the number line.", guidance: "Use the labelled positions and equal steps.", interaction: "question", representation: "number-line", content: { numberLine: { minimum: 0, maximum: 10, step: 1 } }, hints: [{ level: 1, kind: "attention-cue", text: "Check the labels on both sides of your marker." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: independentVisual(0, 10) } }),
    assessedFoundationStep("transfer", { id: "line-transfer-walk", title: "Mark a stop on a path", prompt: "A path is numbered from 0 to 10. Place a stop at {targetValue}.", guidance: "Treat each equal mark like one step along the path.", interaction: "question", representation: "story", content: { story: "A walking path uses equally spaced number markers.", numberLine: { minimum: 0, maximum: 10, step: 1 } }, hints: [{ level: 1, kind: "strategy", text: "Start at zero and count the path markers." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: transferContext(0, 10) } }),
    { id: "line-reflect", phase: "review", purpose: "reflect", title: "Keep the line rule", prompt: "What tells you where a number belongs?", guidance: "Think about order, labels, and equal steps.", interaction: "reflection", representation: "number-line", content: { reveal: "The ordered labels and equal steps give every number its position." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "line-consolidate-independent", title: "Place another number", prompt: "Place {targetValue} on the line.", guidance: "Use any accessible control that works for you.", interaction: "question", representation: "number-line", content: { numberLine: { minimum: 0, maximum: 12, step: 1 } }, hints: [{ level: 1, kind: "attention-cue", text: "Count from a nearby labelled tick." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: independentVisual(0, 12) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "line-consolidate-transfer", title: "Place a distance marker", prompt: "A trail marker belongs at {targetValue}. Place it on the numbered line.", guidance: "Equal steps on the trail represent consecutive numbers.", interaction: "question", representation: "story", content: { story: "A trail is marked with whole-number distances.", numberLine: { minimum: 0, maximum: 12, step: 1 } }, hints: [{ level: 1, kind: "strategy", text: "Use zero or a nearby label as your starting point." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: transferContext(0, 12) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "line-remediation", title: "Follow the marked steps", prompt: "Place {targetValue} by counting equal ticks.", guidance: "Ignore blank space and follow the marks.", interaction: "question", representation: "number-line", content: { numberLine: { minimum: 0, maximum: 6, step: 1 } }, hints: [{ level: 1, kind: "worked-step", text: "Point to zero, then say one number for each tick you pass." }], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: guidedConcrete(0, 6) } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "line-delayed-review", title: "Remember the position", prompt: "Place {targetValue} on this whole-number line.", guidance: "Use order and equal steps.", interaction: "question", representation: "numerals", content: { numberLine: { minimum: 0, maximum: 12, step: 1 } }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...lineAssessment, difficulty: independentVisual(0, 12) } }),
};
