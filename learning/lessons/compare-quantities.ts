import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "quantity-comparison-spacing";
const comparisonAssessment = {
  generatorId: "quantity-comparison-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You compared the two amounts.",
  retryFeedback: "Pair the objects one by one and see which group has any left.",
  misconceptionId,
};

export const compareQuantitiesLesson: Lesson = {
  id: "lesson-compare-quantities",
  skillId: "skill-compare-quantities",
  title: "Compare amounts",
  summary: "Decide which group has more, fewer, or the same amount.",
  objective: "Compare two groups without being misled by spacing.",
  languageLevel: "minimal",
  initialSeed: 5303,
  steps: [
    { id: "compare-pair-groups", phase: "touch", purpose: "discover", title: "Match one with one", prompt: "Pair each object in the first group with one in the second.", guidance: "A leftover object shows which group has more.", interaction: "notice", representation: "objects", content: { groupA: 4, groupB: 3, relationship: "compare", reveal: "Three pairs match. One object in the first group is left, so that group has more." }, hints: [{ level: 1, kind: "visual-cue", text: "Start by making pairs." }], misconceptionIds: [] },
    { id: "compare-explain-words", phase: "explain", purpose: "teach", title: "Three useful comparison words", prompt: "Amounts can be more, fewer, or the same.", guidance: "The words describe how two groups relate.", interaction: "explanation", representation: "objects", content: { groupA: 4, groupB: 4, relationship: "compare", explanation: { body: "If every object has a partner, the groups have the same amount. A leftover shows more in one group and fewer in the other.", highlight: "Compare objects, not the space around them." } }, hints: [], misconceptionIds: [] },
    { id: "compare-worked-spread", phase: "explain", purpose: "teach", title: "Do not let spacing decide", prompt: "One group is spread out, but both groups contain five.", guidance: "Follow the pairing check.", interaction: "worked-example", representation: "objects", content: { groupA: 5, groupB: 5, relationship: "compare", workedExample: { problem: "Which group has more?", lines: [{ label: "Look", body: "The first group covers more space." }, { label: "Pair", body: "Each object still has one partner in the other group." }, { label: "Decide", body: "Neither group has an object left." }], conclusion: "The groups have the same amount." } }, hints: [], misconceptionIds: [misconceptionId] },
    assessedFoundationStep("guided", { id: "compare-guided", title: "Compare two groups", prompt: "How does the first group compare with the second?", guidance: "Make pairs or count both groups.", interaction: "select-answer", representation: "objects", content: {}, hints: [{ level: 1, kind: "visual-cue", text: "Match one object from each group." }, { level: 2, kind: "strategy", text: "If a group has leftovers, it has more." }], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: guidedConcrete(2, 6) } }),
    assessedFoundationStep("independent", { id: "compare-independent", title: "Decide more, fewer, or same", prompt: "How does the first group compare with the second?", guidance: "Use the amounts, not the width of each group.", interaction: "select-answer", representation: "objects", content: {}, hints: [{ level: 1, kind: "attention-cue", text: "Check for unmatched objects." }], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: independentVisual(2, 9) } }),
    assessedFoundationStep("transfer", { id: "compare-transfer-shelves", title: "Compare two shelves", prompt: "One shelf has {groupA} books. Another has {groupB}. How does the first amount compare with the second?", guidance: "Picture or count the books on each shelf.", interaction: "select-answer", representation: "story", content: { story: "Two shelves hold different groups of books." }, hints: [{ level: 1, kind: "strategy", text: "Compare the two numbers one at a time." }], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: transferContext(2, 10) } }),
    { id: "compare-reflect", phase: "review", purpose: "reflect", title: "Choose a reliable check", prompt: "What can you do when spacing is confusing?", guidance: "Think about pairing and counting.", interaction: "reflection", representation: "objects", content: { reveal: "Pair objects one to one or count both groups. Empty space does not count." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "compare-consolidate-independent", title: "Compare another pair", prompt: "How does the first group compare with the second?", guidance: "Check each amount.", interaction: "select-answer", representation: "objects", content: {}, hints: [{ level: 1, kind: "visual-cue", text: "Pair the groups from left to right." }], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: independentVisual(2, 10) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "compare-consolidate-transfer", title: "Compare two boxes", prompt: "A first box holds {groupA} tiles and a second holds {groupB}. How does the first amount compare?", guidance: "Use the numbers to compare the boxes.", interaction: "select-answer", representation: "story", content: { story: "Two boxes hold groups of tiles." }, hints: [{ level: 1, kind: "strategy", text: "The greater count means more objects." }], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: transferContext(2, 10) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "compare-remediation", title: "Choose the fair comparison", prompt: "Two groups cover different amounts of space. What should you compare?", guidance: "Choose a check that uses the objects.", interaction: "select-answer", representation: "objects", content: { choices: [{ value: "objects", label: "Pair or count the objects" }, { value: "space", label: "Choose the wider group" }], expectedAnswer: "objects" }, hints: [{ level: 1, kind: "attention-cue", text: "Space between objects is not part of the amount." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(3, 8), correctFeedback: "Objects give the fair comparison.", retryFeedback: "A group can be spread out without gaining anything.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "compare-delayed-review", title: "Compare two dot groups", prompt: "How does the first dot group compare with the second?", guidance: "Use pairing or counting.", interaction: "select-answer", representation: "structured-dots", content: {}, hints: [], misconceptionIds: [misconceptionId], assessment: { ...comparisonAssessment, difficulty: independentVisual(2, 10) } }),
};
