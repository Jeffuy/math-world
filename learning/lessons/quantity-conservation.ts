import type { Lesson } from "@/learning/domain/types";
import { guidedConcrete, independentVisual, transferContext } from "@/learning/lessons/difficulty";
import { assessedFoundationStep } from "@/learning/lessons/foundation-journey";

const misconceptionId = "cardinality-spread-means-more";
const conservationAssessment = {
  generatorId: "quantity-conservation-v1",
  responseMode: "choice" as const,
  evidenceQuality: "direct" as const,
  correctFeedback: "Yes. The same objects moved, so the amount stayed the same.",
  retryFeedback: "Follow the objects through the move. None entered or left.",
  misconceptionId,
  requiresInteractionBeforeResponse: true,
};

export const quantityConservationLesson: Lesson = {
  id: "lesson-quantity-conservation",
  skillId: "skill-quantity-conservation",
  title: "Keep the amount when objects move",
  summary: "See that moving the same objects does not change how many there are.",
  objective: "Decide whether an amount changed after the same objects moved.",
  languageLevel: "minimal",
  initialSeed: 5101,
  steps: [
    {
      id: "conservation-move-five", phase: "touch", purpose: "discover", title: "Spread the same objects", prompt: "Move the five objects farther apart.", guidance: "Watch whether any object enters or leaves.", interaction: "rearrange", representation: "objects",
      content: { quantity: 5, arrangement: "five-frame", alternateArrangement: "scattered", reveal: "The spaces changed. The five objects did not." },
      hints: [{ level: 1, kind: "attention-cue", text: "Follow each object instead of looking at the empty space." }], misconceptionIds: [misconceptionId],
    },
    {
      id: "conservation-explain-identity", phase: "explain", purpose: "teach", title: "Moving is not adding", prompt: "The same objects can take a new shape.", guidance: "Notice what would have to happen for the amount to change.", interaction: "explanation", representation: "objects",
      content: { quantity: 5, arrangement: "circle", explanation: { body: "An amount changes only when an object is added or taken away.", highlight: "Moving or spacing the same objects keeps the amount." } }, hints: [], misconceptionIds: [],
    },
    {
      id: "conservation-worked-six", phase: "explain", purpose: "teach", title: "Check the move", prompt: "Six objects change from a row to a circle.", guidance: "Follow the short check.", interaction: "worked-example", representation: "objects",
      content: { quantity: 6, arrangement: "line", workedExample: { problem: "Did the amount change?", lines: [{ label: "Before", body: "There are six objects in the row." }, { label: "Move", body: "Each object moves into the circle." }, { label: "After", body: "The same six objects are still present." }], conclusion: "The arrangement changed, not the amount." } }, hints: [], misconceptionIds: [],
    },
    assessedFoundationStep("guided", {
      id: "conservation-guided", title: "Predict after a move", prompt: "These objects will spread out. What happens to the amount?", guidance: "Check whether anything was added or taken away.", interaction: "rearrange", representation: "objects", content: { arrangement: "line", alternateArrangement: "scattered" },
      hints: [{ level: 1, kind: "visual-cue", text: "Match each object before the move with itself after the move." }, { level: 2, kind: "strategy", text: "Ask whether the collection gained or lost an object." }], misconceptionIds: [misconceptionId],
      assessment: { ...conservationAssessment, difficulty: guidedConcrete(4, 7) },
    }),
    assessedFoundationStep("independent", {
      id: "conservation-independent", title: "Judge a new arrangement", prompt: "The same group changes shape. Is the amount the same, more, or fewer?", guidance: "Decide from the objects, not the space around them.", interaction: "rearrange", representation: "objects", content: { arrangement: "circle", alternateArrangement: "scattered" },
      hints: [{ level: 1, kind: "attention-cue", text: "Look for an object entering or leaving." }], misconceptionIds: [misconceptionId],
      assessment: { ...conservationAssessment, difficulty: independentVisual(4, 8) },
    }),
    assessedFoundationStep("transfer", {
      id: "conservation-transfer", title: "Use the idea with buttons", prompt: "A row of buttons is moved into a wide circle. What happens to the amount?", guidance: "The buttons move, but the set is not changed.", interaction: "rearrange", representation: "story", content: { story: "The same buttons are moved across a table.", arrangement: "line", alternateArrangement: "circle" },
      hints: [{ level: 1, kind: "strategy", text: "Imagine naming each button before and after the move." }], misconceptionIds: [misconceptionId],
      assessment: { ...conservationAssessment, difficulty: transferContext(5, 9) },
    }),
    {
      id: "conservation-reflect", phase: "review", purpose: "reflect", title: "Name what matters", prompt: "When can an amount change?", guidance: "Think about adding, taking away, and moving.", interaction: "reflection", representation: "objects", content: { reveal: "Adding or taking away can change an amount. Moving the same objects cannot." }, hints: [], misconceptionIds: [],
    },
  ],
  consolidationSteps: {
    independentPractice: assessedFoundationStep("independent", {
      id: "conservation-consolidate-independent", title: "Check another move", prompt: "The collection spreads out. What happens to the amount?", guidance: "Track the objects through the change.", interaction: "rearrange", representation: "objects", content: { arrangement: "five-frame", alternateArrangement: "scattered" }, hints: [{ level: 1, kind: "attention-cue", text: "No object disappears when it moves." }], misconceptionIds: [misconceptionId], assessment: { ...conservationAssessment, difficulty: independentVisual(4, 9) },
    }),
    transferPractice: assessedFoundationStep("transfer", {
      id: "conservation-consolidate-transfer", title: "Check moved tiles", prompt: "Tiles are moved from a close group into a long row. What happens to the amount?", guidance: "Use the same-object idea in this new setting.", interaction: "rearrange", representation: "story", content: { story: "The same tiles are rearranged.", arrangement: "circle", alternateArrangement: "line" }, hints: [{ level: 1, kind: "strategy", text: "Pair each tile before and after." }], misconceptionIds: [misconceptionId], assessment: { ...conservationAssessment, difficulty: transferContext(5, 10) },
    }),
    misconceptionRemediation: assessedFoundationStep("misconception-recovery", {
      id: "conservation-remediation", title: "Ignore the empty space", prompt: "Which change would really make the amount larger?", guidance: "Choose between moving an object and adding an object.", interaction: "select-answer", representation: "objects",
      content: { choices: [{ value: "move", label: "Spread the same objects out" }, { value: "add", label: "Put in one new object" }], expectedAnswer: "add" }, hints: [{ level: 1, kind: "attention-cue", text: "Empty space is not an object." }], misconceptionIds: [misconceptionId],
      assessment: { generatorId: "static-choice-v1", responseMode: "choice", evidenceQuality: "supporting", difficulty: independentVisual(3, 8), correctFeedback: "Adding a new object changes the amount. Moving does not.", retryFeedback: "Spreading changes space. Look for a new object.", misconceptionId },
    }),
  },
  reviewStep: assessedFoundationStep("delayed-review", {
    id: "conservation-delayed-review", title: "Does the amount stay?", prompt: "A dot pattern is rearranged. What happens to the amount?", guidance: "Use what you remember about the same objects.", interaction: "rearrange", representation: "structured-dots", content: { arrangement: "five-frame", alternateArrangement: "circle" }, hints: [], misconceptionIds: [misconceptionId], assessment: { ...conservationAssessment, difficulty: independentVisual(4, 9) },
  }),
};
