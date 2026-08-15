import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "numeral-symbol-is-quantity";
const matchingAssessment = {
  generatorId: "cardinality-collection-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "The numeral and the group name the same amount.",
  retryFeedback: "Count or see the group, then choose the numeral with that number name.",
  misconceptionId,
};

export const connectNumeralsQuantitiesLesson: Lesson = {
  id: "lesson-connect-numerals-quantities",
  skillId: "skill-connect-numerals-and-quantities",
  title: "Match written numbers to amounts",
  summary: "Connect object groups, dot patterns, and numerals.",
  objective: "Choose the numeral that names a shown amount.",
  languageLevel: "minimal",
  initialSeed: 5407,
  steps: [
    { id: "connect-notice-four", phase: "see", purpose: "discover", title: "One amount, two forms", prompt: "Look at four dots, then reveal their written number.", guidance: "The dots and numeral can name the same amount.", interaction: "notice", representation: "structured-dots", content: { quantity: 4, arrangement: "five-frame", reveal: "This group has four dots. The numeral 4 names that amount." }, hints: [], misconceptionIds: [] },
    { id: "connect-explain-name", phase: "explain", purpose: "teach", title: "A numeral names the group", prompt: "Objects show an amount. A numeral writes its number name.", guidance: "Move between the group, the spoken name, and the symbol.", interaction: "explanation", representation: "objects", content: { quantity: 5, arrangement: "five-frame", explanation: { body: "Five objects, the word five, and the numeral 5 all point to the same number.", highlight: "The forms look different, but the amount agrees." } }, hints: [], misconceptionIds: [] },
    { id: "connect-worked-six", phase: "explain", purpose: "teach", title: "Match a group carefully", prompt: "Find the written number for six dots.", guidance: "Follow the path from amount to name to symbol.", interaction: "worked-example", representation: "structured-dots", content: { quantity: 6, arrangement: "five-frame", workedExample: { problem: "Which numeral matches this group?", lines: [{ label: "See", body: "The frame shows five dots and one more." }, { label: "Name", body: "Five and one more is six." }, { label: "Match", body: "The numeral 6 writes that number name." }], conclusion: "Choose 6 for a group of six." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "connect-guided", title: "Match the group", prompt: "Which numeral names this amount?", guidance: "Find how many, then choose its written symbol.", interaction: "select-answer", representation: "objects", content: { arrangement: "line" }, hints: [{ level: 1, kind: "visual-cue", text: "Touch or count each object once." }, { level: 2, kind: "strategy", text: "Say the final number name before looking at the choices." }], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: guidedConcrete(1, 6) } }),
    assessedFoundationStep("independent", { id: "connect-independent", title: "Match dots and numeral", prompt: "Which numeral names this amount?", guidance: "Use the structured dots.", interaction: "select-answer", representation: "structured-dots", content: { arrangement: "five-frame" }, hints: [{ level: 1, kind: "attention-cue", text: "Find a familiar part of the pattern first." }], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: independentVisual(1, 10) } }),
    assessedFoundationStep("transfer", { id: "connect-transfer-card", title: "Choose a label for a card", prompt: "A card shows {storyItems}. Which numeral should label it?", guidance: "Count the described marks, then choose their numeral.", interaction: "select-answer", representation: "story", content: { story: "A card needs a numeral label for its group of marks." }, hints: [{ level: 1, kind: "strategy", text: "Say how many marks, then find that numeral." }], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: transferContext(1, 10) } }),
    { id: "connect-reflect", phase: "review", purpose: "reflect", title: "Keep the connection", prompt: "How can objects and a numeral show the same number?", guidance: "Think about amount, name, and symbol.", interaction: "reflection", representation: "numerals", content: { reveal: "Count or see the amount, say its number name, and match the numeral that writes that name." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "connect-consolidate-independent", title: "Match another pattern", prompt: "Which numeral names this amount?", guidance: "See the whole pattern, then choose.", interaction: "select-answer", representation: "structured-dots", content: { arrangement: "five-frame" }, hints: [{ level: 1, kind: "visual-cue", text: "Use the filled row as a familiar part." }], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: independentVisual(1, 10) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "connect-consolidate-transfer", title: "Label a jar", prompt: "A jar contains {storyItems}. Which numeral belongs on its label?", guidance: "Count the described counters, then choose their numeral.", interaction: "select-answer", representation: "story", content: { story: "Choose a numeral label for the counters in a jar." }, hints: [{ level: 1, kind: "strategy", text: "Name the amount before choosing the symbol." }], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: transferContext(1, 10) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "connect-remediation", title: "Match meaning, not shape", prompt: "Why does the numeral 3 match three dots?", guidance: "Choose the answer about the amount.", interaction: "select-answer", representation: "structured-dots", content: { quantity: 3, arrangement: "five-frame", choices: [{ value: "amount", label: "Both name the number three" }, { value: "shape", label: "The dots look like the numeral" }], expectedAnswer: "amount" }, hints: [{ level: 1, kind: "attention-cue", text: "The dots can move and still be three." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(3, 3), correctFeedback: "Yes. The connection is the number, not the shape.", retryFeedback: "The dot shape can change. The amount still has the same numeral.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "connect-delayed-review", title: "Label a new group", prompt: "Which numeral names this group?", guidance: "Find the amount and match its symbol.", interaction: "select-answer", representation: "objects", content: { arrangement: "circle" }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...matchingAssessment, difficulty: independentVisual(1, 10) } }),
};
