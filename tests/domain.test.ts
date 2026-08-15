import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonEnvironmentBackdrop } from "@/components/learning/lesson-environment";
import { LessonInteraction } from "@/components/learning/lesson-interactions";
import { TenUnit } from "@/components/learning/ten-unit";
import { CreatureGroup, CreatureMathDemo } from "@/components/world/math-creature";
import {
  lessonLandmarkAssetFor,
  mibbleAssetFor,
  pipAssetFor,
  supportingCharacterAssetFor,
} from "@/components/world/illustrated-assets";
import { arePrerequisitesMet, validateCurriculum } from "@/learning/curriculum/graph";
import { curriculumBranches, curriculumCatalog } from "@/learning/catalog";
import { searchCurriculum } from "@/learning/catalog/search";
import { validateCurriculumCatalog } from "@/learning/catalog/validate";
import { seedSkillById, seedSkills } from "@/learning/curriculum/seed";
import {
  countingWildsLessonEnvironments,
  resolveLessonEnvironment,
  validateLessonEnvironments,
} from "@/learning/environments/counting-wilds-lessons";
import {
  buildWorldLessonHref,
  buildWorldReturnHref,
  parseWorldLessonEntry,
} from "@/learning/environments/entry-context";
import {
  combineCreatureActors,
  creatureActorIds,
  increaseCreatureActors,
  regroupTenActors,
  splitCreatureActors,
} from "@/learning/environments/mathematical-actors";
import {
  environmentPresentationSafety,
  shouldUseCreatureActors,
} from "@/learning/environments/safety";
import type {
  Attempt,
  GeneratedExercise,
  LearnerProgress,
  LearnerResponse,
  Lesson,
  Skill,
  SkillState,
} from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import {
  correctChoiceIndex,
  hiddenValueLeaksInLabel,
  numberLineSubmissionIsDisabled,
  numericTargetLeaksInPrompt,
  partWholeSubmissionIsDisabled,
  responseControlIsDisabled,
} from "@/learning/exercises/assessment-integrity";
import { shouldHideBriefVisual } from "@/learning/exercises/brief-visual";
import { markedObjectIndexes, uniqueTouchedObjectIds } from "@/learning/exercises/touch-history";
import {
  adjustNumberLineValue,
  isDiscreteNumberLineValue,
  numberLineValues,
} from "@/learning/exercises/number-line";
import {
  objectGroupAccessibleLabel,
  presentedMathValue,
  resolveExercisePresentation,
} from "@/learning/exercises/presentation";
import {
  normalizeNumericInput,
  validateResponse,
} from "@/learning/exercises/validation";
import { seedLessonById, seedLessons } from "@/learning/lessons/seed";
import {
  skillTeachingSpecifications,
  validateTeachingSpecifications,
} from "@/learning/lessons/specifications";
import { validateLessons } from "@/learning/lessons/validate";
import {
  validateBeginnerUiCopy,
  validateLessonLanguage,
} from "@/learning/language/validation";
import { isEvidenceProfileEligible } from "@/learning/mastery/evidence-eligibility";
import {
  createInitialSkillState,
  masteryStatusAt,
  updateMastery,
} from "@/learning/mastery/update-mastery";
import { MAX_XP_PER_EXERCISE } from "@/learning/progress/rewards";
import {
  applyPlacementResponse,
  beginFoundationPlacement,
  placementChallengeAt,
  placementChallengeCount,
} from "@/learning/placement/foundation-placement";
import {
  applyExerciseAttempt,
  completeLessonStep,
  getLessonSession,
  nextExerciseSeed,
  retireAttemptedExercise,
} from "@/learning/sessions/exercise-session";
import {
  findRepeatedMisconception,
  selectNextActivity,
} from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  CURRENT_PROGRESS_SCHEMA_VERSION,
  GUEST_PROGRESS_KEY,
  LEGACY_GUEST_PROGRESS_KEY,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";
import { countingWilds } from "@/learning/worlds/counting-wilds";
import {
  loadWorldPosition,
  saveWorldPosition,
  WORLD_POSITION_KEY,
} from "@/learning/worlds/position";
import {
  buildWorldPaths,
  buildWorldStageViews,
  validateWorldDefinition,
  worldLessonActivity,
  worldPathWasNewlyOpened,
  worldStageTopology,
} from "@/learning/worlds/world-graph";

const subitizingLesson = seedLessonById.get("lesson-see-small-quantities")!;
const subitizingSkill = seedSkillById.get(subitizingLesson.skillId)!;
const guidedStep = subitizingLesson.steps.find((step) => step.id === "subitize-guided")!;
const guidedExercise = generateExerciseForStep(
  subitizingLesson,
  guidedStep,
  subitizingLesson.initialSeed,
);
const foundations = [
  "skill-subitize-small-quantities",
  "skill-one-to-one-correspondence",
  "skill-stable-counting-order",
] as const;
const newLessonIds = [
  "lesson-quantity-conservation",
  "lesson-recognise-numerals",
  "lesson-compare-quantities",
  "lesson-connect-numerals-quantities",
  "lesson-order-numbers",
  "lesson-number-line-intuition",
  "lesson-equivalent-decompositions",
  "lesson-number-bonds",
  "lesson-understand-zero",
  "lesson-understand-equality",
  "lesson-missing-parts",
  "lesson-addition-increasing",
  "lesson-groups-of-ten",
] as const;
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

function learnerUiSources(directory: string): Array<{ path: string; source: string }> {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return learnerUiSources(path);
    return entry.name.endsWith(".tsx") ? [{ path, source: readFileSync(path, "utf8") }] : [];
  });
}

function responseFor(exercise: GeneratedExercise): LearnerResponse {
  switch (exercise.response.mode) {
    case "choice":
      return { mode: "choice", value: exercise.response.expectedValue };
    case "numeric-input":
      return {
        mode: "numeric-input",
        value: String(exercise.response.expectedValue),
        ...(exercise.payload.briefVisual ? { visualMode: "brief" as const } : {}),
      };
    case "touch-sequence":
      return { mode: "touch-sequence", touchHistory: exercise.response.targetIds };
    case "ordered-sequence":
      return { mode: "ordered-sequence", values: exercise.response.expectedSequence };
    case "part-whole-build": {
      for (let partA = exercise.response.minimumPart; partA < exercise.response.whole; partA += 1) {
        const partB = exercise.response.whole - partA;
        const response: LearnerResponse = { mode: "part-whole-build", partA, partB };
        if (validateResponse(exercise, response).isCorrect) return response;
      }
      throw new Error("No valid part-whole response generated");
    }
    case "ten-unit-build":
      return { mode: "ten-unit-build", onesInUnit: exercise.response.onesPerUnit };
    case "number-line-placement":
      return { mode: "number-line-placement", value: exercise.response.targetValue };
  }
}

function createAttempt(overrides: Partial<Attempt> = {}): Attempt {
  const response: LearnerResponse = { mode: "numeric-input", value: "5" };
  return {
    id: "attempt-1",
    exerciseId: "exercise-1",
    skillId: subitizingSkill.id,
    response,
    validation: {
      isCorrect: true,
      normalizedResponse: response,
      feedback: "Correct",
    },
    evidenceType: "independent",
    evidenceQuality: "direct",
    representation: "objects",
    hintsUsed: 0,
    strongestHintLevel: 0,
    earnedXp: 10,
    attemptedAt: "2026-08-11T12:00:00.000Z",
    ...overrides,
  };
}

function createProficientState(
  skillId: string,
  reviewDueAt = "2026-08-14T12:00:00.000Z",
): SkillState {
  const initial = createInitialSkillState(skillId);
  return {
    ...initial,
    masteryScore: 0.88,
    successfulAttempts: 5,
    totalAttempts: 5,
    evidenceByType: {
      ...initial.evidenceByType,
      guided: { successfulAttempts: 2, totalAttempts: 2 },
      independent: { successfulAttempts: 2, totalAttempts: 2 },
      transfer: { successfulAttempts: 1, totalAttempts: 1 },
    },
    status: "proficient",
    lastPracticedAt: "2026-08-11T12:00:00.000Z",
    proficientAt: "2026-08-11T12:00:00.000Z",
    reviewDueAt,
  };
}

function submitGuided(
  progress: LearnerProgress,
  response: LearnerResponse,
  attemptNumber: number,
) {
  return applyExerciseAttempt({
    progress,
    lessonId: subitizingLesson.id,
    initialSeed: subitizingLesson.initialSeed,
    exercise: guidedExercise,
    skill: subitizingSkill,
    response,
    validation: validateResponse(guidedExercise, response),
    evidenceType: guidedStep.assessment!.evidenceType,
    representation: guidedStep.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: `attempt-${attemptNumber}`,
    attemptedAt: `2026-08-11T12:00:0${attemptNumber}.000Z`,
  });
}

function createMemoryStorage() {
  const memory = new Map<string, string>();
  return {
    memory,
    storage: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => void memory.set(key, value),
    },
  };
}

test("the curriculum is a valid graph with parallel counting foundations", () => {
  assert.deepEqual(validateCurriculum(seedSkills), { isValid: true, errors: [] });
  assert.equal(seedSkills.length, 25);
  const cardinality = seedSkillById.get("skill-cardinality")!;
  assert.deepEqual(cardinality.prerequisites.map((entry) => entry.skillId), foundations);
  assert.ok(foundations.every((id) => seedSkillById.get(id)!.prerequisites.length === 0));
  const ready = Object.fromEntries(foundations.map((id) => [id, createProficientState(id)]));
  assert.equal(arePrerequisitesMet(cardinality, ready), true);
  assert.equal(
    arePrerequisitesMet(cardinality, {
      ...ready,
      [foundations[0]]: { ...ready[foundations[0]]!, status: "learning" },
    }),
    false,
  );
});

test("curriculum validation catches missing references, duplicate edges, and cycles", () => {
  const skill = subitizingSkill;
  const invalid: Skill[] = [
    { ...skill, id: "a", prerequisites: [{ skillId: "b", requiredMastery: 0.8 }] },
    { ...skill, id: "b", prerequisites: [{ skillId: "a", requiredMastery: 0.8 }] },
    {
      ...skill,
      id: "c",
      prerequisites: [
        { skillId: "missing", requiredMastery: 0.8 },
        { skillId: "missing", requiredMastery: 0.8 },
      ],
    },
  ];
  const validation = validateCurriculum(invalid);
  assert.equal(validation.isValid, false);
  assert.ok(validation.errors.some((error) => error.includes("cycle")));
  assert.ok(validation.errors.some((error) => error.includes("missing prerequisite")));
  assert.ok(validation.errors.some((error) => error.includes("repeats prerequisite")));
});

test("nineteen lessons explicitly separate teaching, assessment, consolidation, and review", () => {
  assert.deepEqual(validateLessons(seedLessons, seedSkills), { isValid: true, errors: [] });
  assert.equal(seedLessons.length, 19);
  for (const lesson of seedLessons) {
    assert.ok(lesson.steps.some((step) => step.purpose === "teach" && !step.assessment));
    assert.ok(
      lesson.steps.some((step) => ["explanation", "worked-example"].includes(step.interaction)),
      `${lesson.id} needs a reusable explicit teaching display`,
    );
    assert.equal(lesson.consolidationSteps.independentPractice.assessment?.evidenceType, "independent");
    assert.equal(lesson.consolidationSteps.transferPractice.assessment?.evidenceType, "transfer");
    assert.equal(lesson.reviewStep.assessment?.evidenceType, "delayed-review");
  }
});

test("the expanded journeys contain authored discovery, teaching, practice, transfer, and reflection", () => {
  for (const lessonId of newLessonIds) {
    const lesson = seedLessonById.get(lessonId)!;
    assert.ok(lesson.steps.some((step) => step.purpose === "discover"), `${lessonId} needs discovery`);
    assert.ok(lesson.steps.some((step) => step.purpose === "teach"), `${lessonId} needs explicit teaching`);
    assert.ok(lesson.steps.some((step) => step.interaction === "worked-example"), `${lessonId} needs a worked example`);
    assert.ok(lesson.steps.some((step) => step.assessment?.evidenceType === "guided"), `${lessonId} needs guided practice`);
    assert.ok(lesson.steps.some((step) => step.assessment?.evidenceType === "independent"), `${lessonId} needs direct independent work`);
    assert.ok(lesson.steps.some((step) => step.assessment?.evidenceType === "transfer"), `${lessonId} needs transfer`);
    assert.ok(lesson.steps.some((step) => step.purpose === "reflect"), `${lessonId} needs reflection`);
    assert.ok(lesson.consolidationSteps.misconceptionRemediation, `${lessonId} needs remediation`);
  }
});

test("foundation language is explicit, short, and free of internal curriculum wording", () => {
  assert.deepEqual(validateLessonLanguage(seedLessons), { isValid: true, errors: [] });
  assert.ok(seedLessons.every((lesson) => lesson.languageLevel === "minimal"));
  const learnerCopy = seedLessons.map((lesson) => `${lesson.title} ${lesson.summary} ${lesson.objective}`).join(" ");
  assert.doesNotMatch(learnerCopy, /mastery evidence|response mode|prerequisite graph|coordinate touching/i);
});

test("beginner UI copy stays free of internal learning-system vocabulary", () => {
  const sources = [
    ...learnerUiSources(join(repositoryRoot, "app")),
    ...learnerUiSources(join(repositoryRoot, "components")),
    {
      path: join(repositoryRoot, "learning", "sessions", "select-next-skill.ts"),
      source: readFileSync(join(repositoryRoot, "learning", "sessions", "select-next-skill.ts"), "utf8"),
    },
  ];
  assert.deepEqual(
    validateBeginnerUiCopy(Object.fromEntries(sources.map((item) => [item.path, item.source]))),
    { isValid: true, errors: [] },
  );
});

test("the separate curriculum atlas is comprehensive, valid, and maps only real available lessons", () => {
  assert.equal(curriculumCatalog.length, 1_880);
  assert.equal(curriculumBranches.length, 32);
  assert.deepEqual(
    validateCurriculumCatalog(curriculumCatalog, seedSkills, seedLessons),
    { isValid: true, errors: [] },
  );
  const available = curriculumCatalog.filter((node) => node.status === "available");
  assert.equal(available.length, 19);
  assert.deepEqual(
    new Set(available.flatMap((node) => node.implementedLessonIds ?? [])),
    new Set(seedLessons.map((lesson) => lesson.id)),
  );
  assert.ok(curriculumCatalog.filter((node) => node.status !== "available").every((node) => !node.implementedSkillId && !node.implementedLessonIds));
  const futureSkill = curriculumCatalog.find((node) => node.id === "foundation-subtraction-taking-away")!;
  assert.equal(futureSkill.kind, "skill");
  assert.equal(futureSkill.status, "coming-soon");
  assert.equal(futureSkill.implementedSkillId, undefined);
  assert.ok((futureSkill.shortDescription?.length ?? 0) >= 24);
  const futureTopic = curriculumCatalog.find(
    (node) => node.kind === "topic" && node.status !== "available",
  )!;
  assert.equal(futureTopic.implementedSkillId, undefined);
  assert.ok(
    curriculumCatalog.every(
      (node) => !node.shortDescription?.includes("Develop the definitions, examples, and methods"),
    ),
  );
});

test("every released lesson has one complete teaching specification", () => {
  const activeSkillIds = seedSkills
    .filter((skill) => skill.releaseStatus === "available")
    .map((skill) => skill.id);
  assert.equal(skillTeachingSpecifications.length, 19);
  assert.deepEqual(
    validateTeachingSpecifications(activeSkillIds, curriculumCatalog.map((node) => node.id)),
    [],
  );
  assert.deepEqual(
    new Set(skillTeachingSpecifications.map((item) => item.skillId)),
    new Set(seedLessons.map((lesson) => lesson.skillId)),
  );
});

test("catalog coverage guards major mathematical families", () => {
  const expected = [
    "Arithmetic and Number", "Algebra and Precalculus", "Geometry", "Trigonometry", "Analysis and Calculus",
    "Linear Algebra", "Differential and Functional Equations", "Real Analysis", "Complex Analysis", "Abstract Algebra",
    "Number Theory", "Combinatorics", "Graph Theory", "General Topology", "Differential Geometry", "Algebraic Geometry",
    "Category Theory and Homological Algebra", "Mathematical Logic", "Set Theory", "Measure Theory and Integration",
    "Functional Analysis", "Probability", "Statistics", "Stochastic Processes", "Numerical Analysis",
    "Optimization", "Operations Research", "Control Theory", "Information Theory", "Coding Theory", "Cryptography",
    "Theoretical Computer Science", "Machine Learning Mathematics", "Mathematical Physics", "Mathematical Finance",
    "Actuarial Mathematics", "Game Theory and Mathematical Economics", "Mathematical Biology and Medicine",
  ];
  const titles = new Set(curriculumCatalog.map((node) => node.title));
  for (const title of expected) assert.ok(titles.has(title), `missing catalog family: ${title}`);
});

test("catalog search supports plain names, formal names, and academic aliases", () => {
  assert.equal(searchCurriculum(curriculumCatalog, "cardinality")[0]?.id, "foundation-cardinality");
  assert.match(searchCurriculum(curriculumCatalog, "ODE")[0]?.title ?? "", /Ordinary differential equations|Ordinary Differential Equations/);
  assert.equal(searchCurriculum(curriculumCatalog, "VC dimension")[0]?.title, "VC dimension");
  assert.equal(searchCurriculum(curriculumCatalog, "Galois")[0]?.title, "Galois theory");
  assert.equal(searchCurriculum(curriculumCatalog, "Galois cohomology")[0]?.title, "Galois cohomology");
  assert.ok(searchCurriculum(curriculumCatalog, "Navier Stokes").some((node) => node.title === "Navier–Stokes equations"));
});

test("lesson validation rejects incompatible response modes and false transfer", () => {
  const invalidStep = {
    ...guidedStep,
    assessment: {
      ...guidedStep.assessment!,
      responseMode: "ordered-sequence" as const,
    },
  };
  const invalidLesson: Lesson = {
    ...subitizingLesson,
    steps: subitizingLesson.steps.map((step) =>
      step.id === guidedStep.id ? invalidStep : step,
    ),
  };
  assert.ok(
    validateLessons([invalidLesson], seedSkills).errors.some((error) =>
      error.includes("cannot use ordered-sequence"),
    ),
  );

  const transfer = subitizingLesson.consolidationSteps.transferPractice;
  const falseTransfer: Lesson = {
    ...subitizingLesson,
    consolidationSteps: {
      ...subitizingLesson.consolidationSteps,
      transferPractice: {
        ...transfer,
        assessment: {
          ...transfer.assessment!,
          difficulty: { ...transfer.assessment!.difficulty, visualSupport: "full" },
        },
      },
    },
  };
  assert.ok(
    validateLessons([falseTransfer], seedSkills).errors.some((error) =>
      error.includes("full visual support"),
    ),
  );
});

test("all seven response modes are generated by the released lessons", () => {
  const modes = new Set(
    seedLessons.flatMap((lesson) =>
      [
        ...lesson.steps,
        ...Object.values(lesson.consolidationSteps).filter(Boolean),
        lesson.reviewStep,
      ]
        .filter((step) => step.assessment)
        .map((step) =>
          generateExerciseForStep(lesson, step, lesson.initialSeed).response.mode,
        ),
    ),
  );
  assert.deepEqual(
    [...modes].sort(),
    [
      "choice",
      "number-line-placement",
      "numeric-input",
      "ordered-sequence",
      "part-whole-build",
      "ten-unit-build",
      "touch-sequence",
    ].sort(),
  );
});

test("every released assessed task generates deterministically and accepts its direct answer", () => {
  for (const lesson of seedLessons) {
    const assessedSteps = [
      ...lesson.steps,
      lesson.consolidationSteps.independentPractice,
      lesson.consolidationSteps.transferPractice,
      ...(lesson.consolidationSteps.misconceptionRemediation
        ? [lesson.consolidationSteps.misconceptionRemediation]
        : []),
      lesson.reviewStep,
    ].filter((step) => step.assessment);
    for (const step of assessedSteps) {
      const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
      assert.deepEqual(exercise, generateExerciseForStep(lesson, step, lesson.initialSeed));
      assert.equal(validateResponse(exercise, responseFor(exercise)).isCorrect, true, `${lesson.id}:${step.id}`);
    }
  }
});

test("assessment integrity separates given values from hidden answers", () => {
  const cardinality = seedLessonById.get("lesson-cardinality-lab")!;
  const cardinalityStep = cardinality.steps.find((step) => step.id === "cardinality-transfer")!;
  const cardinalityExercise = generateExerciseForStep(cardinality, cardinalityStep, 41);
  assert.equal(numericTargetLeaksInPrompt(cardinalityExercise), false);
  assert.doesNotMatch(cardinalityExercise.prompt, /\b\d+\b/);

  const compose = seedLessonById.get("lesson-part-whole-workshop")!;
  const missingStep = compose.steps.find((step) => step.id === "parts-guided-missing")!;
  const missingExercise = generateExerciseForStep(compose, missingStep, 47);
  assert.equal(presentedMathValue(missingExercise.payload, "groupB"), "?");
  const safeLabel = objectGroupAccessibleLabel(
    missingExercise.payload,
    "groupB",
    `Hidden part: ${missingExercise.payload.groupB}`,
  );
  assert.equal(safeLabel, "Group of countable objects");
  assert.equal(hiddenValueLeaksInLabel(missingExercise.payload, "groupB", safeLabel), false);

  assert.equal(responseControlIsDisabled({ disabled: false, requiresInteractionBeforeResponse: true, interactionComplete: false }), true);
  assert.equal(responseControlIsDisabled({ disabled: false, requiresInteractionBeforeResponse: true, interactionComplete: true }), false);
  assert.equal(numberLineSubmissionIsDisabled(false, null), true);
  assert.equal(partWholeSubmissionIsDisabled(false, false), true);
});

test("missing-part evidence keeps the unknown visually and accessibly hidden", () => {
  const lesson = seedLessonById.get("lesson-missing-parts")!;
  const step = lesson.steps.find((candidate) => candidate.id === "missing-parts-guided-objects")!;
  let exercise = generateExerciseForStep(lesson, step, 1);
  for (let seed = 2; exercise.response.mode === "numeric-input" && exercise.response.expectedValue === exercise.payload.groupA; seed += 1) {
    exercise = generateExerciseForStep(lesson, step, seed);
  }
  assert.equal(exercise.response.mode, "numeric-input");
  if (exercise.response.mode !== "numeric-input") return;
  assert.equal(exercise.payload.relationship, "missing-part");
  assert.equal(presentedMathValue(exercise.payload, "groupB"), "?");
  assert.equal(numericTargetLeaksInPrompt(exercise), false);
  const hiddenLabel = objectGroupAccessibleLabel(
    exercise.payload,
    "groupB",
    `Second group: ${exercise.payload.groupB}`,
  );
  assert.equal(hiddenLabel, "Group of countable objects");
  assert.equal(hiddenValueLeaksInLabel(exercise.payload, "groupB", hiddenLabel), false);
  const markup = renderToStaticMarkup(createElement(LessonInteraction, {
    disabled: false,
    environment: resolveLessonEnvironment(lesson.skillId),
    exercise,
    onInteracted: () => undefined,
    onRespond: () => undefined,
    step,
  }));
  assert.match(markup, /aria-label="Unknown part"/);
  assert.doesNotMatch(markup, new RegExp(`aria-label="Second group: ${exercise.payload.groupB}"`));
  assert.equal((markup.match(/data-math-creature="true"/g) ?? []).length, exercise.payload.groupA);
  assert.doesNotMatch(markup, /data-actor-id="comparison-b-/);
});

test("addition as increasing preserves start, change, total, actor identity, and mathematical line movement", () => {
  const lesson = seedLessonById.get("lesson-addition-increasing")!;
  const directStep = lesson.steps.find((candidate) => candidate.id === "increasing-independent-total")!;
  const direct = generateExerciseForStep(lesson, directStep, 37);
  assert.equal(direct.response.mode, "numeric-input");
  if (direct.response.mode !== "numeric-input") return;
  const start = direct.payload.startValue!;
  const change = direct.payload.changeValue!;
  const total = direct.payload.total!;
  assert.equal(start + change, total);
  assert.equal(direct.response.expectedValue, total);
  assert.equal(presentedMathValue(direct.payload, "total"), "?");
  assert.equal(validateResponse(direct, { mode: "numeric-input", value: String(start) }).isCorrect, false);
  assert.equal(validateResponse(direct, { mode: "numeric-input", value: String(total) }).isCorrect, true);
  const actors = increaseCreatureActors(start, change, "growth");
  assert.deepEqual(actors.increased, [...actors.existing, ...actors.arrivals]);
  assert.equal(new Set(actors.increased).size, total);

  const lineStep = lesson.steps.find((candidate) => candidate.id === "increasing-number-line")!;
  const line = generateExerciseForStep(lesson, lineStep, 41);
  assert.equal(line.response.mode, "number-line-placement");
  if (line.response.mode !== "number-line-placement") return;
  assert.equal(line.response.startValue, line.payload.startValue);
  assert.equal(line.response.moveBy, line.payload.changeValue);
  assert.equal(line.response.targetValue, line.payload.total);
  let position = line.response.startValue!;
  for (let move = 0; move < line.response.moveBy!; move += 1) {
    position = adjustNumberLineValue(position, 1, line.response);
  }
  assert.equal(position, line.response.targetValue);
  assert.equal(validateResponse(line, { mode: "number-line-placement", value: position }).isCorrect, true);
});

test("a reusable ten unit preserves exactly ten ones without disappearing or duplicated actors", () => {
  const original = creatureActorIds(12, "ten-unit");
  for (let onesInUnit = 0; onesInUnit <= 10; onesInUnit += 1) {
    const grouped = regroupTenActors(12, onesInUnit, "ten-unit");
    const preserved = [...grouped.unit, ...grouped.loose];
    assert.equal(grouped.unit.length, onesInUnit);
    assert.equal(preserved.length, 12);
    assert.equal(new Set(preserved).size, 12);
    assert.deepEqual(new Set(preserved), new Set(original));
  }

  const lesson = seedLessonById.get("lesson-groups-of-ten")!;
  const step = lesson.steps.find((candidate) => candidate.id === "ten-independent-build")!;
  const exercise = generateExerciseForStep(lesson, step, 53);
  assert.equal(exercise.response.mode, "ten-unit-build");
  if (exercise.response.mode !== "ten-unit-build") return;
  assert.equal(exercise.response.onesPerUnit, 10);
  assert.equal(validateResponse(exercise, { mode: "ten-unit-build", onesInUnit: 10 }).isCorrect, true);
  assert.equal(validateResponse(exercise, { mode: "ten-unit-build", onesInUnit: 9 }).issue, "invalid-unit");
  assert.equal(validateResponse(exercise, { mode: "ten-unit-build", onesInUnit: 11 }).issue, "invalid-unit");
  const markup = renderToStaticMarkup(createElement(TenUnit, {
    onesInUnit: 10,
    totalOnes: exercise.response.totalOnes,
    useCreatures: true,
    variant: "moon",
  }));
  const actorIds = [...markup.matchAll(/data-actor-id="([^"]+)"/g)].map((match) => match[1]!);
  assert.equal(actorIds.length, exercise.response.totalOnes);
  assert.equal(new Set(actorIds).size, exercise.response.totalOnes);
  assert.match(markup, /data-ten-unit-ones="10"/);
  assert.match(markup, /1 ten/);
});

test("the three released milestone skills retain only their justified prerequisites", () => {
  assert.deepEqual(
    seedSkillById.get("skill-missing-parts")!.prerequisites.map((item) => item.skillId),
    ["skill-compose-decompose-quantities", "skill-equality"],
  );
  assert.deepEqual(
    seedSkillById.get("skill-addition-as-increasing")!.prerequisites.map((item) => item.skillId),
    ["skill-addition-as-combining", "skill-order-numbers"],
  );
  assert.deepEqual(
    seedSkillById.get("skill-groups-of-ten")!.prerequisites.map((item) => item.skillId),
    ["skill-number-bonds", "skill-order-numbers"],
  );
});

test("milestone direct evidence measures missing-part production, increase totals, and ten-unit construction", () => {
  const expected = [
    ["lesson-missing-parts", "part-whole-missing-part-v1", "numeric-input"],
    ["lesson-addition-increasing", "addition-increasing-v1", "numeric-input"],
    ["lesson-groups-of-ten", "groups-of-ten-v1", "ten-unit-build"],
  ] as const;
  for (const [lessonId, generatorId, responseMode] of expected) {
    const lesson = seedLessonById.get(lessonId)!;
    const step = lesson.steps.find((candidate) => candidate.assessment?.evidenceType === "independent")!;
    assert.equal(step.assessment?.evidenceQuality, "direct");
    assert.equal(step.assessment?.generatorId, generatorId);
    assert.equal(step.assessment?.responseMode, responseMode);
    assert.equal(generateExerciseForStep(lesson, step, lesson.initialSeed).response.mode, responseMode);
  }
});

test("numeral recognition covers 0 through 10 before name-to-symbol assessment", () => {
  const lesson = seedLessonById.get("lesson-recognise-numerals")!;
  const galleryIndex = lesson.steps.findIndex((step) => step.interaction === "numeral-gallery");
  const firstDirectIndex = lesson.steps.findIndex((step) => step.assessment?.evidenceQuality === "direct");
  assert.ok(galleryIndex >= 0 && galleryIndex < firstDirectIndex);
  assert.deepEqual(
    lesson.steps[galleryIndex]!.content.numeralPairs?.map((pair) => pair.numeral),
    Array.from({ length: 11 }, (_, index) => index),
  );

  const step = lesson.consolidationSteps.independentPractice;
  const answerPositions = new Set<number>();
  for (let seed = 1; seed <= 24; seed += 1) {
    const exercise = generateExerciseForStep(lesson, step, seed);
    assert.equal(exercise.response.mode, "choice");
    if (exercise.response.mode !== "choice") continue;
    assert.match(exercise.prompt, /zero|one|two|three|four|five|six|seven|eight|nine|ten/);
    assert.doesNotMatch(exercise.prompt, new RegExp(`(^|\\D)${exercise.response.expectedValue}(\\D|$)`));
    answerPositions.add(correctChoiceIndex(exercise)!);
    assert.deepEqual(exercise, generateExerciseForStep(lesson, step, seed));
  }
  assert.ok(answerPositions.size > 1);

  const placement = placementChallengeAt(seedLessons.findIndex((candidate) => candidate.id === lesson.id))!;
  assert.match(placement.exercise.prompt, /zero|one|two|three|four|five|six|seven|eight|nine|ten/);
  if (placement.exercise.response.mode === "choice") {
    assert.doesNotMatch(placement.exercise.prompt, new RegExp(`(^|\\D)${placement.exercise.response.expectedValue}(\\D|$)`));
  }
  assert.notEqual(lesson.reviewStep.id, step.id);
});

test("generated choice positions vary without losing seed determinism", () => {
  for (const [lessonId, stepId] of [
    ["lesson-quantity-conservation", "conservation-consolidate-independent"],
    ["lesson-compare-quantities", "compare-consolidate-independent"],
  ] as const) {
    const lesson = seedLessonById.get(lessonId)!;
    const step = lesson.consolidationSteps.independentPractice;
    assert.equal(step.id, stepId);
    const positions = new Set<number>();
    for (let seed = 1; seed <= 24; seed += 1) {
      const exercise = generateExerciseForStep(lesson, step, seed);
      positions.add(correctChoiceIndex(exercise)!);
      assert.deepEqual(exercise, generateExerciseForStep(lesson, step, seed));
    }
    assert.ok(positions.size > 1, `${lessonId} fixed its correct choice position`);
  }
});

test("conservation requires the rearrangement in lessons and placement", () => {
  const lesson = seedLessonById.get("lesson-quantity-conservation")!;
  const assessed = [
    ...lesson.steps.filter((step) => step.assessment?.generatorId === "quantity-conservation-v1"),
    lesson.consolidationSteps.independentPractice,
    lesson.consolidationSteps.transferPractice,
    lesson.reviewStep,
  ];
  assert.ok(assessed.every((step) => step.interaction === "rearrange"));
  assert.ok(assessed.every((step) => step.assessment?.requiresInteractionBeforeResponse === true));
  const placement = placementChallengeAt(seedLessons.findIndex((candidate) => candidate.id === lesson.id))!;
  assert.equal(placement.exercise.requiresInteractionBeforeResponse, true);
  assert.equal(responseControlIsDisabled({ disabled: false, requiresInteractionBeforeResponse: true, interactionComplete: false }), true);
  assert.equal(responseControlIsDisabled({ disabled: false, requiresInteractionBeforeResponse: true, interactionComplete: true }), false);
});

test("number bonds assess complete representation roles, not unknown parts", () => {
  const lesson = seedLessonById.get("lesson-number-bonds")!;
  const allAssessed = [
    ...lesson.steps,
    ...Object.values(lesson.consolidationSteps).filter(Boolean),
    lesson.reviewStep,
  ].filter((step) => step.assessment);
  assert.ok(allAssessed.every((step) => step.assessment?.generatorId === "number-bond-recognition-v1"));
  assert.ok(allAssessed.every((step) => step.assessment?.responseMode === "choice"));
  assert.ok(allAssessed.every((step) => !step.prompt.includes("missing")));
  assert.ok(lesson.steps.some((step) => step.representation === "number-bond"));
  assert.equal(seedSkillById.get("skill-number-bonds")!.prerequisites.some((entry) => entry.skillId === "skill-missing-parts"), false);

  for (const step of allAssessed) {
    const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
    assert.equal(exercise.payload.hiddenFields, undefined);
    if (exercise.payload.numberBond) {
      assert.equal(exercise.payload.numberBond.whole, exercise.payload.total);
      assert.equal(exercise.payload.numberBond.partA, exercise.payload.groupA);
      assert.equal(exercise.payload.numberBond.partB, exercise.payload.groupB);
      assert.equal(
        exercise.payload.numberBond.showLabels,
        ["guided", "misconception-recovery"].includes(step.assessment!.evidenceType),
      );
    }
  }
  const numberBondSource = readFileSync(join(repositoryRoot, "components", "learning", "number-bond.tsx"), "utf8");
  assert.match(numberBondSource, /top circle/);
});

test("ordered sequence keeps generic issues and exercise-specific wording", () => {
  const countingLesson = seedLessonById.get("lesson-keep-counting-order")!;
  const countingExercise = generateExerciseForStep(countingLesson, countingLesson.consolidationSteps.independentPractice, 91);
  const orderLesson = seedLessonById.get("lesson-order-numbers")!;
  const numeralExercise = generateExerciseForStep(orderLesson, orderLesson.consolidationSteps.independentPractice, 91);
  for (const [exercise, wording] of [[countingExercise, /counting word/], [numeralExercise, /number/]] as const) {
    assert.equal(exercise.response.mode, "ordered-sequence");
    if (exercise.response.mode !== "ordered-sequence") continue;
    const expected = exercise.response.expectedSequence;
    const repeated = validateResponse(exercise, { mode: "ordered-sequence", values: [expected[0]!, expected[0]!, ...expected.slice(2)] });
    assert.equal(repeated.issue, "repeated-item");
    assert.match(repeated.feedback, wording);
  }
  const validatorSource = readFileSync(join(repositoryRoot, "learning", "exercises", "validation.ts"), "utf8");
  assert.doesNotMatch(validatorSource, /counting word/);
});

test("zero and equality cover their direct constructs", () => {
  const zero = seedLessonById.get("lesson-understand-zero")!;
  const emptyExercise = generateExerciseForStep(zero, zero.consolidationSteps.independentPractice, 11);
  assert.equal(emptyExercise.payload.quantity, 0);
  assert.equal(validateResponse(emptyExercise, { mode: "numeric-input", value: "0" }).isCorrect, true);
  assert.equal(presentedMathValue(emptyExercise.payload, "quantity"), "?");
  assert.ok(zero.steps.some((step) => step.content.reveal?.includes("unknown")));
  assert.ok(zero.consolidationSteps.misconceptionRemediation?.prompt.includes("statement"));
  assert.equal(zero.reviewStep.assessment?.evidenceType, "delayed-review");
  assert.deepEqual(seedSkillById.get("skill-zero")!.prerequisites.map((entry) => entry.skillId).sort(), ["skill-cardinality", "skill-recognise-numerals"].sort());

  const equality = seedLessonById.get("lesson-understand-equality")!;
  assert.ok(equality.steps.some((step) => step.content.equation === "4 = 4"));
  assert.ok(equality.steps.some((step) => step.content.equation === "4 = 2 + 2"));
  assert.match(equality.steps.find((step) => step.id === "equality-explain-sign")!.content.explanation!.highlight!, /does not mean/);
  const outcomes = new Set<string>();
  const correctFeedback = new Set<string>();
  for (let seed = 1; seed <= 24; seed += 1) {
    const exercise = generateExerciseForStep(equality, equality.consolidationSteps.transferPractice, seed);
    if (exercise.response.mode === "choice") {
      outcomes.add(exercise.response.expectedValue);
      correctFeedback.add(exercise.correctFeedback);
    }
  }
  assert.deepEqual(outcomes, new Set(["equal", "not-equal"]));
  assert.deepEqual(correctFeedback, new Set([
    "You checked that both sides have the same value.",
    "You checked that the two sides have different values.",
  ]));
  assert.equal(equality.reviewStep.assessment?.evidenceType, "delayed-review");
});

test("numeric input accepts equivalent simple forms and rejects empty or wrong input", () => {
  const additionLesson = seedLessonById.get("lesson-addition-combining-studio")!;
  const step = additionLesson.steps.find((candidate) => candidate.id === "addition-independent-total")!;
  const exercise = generateExerciseForStep(additionLesson, step, 42);
  assert.equal(exercise.response.mode, "numeric-input");
  if (exercise.response.mode !== "numeric-input") return;
  const expected = exercise.response.expectedValue;
  assert.equal(validateResponse(exercise, { mode: "numeric-input", value: ` ${expected} ` }).isCorrect, true);
  assert.equal(validateResponse(exercise, { mode: "numeric-input", value: `${expected}.0` }).isCorrect, true);
  assert.equal(validateResponse(exercise, { mode: "numeric-input", value: "" }).issue, "empty");
  assert.equal(validateResponse(exercise, { mode: "numeric-input", value: String(expected - 1) }).issue, "too-small");
  assert.equal(normalizeNumericInput(" 5.0 "), 5);
  assert.equal(normalizeNumericInput("2 + 3"), null);
});

test("illustrated Mibble presentation leaves exact one-to-one touch history unchanged", () => {
  const lesson = seedLessonById.get("lesson-count-each-object-once")!;
  const step = lesson.steps.find((candidate) => candidate.id === "one-to-one-independent")!;
  const exercise = generateExerciseForStep(lesson, step, 77);
  assert.equal(exercise.response.mode, "touch-sequence");
  if (exercise.response.mode !== "touch-sequence") return;
  const ids = exercise.response.targetIds;
  assert.equal(validateResponse(exercise, { mode: "touch-sequence", touchHistory: ids }).isCorrect, true);
  assert.equal(validateResponse(exercise, { mode: "touch-sequence", touchHistory: ids.slice(0, -1) }).issue, "skipped-object");
  const repeatedHistory = [ids[0]!, ids[1]!, ids[1]!, ...ids.slice(2)];
  const repeated = validateResponse(exercise, { mode: "touch-sequence", touchHistory: repeatedHistory });
  assert.equal(repeated.issue, "repeated-object");
  assert.deepEqual(repeated.normalizedResponse, { mode: "touch-sequence", touchHistory: repeatedHistory });
  assert.deepEqual(uniqueTouchedObjectIds(repeatedHistory), ids);
  assert.deepEqual([...markedObjectIndexes(ids, repeatedHistory)], ids.map((_, index) => index));
});

test("brief visual subitising hides after a configurable exposure without timing the answer", () => {
  const steps = [
    ...subitizingLesson.steps,
    subitizingLesson.consolidationSteps.independentPractice,
    subitizingLesson.consolidationSteps.transferPractice,
    subitizingLesson.reviewStep,
  ].filter((step) => step.assessment?.evidenceQuality === "direct");
  assert.ok(steps.every((step) => step.interaction === "brief-visual"));
  for (const step of steps) {
    assert.equal(step.content.briefVisual?.exposureMs, 1_500);
    assert.equal(step.content.briefVisual?.allowPersistentView, true);
  }
  assert.equal(shouldHideBriefVisual(1_499, 1_500, false), false);
  assert.equal(shouldHideBriefVisual(1_500, 1_500, false), true);
  assert.equal(shouldHideBriefVisual(10_000, 1_500, true), false);

  const directStep = subitizingLesson.consolidationSteps.independentPractice;
  const exercise = generateExerciseForStep(subitizingLesson, directStep, subitizingLesson.initialSeed);
  assert.equal("responseTimeMs" in exercise, false);
  assert.equal(exercise.response.mode, "numeric-input");
  if (exercise.response.mode !== "numeric-input") return;
  const persistent: LearnerResponse = {
    mode: "numeric-input",
    value: String(exercise.response.expectedValue),
    visualMode: "persistent",
  };
  const applied = applyExerciseAttempt({
    progress: createGuestProgress(),
    lessonId: subitizingLesson.id,
    initialSeed: subitizingLesson.initialSeed,
    exercise,
    skill: subitizingSkill,
    response: persistent,
    validation: validateResponse(exercise, persistent),
    evidenceType: "independent",
    representation: directStep.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "persistent-subitising",
    attemptedAt: "2026-08-12T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
  assert.equal(applied.attempt.evidenceQuality, "supporting");
});

test("ordered sequence validates order, repetition, and completeness", () => {
  const lesson = seedLessonById.get("lesson-keep-counting-order")!;
  const step = lesson.steps.find((candidate) => candidate.id === "stable-independent")!;
  const exercise = generateExerciseForStep(lesson, step, 88);
  assert.equal(exercise.response.mode, "ordered-sequence");
  if (exercise.response.mode !== "ordered-sequence") return;
  const expected = exercise.response.expectedSequence;
  assert.equal(validateResponse(exercise, { mode: "ordered-sequence", values: expected }).isCorrect, true);
  assert.equal(validateResponse(exercise, { mode: "ordered-sequence", values: [expected[1]!, expected[0]!, ...expected.slice(2)] }).issue, "wrong-order");
  assert.equal(validateResponse(exercise, { mode: "ordered-sequence", values: [expected[0]!, expected[0]!, ...expected.slice(2)] }).issue, "repeated-item");
  assert.equal(validateResponse(exercise, { mode: "ordered-sequence", values: expected.slice(0, -1) }).issue, "missing-item");
});

test("part-whole build validates composition and a genuinely different decomposition", () => {
  const lesson = seedLessonById.get("lesson-part-whole-workshop")!;
  const step = lesson.steps.find((candidate) => candidate.id === "parts-independent-missing")!;
  const exercise = generateExerciseForStep(lesson, step, 99);
  assert.equal(exercise.response.mode, "part-whole-build");
  if (exercise.response.mode !== "part-whole-build") return;
  const prior = exercise.response.requireDifferentFrom!;
  assert.equal(validateResponse(exercise, { mode: "part-whole-build", partA: prior[0], partB: prior[1] }).issue, "duplicate-decomposition");
  assert.equal(validateResponse(exercise, { mode: "part-whole-build", partA: 1, partB: 1 }).issue, "invalid-total");
  assert.equal(validateResponse(exercise, responseFor(exercise)).isCorrect, true);
});

test("number-line placement stores mathematical values and validates steps and endpoints", () => {
  const lesson = seedLessonById.get("lesson-number-line-intuition")!;
  const step = lesson.consolidationSteps.independentPractice;
  const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
  assert.deepEqual(exercise, generateExerciseForStep(lesson, step, lesson.initialSeed));
  assert.equal(exercise.response.mode, "number-line-placement");
  if (exercise.response.mode !== "number-line-placement") return;

  const definition = exercise.response;
  const values = numberLineValues(definition);
  assert.equal(values[0], definition.minimum);
  assert.equal(values.at(-1), definition.maximum);
  assert.equal(isDiscreteNumberLineValue(definition.minimum, definition), true);
  assert.equal(isDiscreteNumberLineValue(definition.maximum, definition), true);
  assert.equal(isDiscreteNumberLineValue(definition.minimum + definition.step / 2, definition), false);
  assert.equal(adjustNumberLineValue(definition.minimum, -1, definition), definition.minimum);
  assert.equal(adjustNumberLineValue(definition.maximum, 1, definition), definition.maximum);
  assert.equal(adjustNumberLineValue(null, 1, definition), definition.minimum);
  assert.equal(numberLineSubmissionIsDisabled(false, null), true);
  assert.equal(numberLineSubmissionIsDisabled(false, definition.minimum), false);

  assert.equal(validateResponse(exercise, responseFor(exercise)).isCorrect, true);
  const wrongValue = definition.targetValue === definition.minimum
    ? definition.targetValue + definition.step
    : definition.targetValue - definition.step;
  assert.equal(
    validateResponse(exercise, { mode: "number-line-placement", value: wrongValue }).issue,
    "invalid-position",
  );
  assert.equal(
    validateResponse(exercise, {
      mode: "number-line-placement",
      value: definition.maximum + definition.step,
    }).issue,
    "invalid-position",
  );
  assert.equal(
    validateResponse(exercise, { mode: "numeric-input", value: "4" }).issue,
    "invalid-response",
  );
  const minimumExercise: GeneratedExercise = {
    ...exercise,
    response: { ...definition, targetValue: definition.minimum },
  };
  const maximumExercise: GeneratedExercise = {
    ...exercise,
    response: { ...definition, targetValue: definition.maximum },
  };
  assert.equal(
    validateResponse(minimumExercise, { mode: "number-line-placement", value: definition.minimum }).isCorrect,
    true,
  );
  assert.equal(numberLineSubmissionIsDisabled(false, null), true);
  assert.equal(
    validateResponse(maximumExercise, { mode: "number-line-placement", value: definition.maximum }).isCorrect,
    true,
  );
  assert.deepEqual(Object.keys(responseFor(exercise)).sort(), ["mode", "value"]);
});

test("number-line replay adds neither XP nor another mastery observation and persists exactly", () => {
  const lesson = seedLessonById.get("lesson-number-line-intuition")!;
  const skill = seedSkillById.get(lesson.skillId)!;
  const step = lesson.consolidationSteps.independentPractice;
  const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
  const response = responseFor(exercise);
  const readyProgress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: {
      "skill-order-numbers": createProficientState("skill-order-numbers"),
      "skill-zero": createProficientState("skill-zero"),
    },
  };
  const first = applyExerciseAttempt({
    progress: readyProgress,
    lessonId: lesson.id,
    initialSeed: lesson.initialSeed,
    exercise,
    skill,
    response,
    validation: validateResponse(exercise, response),
    evidenceType: step.assessment!.evidenceType,
    representation: step.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "line-first",
    attemptedAt: "2026-08-12T12:00:00.000Z",
  });
  assert.equal(first.acceptedForMastery, true);
  assert.equal(first.progress.totalXp, 10);
  assert.equal(first.progress.skillStates[skill.id]?.totalAttempts, 1);

  const replay = applyExerciseAttempt({
    progress: first.progress,
    lessonId: lesson.id,
    initialSeed: lesson.initialSeed,
    exercise,
    skill,
    response,
    validation: validateResponse(exercise, response),
    evidenceType: step.assessment!.evidenceType,
    representation: step.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "line-replay",
    attemptedAt: "2026-08-12T12:01:00.000Z",
  });
  assert.equal(replay.acceptedForMastery, false);
  assert.equal(replay.progress.totalXp, 10);
  assert.equal(replay.progress.skillStates[skill.id]?.totalAttempts, 1);

  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, replay.progress);
  assert.deepEqual(loadGuestProgress(storage).attempts.at(-1)?.response, response);
});

test("generation stays deterministic and representation controls presentation", () => {
  assert.deepEqual(
    generateExerciseForStep(subitizingLesson, guidedStep, 42),
    generateExerciseForStep(subitizingLesson, guidedStep, 42),
  );
  const cardinality = seedLessonById.get("lesson-cardinality-lab")!;
  const story = cardinality.steps.find((step) => step.id === "cardinality-transfer")!;
  const storyExercise = generateExerciseForStep(cardinality, story, 42);
  assert.equal(resolveExercisePresentation(storyExercise).showStoryOnly, true);
  assert.equal(resolveExercisePresentation(storyExercise).showConcreteObjects, false);
});

test("supporting choice cannot masquerade as strong direct mastery evidence", () => {
  const independent = subitizingLesson.steps.find((step) => step.id === "subitize-independent")!;
  const directExercise = generateExerciseForStep(subitizingLesson, independent, subitizingLesson.initialSeed);
  const supportingExercise = { ...directExercise, evidenceQuality: "supporting" as const };
  assert.equal(isEvidenceProfileEligible(supportingExercise, "independent"), false);
  const response = responseFor(supportingExercise);
  const applied = applyExerciseAttempt({
    progress: createGuestProgress(),
    lessonId: subitizingLesson.id,
    initialSeed: subitizingLesson.initialSeed,
    exercise: supportingExercise,
    skill: subitizingSkill,
    response,
    validation: validateResponse(supportingExercise, response),
    evidenceType: "independent",
    representation: independent.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "supporting-surrogate",
    attemptedAt: "2026-08-11T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
});

test("teaching completion alone selects focused consolidation and does not imply proficiency", () => {
  const initial = createInitialSkillState(subitizingSkill.id);
  const progress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: {
      [subitizingSkill.id]: {
        ...initial,
        status: "learning",
        evidenceByType: {
          ...initial.evidenceByType,
          independent: { successfulAttempts: 1, totalAttempts: 1 },
          transfer: { successfulAttempts: 1, totalAttempts: 1 },
        },
      },
    },
    lessonSessions: {
      [subitizingLesson.id]: {
        ...getLessonSession(createGuestProgress(), subitizingLesson.id, subitizingLesson.initialSeed),
        currentStepIndex: subitizingLesson.steps.length,
      },
    },
  };
  const activity = selectNextActivity(seedSkills, seedLessons, progress);
  assert.equal(progress.skillStates[subitizingSkill.id]?.status, "learning");
  assert.equal(activity?.kind, "independent-practice");
  assert.equal(activity?.lessonId, subitizingLesson.id);
});

test("consolidation selects the evidence type actually needed", () => {
  const state = createInitialSkillState(subitizingSkill.id);
  const base: LearnerProgress = {
    ...createGuestProgress(),
    lessonSessions: {
      [subitizingLesson.id]: {
        ...getLessonSession(createGuestProgress(), subitizingLesson.id, subitizingLesson.initialSeed),
        currentStepIndex: subitizingLesson.steps.length,
      },
    },
  };
  const needsTransfer: LearnerProgress = {
    ...base,
    skillStates: {
      [subitizingSkill.id]: {
        ...state,
        status: "learning",
        evidenceByType: {
          ...state.evidenceByType,
          independent: { successfulAttempts: 2, totalAttempts: 2 },
        },
      },
    },
  };
  assert.equal(selectNextActivity(seedSkills, seedLessons, needsTransfer)?.kind, "transfer-practice");

  const misconceptionAttempt = createAttempt({
    id: "mis-1",
    validation: {
      isCorrect: false,
      normalizedResponse: { mode: "choice", value: "wrong" },
      feedback: "Try again",
      misconceptionId: "subitizing-counting-is-only-way",
    },
  });
  const needsRemediation: LearnerProgress = {
    ...needsTransfer,
    attempts: [misconceptionAttempt, { ...misconceptionAttempt, id: "mis-2" }],
  };
  assert.equal(findRepeatedMisconception(needsRemediation, subitizingSkill.id), "subitizing-counting-is-only-way");
  assert.equal(selectNextActivity(seedSkills, seedLessons, needsRemediation)?.kind, "misconception-remediation");
});

test("ordinary direct evidence establishes proficiency, then delayed review establishes mastery", () => {
  let state = createInitialSkillState(subitizingSkill.id);
  for (const attempt of [
    createAttempt({ id: "g-1", evidenceType: "guided" }),
    createAttempt({ id: "g-2", evidenceType: "guided" }),
    createAttempt({ id: "i-1" }),
    createAttempt({ id: "i-2" }),
    createAttempt({ id: "t-1", evidenceType: "transfer" }),
  ]) {
    state = updateMastery(state, attempt, subitizingSkill);
  }
  assert.equal(state.status, "proficient");
  assert.equal(state.masteredAt, null);
  assert.equal(masteryStatusAt(state, new Date("2026-08-15T00:00:00.000Z")), "review-due");

  const mastered = updateMastery(
    state,
    createAttempt({ id: "review", evidenceType: "delayed-review", attemptedAt: "2026-08-15T12:00:00.000Z" }),
    subitizingSkill,
  );
  assert.equal(mastered.status, "mastered");
  assert.equal(mastered.masteredAt, "2026-08-15T12:00:00.000Z");
});

test("failed delayed review preserves evidence and returns to targeted learning", () => {
  const proficient = createProficientState(subitizingSkill.id);
  const failed = updateMastery(
    proficient,
    createAttempt({
      evidenceType: "delayed-review",
      attemptedAt: "2026-08-15T12:00:00.000Z",
      validation: {
        isCorrect: false,
        normalizedResponse: { mode: "numeric-input", value: "4" },
        feedback: "Rebuild",
      },
    }),
    subitizingSkill,
  );
  assert.equal(failed.status, "learning");
  assert.equal(failed.evidenceByType.independent.successfulAttempts, 2);
  assert.equal(failed.evidenceByType["delayed-review"].totalAttempts, 1);
});

test("a review before its due time is completion but not mastery evidence", () => {
  const exercise = generateExerciseForStep(subitizingLesson, subitizingLesson.reviewStep, subitizingLesson.initialSeed);
  const response = responseFor(exercise);
  const progress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: { [subitizingSkill.id]: createProficientState(subitizingSkill.id) },
  };
  const applied = applyExerciseAttempt({
    progress,
    lessonId: subitizingLesson.id,
    initialSeed: subitizingLesson.initialSeed,
    exercise,
    skill: subitizingSkill,
    response,
    validation: validateResponse(exercise, response),
    evidenceType: "delayed-review",
    representation: subitizingLesson.reviewStep.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "early-review",
    attemptedAt: "2026-08-12T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
  assert.equal(applied.progress.skillStates[subitizingSkill.id]?.status, "proficient");
});

test("review is a fresh varied exercise and failure retires its seed", () => {
  const immediateStep = subitizingLesson.steps.find((step) => step.id === "subitize-independent")!;
  const immediate = generateExerciseForStep(subitizingLesson, immediateStep, subitizingLesson.initialSeed);
  const review = generateExerciseForStep(subitizingLesson, subitizingLesson.reviewStep, subitizingLesson.initialSeed);
  assert.notEqual(review.id, immediate.id);
  assert.notEqual(review.representation, immediate.representation);
  const attempted: LearnerProgress = {
    ...createGuestProgress(),
    attempts: [createAttempt({ exerciseId: review.id, validation: { isCorrect: false, normalizedResponse: null, feedback: "Try" } })],
  };
  const retired = retireAttemptedExercise(attempted, subitizingLesson.id, subitizingLesson.initialSeed, review.id);
  const session = getLessonSession(retired, subitizingLesson.id, subitizingLesson.initialSeed);
  assert.equal(session.currentSeed, nextExerciseSeed(subitizingLesson.initialSeed));
});

test("advanced exploration earns effort but cannot bypass prerequisites", () => {
  const lesson = seedLessonById.get("lesson-cardinality-lab")!;
  const skill = seedSkillById.get(lesson.skillId)!;
  const step = lesson.steps.find((candidate) => candidate.id === "cardinality-independent")!;
  const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
  const response = responseFor(exercise);
  const applied = applyExerciseAttempt({
    progress: createGuestProgress(),
    lessonId: lesson.id,
    initialSeed: lesson.initialSeed,
    exercise,
    skill,
    response,
    validation: validateResponse(exercise, response),
    evidenceType: step.assessment!.evidenceType,
    representation: step.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "explore-cardinality",
    attemptedAt: "2026-08-11T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
  assert.equal(applied.progress.totalXp, 10);
  assert.equal(applied.progress.skillStates[skill.id], undefined);
});

test("guided selection begins at foundations, waits after proficiency, and prioritises due review", () => {
  assert.equal(selectNextActivity(seedSkills, seedLessons, createGuestProgress())?.lessonId, subitizingLesson.id);
  const proficient: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: {
      [subitizingSkill.id]: createProficientState(subitizingSkill.id, "2026-08-10T00:00:00.000Z"),
    },
  };
  assert.equal(
    selectNextActivity(seedSkills, [subitizingLesson], proficient, new Date("2026-08-09T00:00:00.000Z"))?.kind,
    "wait-for-review",
  );
  assert.equal(
    selectNextActivity(seedSkills, seedLessons, proficient, new Date("2026-08-11T00:00:00.000Z"))?.kind,
    "delayed-review",
  );
});

test("foundation placement keeps a fresh start available and grants provisional proficiency only", () => {
  const fresh = createGuestProgress(new Date("2026-08-12T00:00:00.000Z"));
  assert.equal(fresh.placement.status, "not-started");
  assert.equal(selectNextActivity(seedSkills, seedLessons, fresh)?.lessonId, subitizingLesson.id);

  let progress = beginFoundationPlacement(fresh);
  assert.equal(progress.placement.status, "in-progress");
  for (let index = 0; index < placementChallengeCount; index += 1) {
    const challenge = placementChallengeAt(index)!;
    const response = responseFor(challenge.exercise);
    const applied = applyPlacementResponse({
      progress,
      challenge,
      response,
      validation: validateResponse(challenge.exercise, response),
      attemptId: `placement-${index}`,
      attemptedAt: new Date(Date.UTC(2026, 7, 12, 12, 0, index)).toISOString(),
    });
    assert.equal(applied.passed, true);
    progress = applied.progress;
  }
  assert.equal(progress.placement.status, "completed");
  assert.equal(progress.placement.recommendedSkillId, null);
  assert.equal(progress.totalXp, 0);
  for (const lesson of seedLessons) {
    const state = progress.skillStates[lesson.skillId]!;
    assert.equal(state.status, "proficient");
    assert.equal(state.proficiencySource, "placement");
    assert.equal(state.masteredAt, null);
    assert.ok(state.reviewDueAt);
  }
});

test("accessible support cannot pass brief recognition but placement continues across independent roots", () => {
  let progress = beginFoundationPlacement(createGuestProgress());
  const challenge = placementChallengeAt(0)!;
  assert.equal(challenge.exercise.response.mode, "numeric-input");
  if (challenge.exercise.response.mode !== "numeric-input") return;
  const response: LearnerResponse = {
    mode: "numeric-input",
    value: String(challenge.exercise.response.expectedValue),
    visualMode: "persistent",
  };
  const applied = applyPlacementResponse({
    progress,
    challenge,
    response,
    validation: validateResponse(challenge.exercise, response),
    attemptId: "placement-accessible",
    attemptedAt: "2026-08-12T12:00:00.000Z",
  });
  progress = applied.progress;
  assert.equal(applied.passed, false);
  assert.equal(applied.evidenceWasDirect, false);
  assert.equal(progress.placement.status, "in-progress");
  assert.equal(progress.placement.currentChallengeIndex, 1);
  assert.equal(progress.placement.recommendedSkillId, subitizingSkill.id);
  assert.equal(progress.skillStates[subitizingSkill.id], undefined);
  assert.equal(progress.placement.outcomes[subitizingSkill.id], "failed");

  let attemptNumber = 1;
  while (progress.placement.status === "in-progress") {
    const next = placementChallengeAt(progress.placement.currentChallengeIndex)!;
    const nextResponse = responseFor(next.exercise);
    progress = applyPlacementResponse({
      progress,
      challenge: next,
      response: nextResponse,
      validation: validateResponse(next.exercise, nextResponse),
      attemptId: `placement-continued-${attemptNumber}`,
      attemptedAt: new Date(Date.UTC(2026, 7, 12, 12, 1, attemptNumber)).toISOString(),
    }).progress;
    attemptNumber += 1;
  }

  assert.deepEqual(progress.placement.failedSkillIds, [subitizingSkill.id]);
  assert.ok(progress.placement.successfulSkillIds.includes("skill-one-to-one-correspondence"));
  assert.ok(progress.placement.successfulSkillIds.includes("skill-stable-counting-order"));
  assert.ok(progress.placement.successfulSkillIds.includes("skill-recognise-numerals"));
  assert.ok(progress.placement.successfulSkillIds.includes("skill-compare-quantities"));
  assert.equal(progress.placement.outcomes["skill-cardinality"], "not-testable");
  assert.equal(progress.placement.outcomes["skill-zero"], "not-testable");
  assert.equal(progress.placement.outcomes["skill-equality"], "not-testable");
  assert.ok(progress.placement.notTestedSkillIds.includes("skill-number-bonds"));
  assert.equal(progress.placement.failedSkillIds.includes("skill-number-bonds"), false);
});

test("a failed branch does not block assessable work on another placement branch", () => {
  let progress = beginFoundationPlacement(createGuestProgress());
  let attemptNumber = 0;
  while (progress.placement.status === "in-progress") {
    const challenge = placementChallengeAt(progress.placement.currentChallengeIndex)!;
    const shouldFail = challenge.skill.id === "skill-compare-quantities";
    const response: LearnerResponse = shouldFail
      ? { mode: "choice", value: "not-the-generated-relationship" }
      : responseFor(challenge.exercise);
    const result = applyPlacementResponse({
      progress,
      challenge,
      response,
      validation: validateResponse(challenge.exercise, response),
      attemptId: `placement-branch-${attemptNumber}`,
      attemptedAt: new Date(Date.UTC(2026, 7, 12, 13, 0, attemptNumber)).toISOString(),
    });
    assert.equal(result.passed, !shouldFail);
    progress = result.progress;
    attemptNumber += 1;
  }

  assert.equal(progress.placement.outcomes["skill-compare-quantities"], "failed");
  assert.equal(progress.placement.outcomes["skill-order-numbers"], "not-testable");
  assert.equal(progress.placement.outcomes["skill-number-line-intuition"], "not-testable");
  assert.equal(progress.placement.outcomes["skill-compose-decompose-quantities"], "passed");
  assert.equal(progress.placement.outcomes["skill-equivalent-decompositions"], "passed");
  assert.equal(progress.placement.outcomes["skill-addition-as-combining"], "passed");
  assert.equal(progress.placement.outcomes["skill-equality"], "passed");
});

test("equality becomes not-testable when its decomposition foundation is uncertain", () => {
  let progress = beginFoundationPlacement(createGuestProgress());
  let attemptNumber = 0;
  while (progress.placement.status === "in-progress") {
    const challenge = placementChallengeAt(progress.placement.currentChallengeIndex)!;
    const shouldFail = challenge.skill.id === "skill-equivalent-decompositions";
    const response: LearnerResponse = shouldFail
      ? { mode: "part-whole-build", partA: 0, partB: 0 }
      : responseFor(challenge.exercise);
    progress = applyPlacementResponse({
      progress,
      challenge,
      response,
      validation: validateResponse(challenge.exercise, response),
      attemptId: `placement-equality-${attemptNumber}`,
      attemptedAt: new Date(Date.UTC(2026, 7, 12, 14, 0, attemptNumber)).toISOString(),
    }).progress;
    attemptNumber += 1;
  }
  assert.equal(progress.placement.outcomes["skill-equivalent-decompositions"], "failed");
  assert.equal(progress.placement.outcomes["skill-equality"], "not-testable");
  assert.equal(progress.placement.failedSkillIds.includes("skill-equality"), false);
  assert.equal(progress.placement.outcomes["skill-addition-as-combining"], "passed");
});

test("placement exercises preserve integrity for the changed foundations", () => {
  const bySkill = new Map(
    Array.from({ length: placementChallengeCount }, (_, index) => placementChallengeAt(index)!)
      .map((challenge) => [challenge.skill.id, challenge]),
  );
  const numeral = bySkill.get("skill-recognise-numerals")!;
  if (numeral.exercise.response.mode === "choice") {
    assert.doesNotMatch(numeral.exercise.prompt, new RegExp(`(^|\\D)${numeral.exercise.response.expectedValue}(\\D|$)`));
  }
  assert.equal(bySkill.get("skill-quantity-conservation")!.exercise.requiresInteractionBeforeResponse, true);
  assert.equal(bySkill.get("skill-number-line-intuition")!.exercise.response.mode, "number-line-placement");
  assert.equal(numberLineSubmissionIsDisabled(false, null), true);
  assert.equal(bySkill.get("skill-number-bonds")!.exercise.response.mode, "choice");
  assert.equal(bySkill.get("skill-zero")!.exercise.payload.quantity, 0);
  assert.equal(bySkill.get("skill-equality")!.exercise.response.mode, "choice");
});

test("placement outcomes and its next graph-aware challenge survive reload", () => {
  let progress = beginFoundationPlacement(createGuestProgress());
  const first = placementChallengeAt(progress.placement.currentChallengeIndex)!;
  const wrong: LearnerResponse = { mode: "numeric-input", value: "999" };
  progress = applyPlacementResponse({
    progress,
    challenge: first,
    response: wrong,
    validation: validateResponse(first.exercise, wrong),
    attemptId: "placement-persist-failure",
    attemptedAt: "2026-08-12T14:00:00.000Z",
  }).progress;
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, progress);
  const loaded = loadGuestProgress(storage);
  assert.deepEqual(loaded.placement, progress.placement);
  assert.equal(loaded.placement.status, "in-progress");
  assert.equal(
    placementChallengeAt(loaded.placement.currentChallengeIndex)?.skill.id,
    "skill-one-to-one-correspondence",
  );
});

test("ordinary contradictory work can overturn placement-based readiness", () => {
  const placed = updateMastery(
    createInitialSkillState(subitizingSkill.id),
    createAttempt({ id: "placed", evidenceType: "placement", earnedXp: 0 }),
    subitizingSkill,
  );
  assert.equal(placed.proficiencySource, "placement");
  const contradicted = updateMastery(
    placed,
    createAttempt({
      id: "ordinary-contradiction",
      evidenceType: "independent",
      validation: {
        isCorrect: false,
        normalizedResponse: { mode: "numeric-input", value: "3" },
        feedback: "Try a new pattern.",
      },
    }),
    subitizingSkill,
  );
  assert.equal(contradicted.status, "learning");
  assert.equal(contradicted.proficiencySource, null);
  assert.equal(contradicted.evidenceByType.placement.successfulAttempts, 1);
});

test("XP is capped per exercise and replay adds no mastery evidence", () => {
  assert.equal(guidedExercise.response.mode, "numeric-input");
  if (guidedExercise.response.mode !== "numeric-input") return;
  const correct = responseFor(guidedExercise);
  const wrong: LearnerResponse = {
    mode: "numeric-input",
    value: String(guidedExercise.response.expectedValue + 1),
  };
  let progress = createGuestProgress();
  progress = submitGuided(progress, wrong, 1).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitGuided(progress, wrong, 2).progress;
  assert.equal(progress.totalXp, 5);
  const completed = submitGuided(progress, correct, 3);
  assert.equal(completed.progress.totalXp, MAX_XP_PER_EXERCISE);
  const replay = submitGuided(completed.progress, correct, 4);
  assert.equal(replay.acceptedForMastery, false);
  assert.equal(replay.progress.totalXp, MAX_XP_PER_EXERCISE);
  assert.equal(replay.progress.skillStates[subitizingSkill.id]?.successfulAttempts, 1);
});

test("lesson cursor and deterministic seed survive persisted reload", () => {
  const response = responseFor(guidedExercise);
  const completed = submitGuided(createGuestProgress(), response, 1).progress;
  const advanced = completeLessonStep(
    completed,
    subitizingLesson.id,
    subitizingLesson.initialSeed,
    guidedStep.id,
    5,
    guidedExercise.id,
  );
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, advanced);
  const session = getLessonSession(loadGuestProgress(storage), subitizingLesson.id, subitizingLesson.initialSeed);
  assert.equal(session.currentStepIndex, 5);
  assert.equal(session.currentSeed, nextExerciseSeed(subitizingLesson.initialSeed));
});

test("schema five round-trips and schema four responses migrate conservatively", () => {
  const { memory, storage } = createMemoryStorage();
  const current = { ...createGuestProgress(), totalXp: 15 };
  saveGuestProgress(storage, current);
  assert.ok(memory.has(GUEST_PROGRESS_KEY));
  assert.deepEqual(loadGuestProgress(storage), current);

  memory.set(
    GUEST_PROGRESS_KEY,
    JSON.stringify({
      ...current,
      placement: {
        status: "completed",
        currentChallengeIndex: 6,
        successfulSkillIds: [subitizingSkill.id],
        recommendedSkillId: null,
        completedAt: "2026-08-12T13:00:00.000Z",
      },
    }),
  );
  const normalizedEarlierVersionFive = loadGuestProgress(storage);
  assert.deepEqual(normalizedEarlierVersionFive.placement.failedSkillIds, []);
  assert.deepEqual(normalizedEarlierVersionFive.placement.notTestedSkillIds, []);
  assert.equal(normalizedEarlierVersionFive.placement.outcomes[subitizingSkill.id], "passed");

  memory.set(
    GUEST_PROGRESS_KEY,
    JSON.stringify({
      ...current,
      schemaVersion: 4,
      attempts: [
        {
          id: "old-attempt",
          exerciseId: "old-exercise",
          skillId: subitizingSkill.id,
          answer: "5",
          validation: {
            isCorrect: true,
            normalizedAnswer: "5",
            expectedAnswer: "5",
            feedback: "Correct",
          },
          evidenceType: "independent",
          representation: "objects",
          hintsUsed: 0,
          strongestHintLevel: 0,
          earnedXp: 10,
          attemptedAt: "2026-08-11T12:00:00.000Z",
        },
      ],
    }),
  );
  const migrated = loadGuestProgress(storage);
  assert.equal(migrated.schemaVersion, CURRENT_PROGRESS_SCHEMA_VERSION);
  assert.deepEqual(migrated.attempts[0]?.response, { mode: "choice", value: "5" });
  assert.equal(migrated.attempts[0]?.evidenceQuality, "supporting");
});

test("version-one data migrates and malformed data falls back safely", () => {
  const fixedNow = new Date("2026-08-12T00:00:00.000Z");
  const { memory, storage } = createMemoryStorage();
  memory.set(
    LEGACY_GUEST_PROGRESS_KEY,
    JSON.stringify({
      schemaVersion: 1,
      learnerId: "guest",
      totalXp: 0,
      currentStreak: 0,
      skillStates: {},
      attempts: [],
      rewards: [],
      updatedAt: "2026-08-11T00:00:00.000Z",
    }),
  );
  assert.equal(loadGuestProgress(storage).schemaVersion, CURRENT_PROGRESS_SCHEMA_VERSION);
  memory.set(LEGACY_GUEST_PROGRESS_KEY, JSON.stringify({ schemaVersion: 1, totalXp: "many" }));
  const fallback = loadGuestProgress(storage, fixedNow);
  assert.equal(fallback.totalXp, 0);
  assert.equal(fallback.updatedAt, fixedNow.toISOString());
});

test("The Counting Wilds maps every current lesson to a valid unique graph stage", () => {
  assert.deepEqual(validateWorldDefinition(countingWilds, seedSkills, seedLessons), {
    isValid: true,
    errors: [],
  });
  const playable = countingWilds.stages.filter((stage) => stage.kind === "playable");
  const releasedLessonIds = seedLessons
    .filter((lesson) => seedSkillById.get(lesson.skillId)?.releaseStatus === "available")
    .map((lesson) => lesson.id)
    .sort();
  assert.equal(playable.length, 19);
  assert.deepEqual(playable.map((stage) => stage.lessonId).sort(), releasedLessonIds);
  assert.equal(new Set(playable.map((stage) => stage.skillId)).size, playable.length);
  assert.equal(countingWilds.stages.filter((stage) => stage.kind === "future").length, 0);
});

test("World One stages stay inside the painted map with readable marker spacing", () => {
  assert.deepEqual(countingWilds.bounds, { width: 1672, height: 941 });
  for (const stage of countingWilds.stages) {
    assert.equal(stage.x >= 48 && stage.x <= countingWilds.bounds.width - 48, true, `${stage.id} needs horizontal marker clearance`);
    assert.equal(stage.y >= 48 && stage.y <= countingWilds.bounds.height - 48, true, `${stage.id} needs vertical marker clearance`);
  }
  for (let leftIndex = 0; leftIndex < countingWilds.stages.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < countingWilds.stages.length; rightIndex += 1) {
      const left = countingWilds.stages[leftIndex]!;
      const right = countingWilds.stages[rightIndex]!;
      assert.equal(Math.hypot(left.x - right.x, left.y - right.y) >= 100, true, `${left.id} and ${right.id} are too close`);
    }
  }
});

test("every real graph edge has one bounded authored geographic route", () => {
  const paths = buildWorldPaths(countingWilds, seedSkills);
  assert.deepEqual(
    countingWilds.visualRoutes.map((route) => route.pathId).sort(),
    paths.map((path) => path.id).sort(),
  );
  assert.equal(new Set(countingWilds.visualRoutes.map((route) => route.pathId)).size, paths.length);
  for (const path of paths) {
    assert.equal(path.waypoints.length > 0, true, `${path.id} needs a geographic waypoint`);
    for (const point of path.waypoints) {
      assert.equal(point.x >= 0 && point.x <= countingWilds.bounds.width, true);
      assert.equal(point.y >= 0 && point.y <= countingWilds.bounds.height, true);
    }
  }
});

test("world stones derive yellow, red, terminal, and future topology from graph edges", () => {
  const paths = buildWorldPaths(countingWilds, seedSkills);
  for (const stage of countingWilds.stages) {
    const outgoing = paths.filter((path) => path.fromStageId === stage.id).length;
    const topology = worldStageTopology(stage, paths);
    if (stage.kind === "future") assert.equal(topology, "future");
    else if (outgoing === 0) assert.equal(topology, "terminal");
    else if (outgoing === 1) assert.equal(topology, "single-route");
    else assert.equal(topology, "branching");
  }
  assert.equal(worldStageTopology(countingWilds.stages.find((stage) => stage.id === "stage-cardinality")!, paths), "branching");
  assert.equal(worldStageTopology(countingWilds.stages.find((stage) => stage.id === "stage-see-small")!, paths), "single-route");
});

test("fresh map progress opens graph roots, locks convergences, and keeps the frontier visible", () => {
  const progress = createGuestProgress(new Date("2026-08-12T00:00:00.000Z"));
  const views = buildWorldStageViews({
    definition: countingWilds,
    skills: seedSkills,
    lessons: seedLessons,
    progress,
    recommendedSkillId: subitizingSkill.id,
  });
  const bySkill = new Map(views.map((view) => [view.skill.id, view]));
  assert.equal(bySkill.get(subitizingSkill.id)?.progressState, "available");
  assert.equal(bySkill.get(subitizingSkill.id)?.recommended, true);
  assert.equal(bySkill.get("skill-cardinality")?.progressState, "locked");
  assert.equal(bySkill.get("skill-cardinality")?.replayable, false);
  assert.equal(bySkill.get("skill-missing-parts")?.progressState, "locked");
});

test("return illumination marks only a genuinely new graph-derived route", () => {
  const paths = buildWorldPaths(countingWilds, seedSkills);
  const path = paths.find((candidate) => candidate.fromStageId === "stage-see-small")!;
  const views = buildWorldStageViews({
    definition: countingWilds,
    skills: seedSkills,
    lessons: seedLessons,
    progress: createGuestProgress(),
  }).map((view) => view.stage.id === path.toStageId
    ? { ...view, progressState: "available" as const, replayable: true }
    : view);
  assert.equal(worldPathWasNewlyOpened(path, views, path.fromStageId, new Set([path.fromStageId])), true);
  assert.equal(worldPathWasNewlyOpened(path, views, path.fromStageId, new Set([path.fromStageId, path.toStageId])), false);
  assert.equal(worldPathWasNewlyOpened(path, views, path.fromStageId, null), false);
  assert.equal(worldPathWasNewlyOpened(path, views, "stage-count-once", new Set()), false);
});

test("an opened world stage stays replayable and a locked lesson cannot be entered by URL", () => {
  const cardinality = seedSkillById.get("skill-cardinality")!;
  const cardinalityLesson = seedLessonById.get("lesson-cardinality-lab")!;
  const startedState = {
    ...createInitialSkillState(cardinality.id),
    status: "learning" as const,
    totalAttempts: 1,
  };
  const progress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: { [cardinality.id]: startedState },
  };
  const startedActivity = worldLessonActivity(
    cardinalityLesson.id,
    countingWilds,
    seedSkills,
    seedLessons,
    progress,
  );
  assert.equal(startedActivity?.kind, "explore");
  assert.equal(startedActivity?.lessonId, cardinalityLesson.id);
  assert.equal(
    worldLessonActivity(cardinalityLesson.id, countingWilds, seedSkills, seedLessons, createGuestProgress()),
    null,
  );
});

test("placement proficiency is reflected on the world and remains replayable", () => {
  const placedState = {
    ...createProficientState(subitizingSkill.id, "2026-08-20T00:00:00.000Z"),
    proficiencySource: "placement" as const,
  };
  const progress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: { [subitizingSkill.id]: placedState },
  };
  const view = buildWorldStageViews({
    definition: countingWilds,
    skills: seedSkills,
    lessons: seedLessons,
    progress,
    now: new Date("2026-08-13T00:00:00.000Z"),
  }).find((candidate) => candidate.skill.id === subitizingSkill.id)!;
  assert.equal(view.progressState, "proficient");
  assert.equal(view.replayable, true);
  assert.equal(
    worldLessonActivity(subitizingLesson.id, countingWilds, seedSkills, seedLessons, progress)?.kind,
    "explore",
  );
});

test("review-due and mastered evidence keep distinct world progress treatments", () => {
  const dueState = createProficientState(subitizingSkill.id, "2026-08-13T00:00:00.000Z");
  const masteredState: SkillState = {
    ...dueState,
    masteryScore: 1,
    status: "mastered",
    reviewDueAt: null,
    masteredAt: "2026-08-15T00:00:00.000Z",
  };
  function worldStateFor(state: SkillState, now: Date) {
    return buildWorldStageViews({
      definition: countingWilds,
      skills: seedSkills,
      lessons: seedLessons,
      progress: { ...createGuestProgress(), skillStates: { [subitizingSkill.id]: state } },
      now,
    }).find((view) => view.skill.id === subitizingSkill.id)!;
  }
  const reviewDue = worldStateFor(dueState, new Date("2026-08-14T00:00:00.000Z"));
  const mastered = worldStateFor(masteredState, new Date("2026-08-16T00:00:00.000Z"));
  assert.equal(reviewDue.progressState, "review-due");
  assert.equal(reviewDue.replayable, true);
  assert.equal(mastered.progressState, "mastered");
  assert.equal(mastered.replayable, true);
  const dueProgress: LearnerProgress = {
    ...createGuestProgress(),
    skillStates: { [subitizingSkill.id]: dueState },
  };
  assert.equal(
    worldLessonActivity(
      subitizingLesson.id,
      countingWilds,
      seedSkills,
      seedLessons,
      dueProgress,
      new Date("2026-08-14T00:00:00.000Z"),
    )?.kind,
    "delayed-review",
  );
});

test("Pip's cosmetic world position persists separately and rejects unknown stages", () => {
  const { memory, storage } = createMemoryStorage();
  saveWorldPosition(storage, "stage-zero", countingWilds);
  assert.equal(loadWorldPosition(storage, countingWilds), "stage-zero");
  assert.equal(memory.get(WORLD_POSITION_KEY), "stage-zero");
  saveWorldPosition(storage, "missing-stage", countingWilds);
  assert.equal(loadWorldPosition(storage, countingWilds), "stage-zero");
  memory.set(WORLD_POSITION_KEY, "missing-stage");
  assert.equal(loadWorldPosition(storage, countingWilds), null);
  assert.equal(memory.has(GUEST_PROGRESS_KEY), false);
});

test("Mibble groups render exact, bounded mathematical collections with accessible group labels", () => {
  const seven = renderToStaticMarkup(CreatureGroup({ count: 7, label: "Seven Mibbles" }));
  assert.equal((seven.match(/data-math-creature="true"/g) ?? []).length, 7);
  assert.match(seven, /aria-label="Seven Mibbles"/);
  const bounded = renderToStaticMarkup(CreatureGroup({ count: 27 }));
  assert.equal((bounded.match(/data-math-creature="true"/g) ?? []).length, 20);
  const demonstration = renderToStaticMarkup(CreatureMathDemo());
  assert.equal((demonstration.match(/data-math-creature="true"/g) ?? []).length, 24);
  assert.match(demonstration, /Three Mibbles/);
  assert.match(demonstration, /Five Mibbles combined/);
});

test("illustrated creature and Pip states resolve to the intended World One assets", () => {
  assert.match(mibbleAssetFor("meadow", "calm"), /mibble_meadow_idle\.png$/);
  assert.match(mibbleAssetFor("meadow", "happy"), /mibble_meadow_happy\.png$/);
  assert.match(mibbleAssetFor("meadow", "happy", "touched"), /mibble_meadow_tapped\.png$/);
  assert.match(mibbleAssetFor("leaf", "curious"), /mibble_leaf\.png$/);
  assert.match(mibbleAssetFor("cave", "calm"), /mibble_cave\.png$/);
  assert.match(mibbleAssetFor("courier", "calm"), /mibble_village_sign\.png$/);
  assert.match(mibbleAssetFor("moon", "calm"), /mibble_hop\.png$/);
  assert.match(mibbleAssetFor("moon", "sleepy"), /mibble_sleep\.png$/);
  assert.match(pipAssetFor("idle"), /pip_idle\.png$/);
  assert.match(pipAssetFor("walking"), /pip_walk_1\.png$/);
  assert.match(pipAssetFor("celebrating"), /pip_happy\.png$/);
  assert.match(pipAssetFor("thinking"), /pip_thinking\.png$/);
  assert.match(pipAssetFor("pointing"), /pip_pointing\.png$/);
  assert.match(supportingCharacterAssetFor("orli", "explaining"), /archivist_explaining\.png$/);
  assert.match(supportingCharacterAssetFor("kivi", "explaining"), /splitter_splitting\.png$/);
});

test("illustrated mathematical actors keep exact counts, touched state, and zero", () => {
  const group = renderToStaticMarkup(CreatureGroup({ count: 5, touched: new Set([1]) }));
  assert.equal((group.match(/data-math-creature="true"/g) ?? []).length, 5);
  assert.equal((group.match(/data-creature-asset="[^"]*mibble_meadow_tapped\.png"/g) ?? []).length, 1);
  assert.match(group, /creature-actor-touched/);
  const zero = renderToStaticMarkup(CreatureGroup({ count: 0, label: "Empty collection" }));
  assert.equal((zero.match(/data-math-creature="true"/g) ?? []).length, 0);
  assert.match(zero, /No Mibbles here/);
});

test("ambient illustrated actors and lesson landmarks remain outside task counts", () => {
  const environment = resolveLessonEnvironment("skill-recognise-numerals");
  const markup = renderToStaticMarkup(LessonEnvironmentBackdrop({
    environment,
    safety: {
      isAssessment: false,
      countSensitive: false,
      showAmbientActors: true,
      showMathematicalSignage: true,
      pipMode: "guide",
      useCreatureActors: false,
    },
  }));
  assert.equal((markup.match(/data-creature-purpose="decorative"/g) ?? []).length, 2);
  assert.equal((markup.match(/data-math-creature="true"/g) ?? []).length, 0);
  assert.match(markup, /counting-wilds-background\.webp/);
  assert.match(markup, /symbol_village\.png/);
  assert.match(markup, /archivist_explaining\.png/);
  assert.match(supportingCharacterAssetFor("kivi", "happy"), /splitter_happy\.png$/);
  assert.match(lessonLandmarkAssetFor("balance-gate")?.src ?? "", /balance_gate\.png$/);
  assert.equal(lessonLandmarkAssetFor("meadow"), null);
});

test("every released lesson has a world-consistent environment", () => {
  assert.deepEqual(
    validateLessonEnvironments(countingWildsLessonEnvironments, seedSkills, seedLessons, countingWilds),
    { isValid: true, errors: [] },
  );
  assert.equal(countingWildsLessonEnvironments.length, 19);
  assert.equal(new Set(countingWildsLessonEnvironments.map((environment) => environment.scene)).size >= 7, true);
});

test("world lesson context round-trips valid stages and rejects mismatches", () => {
  const stage = countingWilds.stages.find((candidate) => candidate.id === "stage-zero")!;
  const href = buildWorldLessonHref(stage, countingWilds.id);
  const parsed = parseWorldLessonEntry(new URL(href, "http://mathworld.local"), countingWilds, stage.lessonId!);
  assert.deepEqual(parsed, {
    fromWorld: true,
    worldId: countingWilds.id,
    stageId: stage.id,
    lessonId: stage.lessonId,
    openStageIds: null,
  });
  assert.equal(buildWorldReturnHref(parsed, stage.skillId), `/world?return=${stage.skillId}&world=${countingWilds.id}&stage=${stage.id}`);
  const contextualHref = buildWorldLessonHref(stage, countingWilds.id, ["stage-count-once", stage.id]);
  const contextualEntry = parseWorldLessonEntry(new URL(contextualHref, "http://mathworld.local"), countingWilds, stage.lessonId!);
  assert.deepEqual(contextualEntry?.openStageIds, ["stage-count-once", stage.id]);
  assert.match(buildWorldReturnHref(contextualEntry, stage.skillId), /before=stage-count-once%2Cstage-zero/);
  assert.equal(parseWorldLessonEntry(new URL("http://mathworld.local/learn"), countingWilds, stage.lessonId!), null);
  const mismatched = new URL(href, "http://mathworld.local");
  mismatched.searchParams.set("stage", "stage-equality");
  assert.equal(parseWorldLessonEntry(mismatched, countingWilds, stage.lessonId!), null);
});

test("assessment scenery never adds countable actors, answer signage, or advance Pip cues", () => {
  const lesson = seedLessonById.get("lesson-recognise-numerals")!;
  const step = lesson.steps.find((candidate) => Boolean(candidate.assessment))!;
  const exercise = generateExerciseForStep(lesson, step, lesson.initialSeed);
  const environment = resolveLessonEnvironment(lesson.skillId);
  const safety = environmentPresentationSafety({ environment, step, exercise, hintLevel: 0 });
  assert.equal(safety.showAmbientActors, false);
  assert.equal(safety.showMathematicalSignage, false);
  assert.equal(safety.pipMode, "hidden");
  const markup = renderToStaticMarkup(LessonEnvironmentBackdrop({ environment, safety }));
  assert.doesNotMatch(markup, /data-ambient-actor-group|data-assessment-signage|data-math-creature/);
  assert.doesNotMatch(markup, /data-creature-purpose="decorative"/);
  assert.equal(exercise.response.mode, "choice");
  if (exercise.response.mode === "choice") {
    assert.doesNotMatch(markup, new RegExp(`>${exercise.response.expectedValue}<`));
  }
});

test("creature mathematics is limited to authored concrete uses", () => {
  const oneToOne = seedLessonById.get("lesson-count-each-object-once")!;
  const touchStep = oneToOne.steps.find((candidate) => candidate.interaction === "touch-count")!;
  const oneToOneEnvironment = resolveLessonEnvironment(oneToOne.skillId);
  assert.equal(shouldUseCreatureActors(oneToOneEnvironment, touchStep), true);
  assert.equal(environmentPresentationSafety({ environment: oneToOneEnvironment, step: touchStep, exercise: null }).showAmbientActors, false);

  const subitizing = seedLessonById.get("lesson-see-small-quantities")!;
  const structured = subitizing.steps.find((candidate) => candidate.representation === "structured-dots")!;
  const subitizingEnvironment = resolveLessonEnvironment(subitizing.skillId);
  assert.equal(shouldUseCreatureActors(subitizingEnvironment, structured), false);
  assert.equal(environmentPresentationSafety({ environment: subitizingEnvironment, step: structured, exercise: null }).showAmbientActors, true);

  const numberLine = seedLessonById.get("lesson-number-line-intuition")!;
  const lineStep = numberLine.steps.find((candidate) => candidate.representation === "number-line")!;
  assert.equal(shouldUseCreatureActors(resolveLessonEnvironment(numberLine.skillId), lineStep), false);
});

test("Mibble actor identity preserves totals through split, movement, combination, and zero", () => {
  const initial = creatureActorIds(7, "whole");
  const firstSplit = splitCreatureActors(7, 4, "whole");
  const movedSplit = splitCreatureActors(7, 3, "whole");
  assert.deepEqual([...firstSplit.partA, ...firstSplit.partB], initial);
  assert.deepEqual([...movedSplit.partA, ...movedSplit.partB], initial);
  assert.equal(new Set([...movedSplit.partA, ...movedSplit.partB]).size, 7);
  const combination = combineCreatureActors(3, 2, "join");
  assert.deepEqual(combination.combined, [...combination.first, ...combination.second]);
  assert.equal(creatureActorIds(0, "empty").length, 0);
});

test("interactive Mibbles expose generic touch controls and derived counted state", () => {
  const markup = renderToStaticMarkup(CreatureGroup({
    count: 3,
    touched: new Set([0]),
    onTouch: () => undefined,
  }));
  assert.equal((markup.match(/<button/g) ?? []).length, 3);
  assert.match(markup, /aria-pressed="true"/);
  assert.match(markup, /Countable Mibble, counted/);
  assert.doesNotMatch(markup, /Countable Mibble 3|Three countable/);
  const empty = renderToStaticMarkup(CreatureGroup({ count: 0 }));
  assert.equal((empty.match(/data-math-creature="true"/g) ?? []).length, 0);
});

test("the world supplies non-spatial navigation and explicit reduced-motion handling", () => {
  const mapSource = readFileSync(join(repositoryRoot, "components/world/world-map.tsx"), "utf8");
  const cssSource = readFileSync(join(repositoryRoot, "app/globals.css"), "utf8");
  assert.match(mapSource, /Every stage in World One/);
  assert.match(mapSource, /useReducedMotion/);
  assert.match(mapSource, /ArrowLeft/);
  assert.match(cssSource, /prefers-reduced-motion: reduce/);
  assert.match(cssSource, /stage-recommended.*animation: none/s);
});

test("the overworld uses the supplied artwork without permanent map lesson labels", () => {
  const mapSource = readFileSync(join(repositoryRoot, "components/world/world-map.tsx"), "utf8");
  const landscapeSource = readFileSync(join(repositoryRoot, "components/world/world-landscape.tsx"), "utf8");
  const artSource = readFileSync(join(repositoryRoot, "components/world/world-art.tsx"), "utf8");
  const cssSource = readFileSync(join(repositoryRoot, "app/globals.css"), "utf8");
  const manifest = JSON.parse(readFileSync(join(repositoryRoot, "public/assets/mathworld-world1-assets/asset-manifest.json"), "utf8")) as {
    coordinateSystem: { width: number; height: number };
    files: Record<string, unknown>;
  };
  assert.deepEqual(manifest.coordinateSystem, countingWilds.bounds);
  assert.match(landscapeSource, /counting-wilds-background\.webp/);
  assert.doesNotMatch(landscapeSource, /<svg|<path|<rect/);
  assert.match(artSource, /pipAssetFor\("idle"\)/);
  assert.match(artSource, /pipWalkingAssetFor\(1\)/);
  assert.match(artSource, /pipAssetFor\("celebrating"\)/);
  assert.match(artSource, /mibbleAssetFor\("meadow", "calm"\)/);
  assert.doesNotMatch(artSource, /WORLD_ART_ROOT|mathworld-world1-assets\/characters/);
  assert.doesNotMatch(mapSource, /world-region-label|world-landmark-label/);
  assert.match(mapSource, /aria-hidden="true" className="stage-node-label"/);
  assert.match(cssSource, /\.stage-node-label\s*\{[^}]*opacity:\s*0;[^}]*visibility:\s*hidden;/s);
  assert.match(cssSource, /\.world-stage-node:hover \.stage-node-label/);
  assert.match(cssSource, /\.world-stage-node:focus-visible \.stage-node-label/);
  assert.match(cssSource, /\.world-stage-node\[aria-pressed="true"\] \.stage-node-label/);
  assert.equal("sourceSheets" in manifest.files, false);
  assert.equal(existsSync(join(repositoryRoot, "public/assets/mathworld-world1-assets/source-sheets")), false);
});
