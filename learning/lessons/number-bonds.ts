import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "number-bond-diagram-roles";
const bondAssessment = {
  generatorId: "number-bond-recognition-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "You read the whole-and-parts relationship in the bond.",
  retryFeedback: "Find the whole first, then trace its two branches to the parts.",
  misconceptionId,
};

export const numberBondsLesson: Lesson = {
  id: "lesson-number-bonds",
  skillId: "skill-number-bonds",
  title: "Read and build number bonds",
  summary: "Use a connected diagram to show one whole and its two known parts.",
  objective: "Identify the whole and parts and match complete relationships to number bonds.",
  languageLevel: "minimal",
  initialSeed: 5801,
  steps: [
    { id: "bonds-build-objects", phase: "touch", purpose: "discover", title: "Build the parts first", prompt: "Move the seven objects into two parts.", guidance: "The diagram comes after the relationship.", interaction: "part-whole-builder", representation: "objects", content: { total: 7, groupA: 5, groupB: 2, reveal: "The two parts join to make one whole of seven." }, hints: [{ level: 1, kind: "visual-cue", text: "Keep every object inside one of the parts." }], misconceptionIds: [] },
    { id: "bonds-explain-diagram", phase: "explain", purpose: "teach", title: "The branches show belonging", prompt: "The top circle is the whole. Its branches lead to two parts.", guidance: "Read the roles, not just the shape.", interaction: "explanation", representation: "number-bond", content: { numberBond: { whole: 7, partA: 5, partB: 2, showLabels: true }, explanation: { body: "This bond records that five and two are parts of the whole seven.", highlight: "Every value is already known; the diagram records their relationship." } }, hints: [], misconceptionIds: [] },
    { id: "bonds-worked-eight", phase: "explain", purpose: "teach", title: "Read a complete bond", prompt: "Read the whole first, then both parts.", guidance: "Nothing is missing in this bond.", interaction: "worked-example", representation: "number-bond", content: { numberBond: { whole: 8, partA: 3, partB: 5, showLabels: true }, workedExample: { problem: "What does this complete number bond show?", lines: [{ label: "Whole", body: "Eight is in the whole circle." }, { label: "Parts", body: "Three and five are in the two part circles." }, { label: "Relationship", body: "Both branches connect the parts to the whole." }], conclusion: "The bond shows the already-known relationship: 3 and 5 make 8." } }, hints: [], misconceptionIds: [] },
    assessedFoundationStep("guided", { id: "bonds-guided", title: "Identify the whole", prompt: "Which number is the whole?", guidance: "Look for the circle above both branches.", interaction: "select-answer", representation: "number-bond", content: { numberBondTask: "identify-whole" }, hints: [{ level: 1, kind: "visual-cue", text: "Trace both branches toward the whole." }, { level: 2, kind: "strategy", text: "The two part circles belong to one whole circle." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: guidedConcrete(4, 8) } }),
    assessedFoundationStep("independent", { id: "bonds-independent", title: "Identify both parts", prompt: "Which two numbers are the parts?", guidance: "Use the positions and branches in the complete bond.", interaction: "select-answer", representation: "number-bond", content: { numberBondTask: "identify-parts" }, hints: [{ level: 1, kind: "attention-cue", text: "The part circles are connected below the whole." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(5, 10) } }),
    assessedFoundationStep("transfer", { id: "bonds-transfer-containers", title: "Match a relationship", prompt: "A red box has {groupA} counters and a green box has {groupB}. Together there are {total}. Which bond shows this?", guidance: "Match the complete whole and both complete parts.", interaction: "select-answer", representation: "story", content: { story: "Two boxes are parts of one complete collection.", numberBondTask: "match-objects" }, hints: [{ level: 1, kind: "strategy", text: "Check the whole and both parts in each diagram." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: transferContext(5, 10) } }),
    { id: "bonds-reflect", phase: "review", purpose: "reflect", title: "Read the roles", prompt: "What does a number bond show?", guidance: "Name the whole and the two parts.", interaction: "reflection", representation: "number-bond", content: { reveal: "A number bond shows one whole connected to the two parts that make it." }, hints: [], misconceptionIds: [] },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", { id: "bonds-consolidate-independent", title: "Read another complete bond", prompt: "Which number is the whole?", guidance: "Follow the branches.", interaction: "select-answer", representation: "number-bond", content: { numberBondTask: "identify-whole" }, hints: [{ level: 1, kind: "attention-cue", text: "Find the circle connected to both parts." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(5, 10) } }),
    transferPractice: assessedFoundationStep("transfer", { id: "bonds-consolidate-transfer", title: "Match two containers", prompt: "One container has {groupA} items and another has {groupB}. The whole is {total}. Which bond records this?", guidance: "Every value is given; match its role.", interaction: "select-answer", representation: "story", content: { story: "Two containers make one complete collection.", numberBondTask: "match-objects" }, hints: [{ level: 1, kind: "strategy", text: "Check all three roles." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: transferContext(5, 10) } }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", { id: "bonds-remediation", title: "Choose the whole", prompt: "In this complete bond, which number is the whole?", guidance: "Use the diagram position and branches.", interaction: "select-answer", representation: "number-bond", content: { numberBondTask: "identify-whole" }, hints: [{ level: 1, kind: "attention-cue", text: "The whole is connected to both parts." }], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, evidenceQuality: "supporting", difficulty: guidedConcrete(4, 7) } }),
  },
  reviewStep: assessedFoundationStep("delayed-review", { id: "bonds-delayed-review", title: "Choose the complete bond", prompt: "The first group has {groupA} objects and the second has {groupB}. Their whole is {total}. Which bond matches?", guidance: "Match the complete relationship.", interaction: "select-answer", representation: "objects", content: { relationship: "combine", numberBondTask: "match-objects" }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...bondAssessment, difficulty: independentVisual(5, 10) } }),
};
