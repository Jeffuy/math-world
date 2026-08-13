import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "number-bond-diagram-roles";
const bondAssessment = {
  generatorId: "number-bond-missing-part-v1",
  responseMode: "numeric-input" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "That part completes the number bond.",
  retryFeedback: "Join the known part to your answer and check the whole.",
  misconceptionId,
};

export const numberBondsLesson: Lesson = {
  id: "lesson-number-bonds",
  skillId: "skill-number-bonds",
  title: "Read and build number bonds",
  summary: "Use a diagram to connect one whole with its two parts.",
  objective: "Translate between objects, parts, and a number-bond diagram.",
  languageLevel: "minimal",
  initialSeed: 5801,
  steps: [
    { id: "bonds-build-objects", phase: "touch", purpose: "discover", title: "Build the parts first", prompt: "Move the seven sparks into two parts.", guidance: "The diagram comes after the relationship.", interaction: "part-whole-builder", representation: "objects", content: { total: 7, groupA: 5, groupB: 2, reveal: "The two parts join to make one whole of seven." }, hints: [{ level: 1, kind: "visual-cue", text: "Keep every spark inside one of the parts." }], misconceptionIds: [] },
    { id: "bonds-explain-diagram", phase: "explain", purpose: "teach", title: "The circles record the relationship", prompt: "One circle is the whole. Two connected circles are its parts.", guidance: "Read the roles, not just the shape.", interaction: "explanation", representation: "part-whole", content: { total: 7, groupA: 5, groupB: 2, explanation: { body: "A number bond records that five and two join to make seven.", highlight: "Whole: 7. Parts: 5 and 2." } }, hints: [], misconceptionIds: [] },
    { id: "bonds-worked-eight", phase: "explain", purpose: "teach", title: "Read a number bond", prompt: "The whole is eight and one part is three.", guidance: "Find the other part from the relationship.", interaction: "worked-example", representation: "part-whole", content: { total: 8, groupA: 3, groupB: 5, workedExample: { problem: "What belongs in the other part circle?", lines: [{ label: "Whole", body: "Both parts together must make eight." }, { label: "Known part", body: "One part contains three." }, { label: "Complete", body: "Three and five make eight." }], conclusion: "The missing part is five." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "bonds-guided", title: "Complete the bond", prompt: "The whole is {total}. One part is {groupA}. What is the other part?", guidance: "Count on from the known part to the whole.", interaction: "question", representation: "part-whole", content: {}, hints: [{ level: 1, kind: "visual-cue", text: "Look at the whole circle first." }, { level: 2, kind: "strategy", text: "Find what joins the known part to make the whole." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: guidedConcrete(5, 8) } }),
    assessedFoundationStep("independent", { id: "bonds-independent", title: "Read the whole and parts", prompt: "What number completes this bond?", guidance: "Use the roles of the three circles.", interaction: "question", representation: "part-whole", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "The two lower parts must make the upper whole." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(6, 12) } }),
    assessedFoundationStep("transfer", { id: "bonds-transfer-containers", title: "Use a bond for two containers", prompt: "Two containers hold {total} counters. One has {groupA}. How many are in the other?", guidance: "Treat the containers as the two parts.", interaction: "question", representation: "story", content: { story: "Two containers together hold the whole group of counters." }, hints: [{ level: 1, kind: "strategy", text: "Known part plus other part must make the total." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: transferContext(6, 12) } }),
    { id: "bonds-reflect", phase: "review", purpose: "reflect", title: "Read the roles", prompt: "What does a number bond show?", guidance: "Name the whole and the two parts.", interaction: "reflection", representation: "part-whole", content: { reveal: "A number bond shows one whole connected to the two parts that make it." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "bonds-consolidate-independent", title: "Complete another bond", prompt: "What number belongs in the missing part?", guidance: "Join it to the known part and check the whole.", interaction: "question", representation: "part-whole", content: {}, hints: [{ level: 1, kind: "strategy", text: "Count on from the known part." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(6, 12) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "bonds-consolidate-transfer", title: "Split a collection between boxes", prompt: "Two boxes hold {total} items. One box has {groupA}. How many are in the other?", guidance: "Use one whole and two parts.", interaction: "question", representation: "story", content: { story: "Both boxes together contain the whole collection." }, hints: [{ level: 1, kind: "strategy", text: "Find what must join the known box amount." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: transferContext(6, 12) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "bonds-remediation", title: "Choose the whole", prompt: "In a bond with whole 7 and parts 4 and 3, which number is the whole?", guidance: "The whole is made by joining both parts.", interaction: "select-answer", representation: "part-whole", content: { total: 7, groupA: 4, groupB: 3, choices: [{ value: "7", label: "7" }, { value: "4", label: "4" }], expectedAnswer: "7" }, hints: [{ level: 1, kind: "attention-cue", text: "Join four and three." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(4, 7), correctFeedback: "Seven is the whole made by both parts.", retryFeedback: "Four is one part. Join it with three.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "bonds-delayed-review", title: "Complete the relationship", prompt: "Which number completes this part-whole equation?", guidance: "Use the same whole-and-parts meaning.", interaction: "question", representation: "equation", content: {}, hints: [], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(6, 12) } }),
};
