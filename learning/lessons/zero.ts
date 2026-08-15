import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "zero-is-unknown";
const zeroAssessment = {
  generatorId: "zero-quantity-v1",
  responseMode: "numeric-input" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "Zero names the empty quantity.",
  retryFeedback: "No objects remain in this collection. The number for none is zero.",
  misconceptionId,
};

export const zeroLesson: Lesson = {
  id: "lesson-understand-zero",
  skillId: "skill-zero",
  title: "Understand zero",
  summary: "Use zero to name an empty quantity.",
  objective: "Connect an empty collection, the word zero, and the numeral 0.",
  languageLevel: "minimal",
  initialSeed: 6011,
  steps: [
    { id: "zero-remove-all", phase: "touch", purpose: "discover", title: "Remove the last one", prompt: "Remove one object at a time.", guidance: "Notice the collection after the last object leaves.", interaction: "remove-to-zero", representation: "objects", content: { quantity: 3, reveal: "No objects remain. This collection has a quantity of zero." }, hints: [{ level: 1, kind: "attention-cue", text: "Keep removing until the collection is empty." }], misconceptionIds: [] },
    { id: "zero-name-empty", phase: "explain", purpose: "teach", title: "Zero means none in this collection", prompt: "An empty collection still has a number for how many.", guidance: "The number word is zero. The numeral is 0.", interaction: "explanation", representation: "objects", content: { quantity: 0, explanation: { body: "Zero names how many objects are in this empty collection.", highlight: "Zero means none here, not that nothing exists anywhere." } }, hints: [], misconceptionIds: [] },
    { id: "zero-not-unknown", phase: "explain", purpose: "teach", title: "Zero is known", prompt: "0 and ? do different jobs.", guidance: "Zero is a number. A question mark means information is missing.", interaction: "worked-example", representation: "numerals", content: { quantity: 0, workedExample: { problem: "Is an empty collection unknown?", lines: [{ label: "Look", body: "We can see that the collection is empty." }, { label: "Name", body: "Its known quantity is zero, written 0." }, { label: "Compare", body: "A question mark means we have not been told a value." }], conclusion: "0 is a known number. ? is not a number answer." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "zero-guided", title: "Name the empty amount", prompt: "How many objects are in this empty group?", guidance: "Enter the number for none.", interaction: "question", representation: "objects", content: { zeroTask: "empty-to-number" }, hints: [{ level: 1, kind: "visual-cue", text: "Check whether any object remains." }, { level: 2, kind: "strategy", text: "The number word for none is zero." }], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, difficulty: guidedConcrete(0, 0) } }),
    assessedFoundationStep("independent", { id: "zero-independent", title: "How many in an empty collection?", prompt: "How many?", guidance: "Enter the quantity.", interaction: "question", representation: "objects", content: { zeroTask: "empty-to-number" }, hints: [{ level: 1, kind: "attention-cue", text: "An empty group has a known quantity." }], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, difficulty: independentVisual(0, 0) } }),
    assessedFoundationStep("transfer", { id: "zero-transfer-tray", title: "Match 0 to a tray", prompt: "A tray is labelled 0. Which group belongs on it?", guidance: "The label names the tray's quantity.", interaction: "select-answer", representation: "story", content: { story: "Choose the group for a tray labelled 0.", zeroTask: "symbol-to-group" }, hints: [{ level: 1, kind: "attention-cue", text: "Zero names a group with no objects." }], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, responseMode: "choice", difficulty: transferContext(0, 2) } }),
    { id: "zero-reflect", phase: "review", purpose: "reflect", title: "Keep zero and unknown apart", prompt: "What does zero tell us?", guidance: "Think about an empty but known collection.", interaction: "reflection", representation: "number-words", content: { reveal: "Zero is a number that names an empty quantity. A question mark means the value is unknown." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "zero-consolidate-independent", title: "Name another empty group", prompt: "How many objects are here?", guidance: "Enter the known quantity.", interaction: "question", representation: "objects", content: { zeroTask: "empty-to-number" }, hints: [{ level: 1, kind: "attention-cue", text: "No objects means zero objects." }], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, difficulty: independentVisual(0, 0) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "zero-consolidate-transfer", title: "Choose a group for 0", prompt: "A box card shows 0. Which group matches?", guidance: "Match the numeral to an empty quantity.", interaction: "select-answer", representation: "story", content: { story: "Choose the collection for a box card marked 0.", zeroTask: "symbol-to-group" }, hints: [{ level: 1, kind: "attention-cue", text: "Look for the empty group." }], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, responseMode: "choice", difficulty: transferContext(0, 2) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "zero-remediation", title: "Separate zero from unknown", prompt: "Which statement is true?", guidance: "Zero is a known number; a question mark leaves a value open.", interaction: "select-answer", representation: "numerals", content: { choices: [{ value: "known", label: "0 means the known quantity is none" }, { value: "unknown", label: "0 means the quantity is unknown" }], expectedAnswer: "known" }, hints: [{ level: 1, kind: "attention-cue", text: "A question mark, not zero, marks a missing value." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(0, 0), correctFeedback: "Right. Zero is a known number.", retryFeedback: "Unknown is written with a blank or question mark. Zero specifically names none.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "zero-delayed-review", title: "Choose the symbol for zero", prompt: "Which numeral is {numberWord}?", guidance: "Match the number name to its symbol.", interaction: "select-answer", representation: "story", content: { story: "Choose a numeral for an empty-bin label.", zeroTask: "word-to-symbol" }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...zeroAssessment, responseMode: "choice", difficulty: transferContext(0, 3) } }),
};
