import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "equality-answer-next";
const equalityAssessment = {
  generatorId: "equality-comparison-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You checked that both sides have the same value.",
  retryFeedback: "Find the value on each side separately, then compare them.",
  misconceptionId,
};

export const equalityLesson: Lesson = {
  id: "lesson-understand-equality",
  skillId: "skill-equality",
  title: "Understand the equals sign",
  summary: "Use the equals sign when two sides have the same value.",
  objective: "Recognise equality in groups, numbers, and familiar ways of making a whole.",
  languageLevel: "minimal",
  initialSeed: 6203,
  steps: [
    { id: "equality-see-same", phase: "see", purpose: "discover", title: "See the same amount two ways", prompt: "Four objects can stay together or be seen as two and two.", guidance: "Compare the value, not the layout.", interaction: "notice", representation: "objects", content: { groupA: 2, groupB: 2, relationship: "combine", equation: "2 + 2 has the same value as 4", reveal: "Both views have a value of four." }, hints: [], misconceptionIds: [] },
    { id: "equality-explain-sign", phase: "explain", purpose: "teach", title: "Equals means same value", prompt: "The equals sign connects two sides with the same value.", guidance: "Read = as 'has the same value as'.", interaction: "explanation", representation: "equation", content: { equation: "4 = 4", explanation: { body: "Four has the same value as four.", expression: "4 = 4", highlight: "The equals sign describes a relationship; it does not mean 'answer next'." } }, hints: [], misconceptionIds: [] },
    { id: "equality-worked-reversed", phase: "explain", purpose: "teach", title: "Either side may look different", prompt: "An expression may appear on either side.", guidance: "Compare values in both directions.", interaction: "worked-example", representation: "equation", content: { equation: "4 = 2 + 2", workedExample: { problem: "Is 4 = 2 + 2 true?", lines: [{ label: "Left", body: "The left side has value four." }, { label: "Right", body: "Two and two also have value four." }, { label: "Compare", body: "Both sides have the same value." }], conclusion: "4 = 2 + 2 is true even though the single number is on the left." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "equality-guided", title: "Compare two groups", prompt: "Do these groups show the same amount?", guidance: "Pair or count both groups.", interaction: "select-answer", representation: "objects", content: { equalityForm: "objects" }, hints: [{ level: 1, kind: "visual-cue", text: "Match one object from the first group to one in the second." }, { level: 2, kind: "strategy", text: "Equal groups have no leftovers." }], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: guidedConcrete(2, 5) } }),
    assessedFoundationStep("independent", { id: "equality-independent", title: "Check a numeral equality", prompt: "Does this statement show the same value on both sides?", guidance: "Read the equals sign as 'has the same value as'.", interaction: "select-answer", representation: "numerals", content: { equalityForm: "same-number" }, hints: [{ level: 1, kind: "attention-cue", text: "Compare the number on the left with the number on the right." }], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: independentVisual(2, 6) } }),
    assessedFoundationStep("transfer", { id: "equality-transfer-whole-parts", title: "Check a whole and its parts", prompt: "Do both sides have the same value?", guidance: "Use the familiar complete part-whole relationship.", interaction: "select-answer", representation: "equation", content: { equalityForm: "whole-and-parts" }, hints: [{ level: 1, kind: "strategy", text: "Join the two small parts, then compare with the whole." }], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: independentVisual(3, 6) } }),
    { id: "equality-reflect", phase: "review", purpose: "reflect", title: "Say what equals means", prompt: "What does the equals sign tell us?", guidance: "Do not use the words 'answer comes next'.", interaction: "reflection", representation: "equation", content: { reveal: "The equals sign says the two sides have the same value." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "equality-consolidate-independent", title: "Compare two fresh groups", prompt: "Do these show the same amount?", guidance: "Compare their values.", interaction: "select-answer", representation: "objects", content: { equalityForm: "objects" }, hints: [{ level: 1, kind: "attention-cue", text: "Look for a leftover object." }], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: independentVisual(2, 6) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "equality-consolidate-transfer", title: "Check an expression on each side", prompt: "Do both sides have the same value?", guidance: "Find each side's value before comparing.", interaction: "select-answer", representation: "equation", content: { equalityForm: "equivalent-parts" }, hints: [{ level: 1, kind: "strategy", text: "Use the complete small sums you already know." }], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: independentVisual(3, 6) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "equality-remediation", title: "Read equality in either direction", prompt: "Is 4 = 2 + 2 a true equality?", guidance: "The single number does not have to be on the right.", interaction: "select-answer", representation: "equation", content: { equation: "4 = 2 + 2", choices: [{ value: "yes", label: "Yes, both sides have value 4" }, { value: "no", label: "No, the answer must come after =" }], expectedAnswer: "yes" }, hints: [{ level: 1, kind: "strategy", text: "Find the value of two plus two." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(2, 4), correctFeedback: "Yes. Equality works in either direction.", retryFeedback: "The equals sign compares values. It does not point toward an answer.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "equality-delayed-review", title: "Remember same value", prompt: "Do these two expressions have the same value?", guidance: "Check each complete small sum.", interaction: "select-answer", representation: "equation", content: { equalityForm: "equivalent-parts" }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...equalityAssessment, difficulty: independentVisual(3, 6) } }),
};
