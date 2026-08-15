import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "part-whole-parts-change-total";
const buildAssessment = {
  generatorId: "part-whole-build-v1",
  responseMode: "part-whole-build" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You built the same whole with a different pair of parts.",
  retryFeedback: "Keep the whole fixed and move a counter to make a new pair.",
  misconceptionId,
};

export const equivalentDecompositionsLesson: Lesson = {
  id: "lesson-equivalent-decompositions",
  skillId: "skill-equivalent-decompositions",
  title: "Find different parts for the same whole",
  summary: "Build one number from several pairs of parts.",
  objective: "Construct more than one pair of parts for the same whole.",
  languageLevel: "minimal",
  initialSeed: 5701,
  steps: [
    { id: "equivalent-move-seven", phase: "touch", purpose: "discover", title: "Keep seven, change the parts", prompt: "Move one object between the parts.", guidance: "Watch the whole while the two parts change.", interaction: "part-whole-builder", representation: "part-whole", content: { total: 7, groupA: 5, groupB: 2, reveal: "Five and two make seven. Four and three make seven too." }, hints: [{ level: 1, kind: "visual-cue", text: "The moved object stays inside the whole." }], misconceptionIds: [misconceptionId] },
    { id: "equivalent-explain-pairs", phase: "explain", purpose: "teach", title: "Different pairs can agree", prompt: "A whole can have more than one split.", guidance: "Both parts must still join to the same whole.", interaction: "explanation", representation: "part-whole", content: { total: 7, groupA: 4, groupB: 3, explanation: { body: "Seven can be five and two, four and three, or six and one.", highlight: "The pairs differ. Their whole is equal." } }, hints: [], misconceptionIds: [] },
    { id: "equivalent-worked-eight", phase: "explain", purpose: "teach", title: "Make a second split", prompt: "Change 5 and 3 without changing eight.", guidance: "Follow one counter through the move.", interaction: "worked-example", representation: "part-whole", content: { total: 8, groupA: 5, groupB: 3, workedExample: { problem: "Find another pair for eight.", lines: [{ label: "Start", body: "Five and three make eight." }, { label: "Move", body: "Move one counter from the first part to the second." }, { label: "Check", body: "Four and four also make eight." }], conclusion: "These are different splits of the same whole." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "equivalent-guided", title: "Build a new split", prompt: "Build the whole with parts different from the example.", guidance: "Move a counter, then check both parts together.", interaction: "part-whole-builder", representation: "part-whole", content: { groupA: 4, requireDifferentDecomposition: true }, hints: [{ level: 1, kind: "visual-cue", text: "Move at least one counter to the other part." }, { level: 2, kind: "strategy", text: "Add the new parts to check the whole." }], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: guidedConcrete(6, 8) } }),
    assessedFoundationStep("independent", { id: "equivalent-independent", title: "Construct another pair", prompt: "Make the same whole with a pair different from the example.", guidance: "Both parts must be non-empty.", interaction: "part-whole-builder", representation: "part-whole", content: { groupA: 5, requireDifferentDecomposition: true }, hints: [{ level: 1, kind: "attention-cue", text: "The whole label must not change." }], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: independentVisual(7, 10) } }),
    assessedFoundationStep("transfer", { id: "equivalent-transfer-teams", title: "Split a team another way", prompt: "A team has {total} people. Build two non-empty groups different from the shown split.", guidance: "The two groups must still include everyone.", interaction: "part-whole-builder", representation: "story", content: { story: "Divide one team into two groups.", groupA: 5, requireDifferentDecomposition: true }, hints: [{ level: 1, kind: "strategy", text: "Move one person from one group to the other." }], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: transferContext(7, 11) } }),
    { id: "equivalent-reflect", phase: "review", purpose: "reflect", title: "Say what is equal", prompt: "What agrees when two splits are different?", guidance: "Compare the parts and the whole.", interaction: "reflection", representation: "part-whole", content: { reveal: "The individual parts differ, but each pair joins to make the same whole." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "equivalent-consolidate-independent", title: "Find another split", prompt: "Build a pair different from the example for this whole.", guidance: "Move counters and check the total.", interaction: "part-whole-builder", representation: "part-whole", content: { groupA: 4, requireDifferentDecomposition: true }, hints: [{ level: 1, kind: "attention-cue", text: "Change both part labels by moving one counter." }], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: independentVisual(7, 11) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "equivalent-consolidate-transfer", title: "Split a tray another way", prompt: "A tray holds {total} items. Build a new two-part split.", guidance: "Keep every item in one of the two parts.", interaction: "part-whole-builder", representation: "story", content: { story: "Organise all the items into two non-empty sections.", groupA: 5, requireDifferentDecomposition: true }, hints: [{ level: 1, kind: "strategy", text: "Move one item and recount both sections together." }], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: transferContext(7, 12) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "equivalent-remediation", title: "Keep the whole fixed", prompt: "Which pair is another split of seven?", guidance: "Join each pair and check its whole.", interaction: "select-answer", representation: "equation", content: { choices: [{ value: "four-three", label: "4 and 3" }, { value: "four-two", label: "4 and 2" }], expectedAnswer: "four-three" }, hints: [{ level: 1, kind: "strategy", text: "Add each pair." }], misconceptionIds: [misconceptionId], assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(6, 7), correctFeedback: "Four and three make the same whole of seven.", retryFeedback: "Four and two make six, so the whole changed.", misconceptionId } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "equivalent-delayed-review", title: "Build an equal split again", prompt: "Construct a different pair for the shown whole.", guidance: "Check that your new parts still make the whole.", interaction: "part-whole-builder", representation: "equation", content: { groupA: 4, requireDifferentDecomposition: true }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...buildAssessment, difficulty: independentVisual(7, 12) } }),
};
