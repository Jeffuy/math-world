import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "numeral-symbol-is-quantity";
const recognitionAssessment = {
  generatorId: "numeral-recognition-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You recognised the written number.",
  retryFeedback: "Say the number names slowly and look again at the symbol.",
  misconceptionId,
};

export const recogniseNumeralsLesson: Lesson = {
  id: "lesson-recognise-numerals",
  skillId: "skill-recognise-numerals",
  title: "Recognise written numbers",
  summary: "Learn the symbols used to write number names.",
  objective: "Identify written numerals from zero to ten.",
  languageLevel: "minimal",
  initialSeed: 5209,
  steps: [
    { id: "numerals-notice-three", phase: "see", purpose: "discover", title: "Meet a written number", prompt: "This symbol is read as three.", guidance: "Look at its shape and say its name.", interaction: "notice", representation: "numerals", content: { quantity: 3, reveal: "The numeral 3 is a written name for the number three." }, hints: [], misconceptionIds: [] },
    { id: "numerals-explain-symbol", phase: "explain", purpose: "teach", title: "A symbol can name a number", prompt: "A numeral is a mark we write.", guidance: "The symbol names a number; it is not a group of objects.", interaction: "explanation", representation: "numerals", content: { quantity: 5, explanation: { body: "We read the numeral 5 as five.", highlight: "Numerals let us write number names quickly." } }, hints: [], misconceptionIds: [] },
    { id: "numerals-worked-seven", phase: "explain", purpose: "teach", title: "Read one carefully", prompt: "Use shape and name together.", guidance: "Follow the example.", interaction: "worked-example", representation: "numerals", content: { quantity: 7, workedExample: { problem: "Which number is written?", lines: [{ label: "Look", body: "Notice the numeral's straight top and slanting line." }, { label: "Name", body: "This symbol is read as seven." }, { label: "Write", body: "We write the number name with the numeral 7." }], conclusion: "The written symbol 7 names seven." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "numerals-guided", title: "Choose the numeral", prompt: "Which numeral is {quantity}?", guidance: "Say the number name, then choose its symbol.", interaction: "select-answer", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Read each choice aloud." }, { level: 2, kind: "strategy", text: "Picture how you would write the number name." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: guidedConcrete(0, 6) } }),
    assessedFoundationStep("independent", { id: "numerals-independent", title: "Read a written number", prompt: "Which numeral is {quantity}?", guidance: "Choose the matching written symbol.", interaction: "select-answer", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Compare the shapes one at a time." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: independentVisual(0, 10) } }),
    assessedFoundationStep("transfer", { id: "numerals-transfer-locker", title: "Read a locker number", prompt: "A locker is labelled {quantity}. Which number is on it?", guidance: "The label is a numeral used as a name.", interaction: "select-answer", representation: "story", content: { story: "A single numeral is printed on a locker door." }, hints: [{ level: 1, kind: "attention-cue", text: "Read the printed symbol exactly as you would on paper." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) } }),
    { id: "numerals-reflect", phase: "review", purpose: "reflect", title: "Keep symbol and name together", prompt: "What does a numeral do?", guidance: "Think about the mark and the number name.", interaction: "reflection", representation: "numerals", content: { reveal: "A numeral is a written symbol that names a number." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "numerals-consolidate-independent", title: "Recognise another numeral", prompt: "Which numeral is {quantity}?", guidance: "Read and choose.", interaction: "select-answer", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Say the number name before choosing." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: independentVisual(0, 10) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "numerals-consolidate-transfer", title: "Read a bus number", prompt: "A bus sign shows {quantity}. Which number is it?", guidance: "Read the symbol on the sign.", interaction: "select-answer", representation: "story", content: { story: "A route sign shows one written number." }, hints: [{ level: 1, kind: "attention-cue", text: "The setting changed, but the numeral did not." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "numerals-remediation", title: "Choose what the symbol does", prompt: "What does the numeral 4 do?", guidance: "Separate the written mark from a group of four objects.", interaction: "select-answer", representation: "numerals", content: { quantity: 4, choices: [{ value: "name", label: "It is a written name for four" }, { value: "objects", label: "It is four objects" }], expectedAnswer: "name" }, hints: [{ level: 1, kind: "attention-cue", text: "A printed mark is not a collection." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(4, 4), correctFeedback: "Right. The numeral names the number four.", retryFeedback: "The mark stands for the number; it is not the objects.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "numerals-delayed-review", title: "Read the sign", prompt: "A room sign shows {quantity}. Which number is written?", guidance: "Use the symbol's name.", interaction: "select-answer", representation: "story", content: { story: "A room door has one numeral on it." }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) } }),
};
