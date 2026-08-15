import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "numeral-symbol-is-quantity";
const numeralPairs = [
  "zero", "one", "two", "three", "four", "five",
  "six", "seven", "eight", "nine", "ten",
].map((numberWord, numeral) => ({ numeral, numberWord }));
const recognitionAssessment = {
  generatorId: "numeral-recognition-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You matched the number name to its written symbol.",
  retryFeedback: "Say the number name, then compare the symbol shapes again.",
  misconceptionId,
};

export const recogniseNumeralsLesson: Lesson = {
  id: "lesson-recognise-numerals",
  skillId: "skill-recognise-numerals",
  title: "Recognise written numbers",
  summary: "Match number names with the symbols used to write them.",
  objective: "Identify written numerals from zero to ten.",
  languageLevel: "minimal",
  initialSeed: 5209,
  steps: [
    {
      id: "numerals-gallery",
      phase: "see",
      purpose: "discover",
      title: "Meet the numerals",
      prompt: "Open three small groups of numeral-name pairs.",
      guidance: "Say each name while you look at its symbol.",
      interaction: "numeral-gallery",
      representation: "numerals",
      content: { numeralPairs },
      hints: [],
      misconceptionIds: [],
    },
    {
      id: "numerals-explain-symbol",
      phase: "explain",
      purpose: "teach",
      title: "A symbol can name a number",
      prompt: "A numeral is a mark we write.",
      guidance: "The mark names a number; it is not a group of objects.",
      interaction: "worked-example",
      representation: "numerals",
      content: { quantity: 5, workedExample: { problem: "Match the name five to its symbol.", lines: [{ label: "Say", body: "Say the number name five." }, { label: "Look", body: "Find the symbol with the familiar shape 5." }, { label: "Match", body: "The numeral 5 writes the name five." }], conclusion: "A number name can be spoken or written as a numeral." } },
      hints: [],
      misconceptionIds: [],
    },
    assessedFoundationStep("guided", {
      id: "numerals-guided", title: "Choose the named numeral", prompt: "Which numeral is {numberWord}?", guidance: "Say the name, then choose its symbol.", interaction: "select-answer", representation: "numerals", content: {},
      hints: [{ level: 1, kind: "attention-cue", text: "Read each choice aloud." }, { level: 2, kind: "strategy", text: "Picture how you would write the number name." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: guidedConcrete(0, 6) },
    }),
    assessedFoundationStep("independent", {
      id: "numerals-independent", title: "Match name and symbol", prompt: "Choose {numberWord}.", guidance: "Choose the matching written symbol.", interaction: "select-answer", representation: "numerals", content: {},
      hints: [{ level: 1, kind: "attention-cue", text: "Compare the shapes one at a time." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: independentVisual(0, 10) },
    }),
    assessedFoundationStep("transfer", {
      id: "numerals-transfer-locker", title: "Label a locker", prompt: "A locker needs the number name {numberWord}. Which numeral belongs on it?", guidance: "Choose the symbol for the spoken or written name.", interaction: "select-answer", representation: "story", content: { story: "Choose a numeral for a locker label." },
      hints: [{ level: 1, kind: "attention-cue", text: "The setting changed, but the name-symbol match did not." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) },
    }),
    { id: "numerals-reflect", phase: "review", purpose: "reflect", title: "Keep symbol and name together", prompt: "What does a numeral do?", guidance: "Think about the mark and the number name.", interaction: "reflection", representation: "numerals", content: { reveal: "A numeral is a written symbol that names a number." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "numerals-consolidate-independent", title: "Recognise another numeral", prompt: "Which numeral is {numberWord}?", guidance: "Read and choose.", interaction: "select-answer", representation: "numerals", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Say the number name before choosing." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: independentVisual(0, 10) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "numerals-consolidate-transfer", title: "Label a bus", prompt: "A bus route is named {numberWord}. Which numeral belongs on the sign?", guidance: "Match the name to its symbol.", interaction: "select-answer", representation: "story", content: { story: "Choose a numeral for a route sign." }, hints: [{ level: 1, kind: "attention-cue", text: "Say the route name before choosing." }], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "numerals-remediation", title: "Choose what the symbol does", prompt: "What does the numeral 4 do?", guidance: "Separate the written mark from a group of four objects.", interaction: "select-answer", representation: "numerals", content: { quantity: 4, choices: [{ value: "name", label: "It is a written name for four" }, { value: "objects", label: "It is four objects" }], expectedAnswer: "name" }, hints: [{ level: 1, kind: "attention-cue", text: "A printed mark is not a collection." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(4, 4), correctFeedback: "Right. The numeral names the number four.", retryFeedback: "The mark stands for the number; it is not the objects.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "numerals-delayed-review", title: "Choose a room label", prompt: "A room is named {numberWord}. Which numeral belongs on its sign?", guidance: "Use the number name.", interaction: "select-answer", representation: "story", content: { story: "Choose a numeral for a room sign." }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...recognitionAssessment, difficulty: transferContext(0, 10) } }),
};
