import assert from "node:assert/strict";
import test from "node:test";
import { arePrerequisitesMet, validateCurriculum } from "@/learning/curriculum/graph";
import { seedSkillById, seedSkills } from "@/learning/curriculum/seed";
import type { Attempt, LearnerProgress, Skill, SkillState } from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { resolveExercisePresentation } from "@/learning/exercises/presentation";
import { validateAnswer } from "@/learning/exercises/validation";
import { seedLessonById, seedLessons } from "@/learning/lessons/seed";
import { validateLessons } from "@/learning/lessons/validate";
import { isEvidenceProfileEligible } from "@/learning/mastery/evidence-eligibility";
import {
  createInitialSkillState,
  evidenceForAttempt,
  masteryStatusAt,
  updateMastery,
} from "@/learning/mastery/update-mastery";
import { MAX_XP_PER_EXERCISE } from "@/learning/progress/rewards";
import {
  applyExerciseAttempt,
  completeLessonStep,
  getLessonSession,
  nextExerciseSeed,
  retireAttemptedExercise,
} from "@/learning/sessions/exercise-session";
import { selectNextActivity } from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  CURRENT_PROGRESS_SCHEMA_VERSION,
  GUEST_PROGRESS_KEY,
  LEGACY_GUEST_PROGRESS_KEY,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";

const lesson = seedLessonById.get("lesson-see-small-quantities")!;
const skill = seedSkillById.get(lesson.skillId)!;
const assessedStep = lesson.steps.find((step) => step.id === "subitize-guided")!;
const initialExercise = generateExerciseForStep(lesson, assessedStep, lesson.initialSeed);
const foundations = [
  "skill-subitize-small-quantities",
  "skill-one-to-one-correspondence",
  "skill-stable-counting-order",
] as const;

function createAttempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: "attempt-1",
    exerciseId: "exercise-1",
    skillId: skill.id,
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

function submitExercise(
  progress: LearnerProgress,
  answer: string,
  attemptNumber: number,
) {
  return applyExerciseAttempt({
    progress,
    lessonId: lesson.id,
    initialSeed: lesson.initialSeed,
    exercise: initialExercise,
    skill,
    answer,
    validation: validateAnswer(initialExercise, answer),
    evidenceType: assessedStep.assessment!.evidenceType,
    representation: assessedStep.representation,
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
  assert.equal(seedSkills.length, 23);

  const cardinality = seedSkillById.get("skill-cardinality")!;
  assert.deepEqual(
    cardinality.prerequisites.map((prerequisite) => prerequisite.skillId),
    foundations,
  );
  assert.ok(foundations.every((id) => seedSkillById.get(id)!.prerequisites.length === 0));
  assert.equal(seedSkillById.get("skill-recognise-numerals")!.prerequisites.length, 0);

  const readyStates = Object.fromEntries(
    foundations.map((id) => [id, createProficientState(id)]),
  );
  assert.equal(arePrerequisitesMet(cardinality, readyStates), true);
  assert.equal(
    arePrerequisitesMet(cardinality, {
      ...readyStates,
      [foundations[0]]: { ...readyStates[foundations[0]]!, status: "learning" },
    }),
    false,
  );
});

test("curriculum validation reports missing references, duplicate edges, and cycles", () => {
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
  const result = validateCurriculum(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((error) => error.includes("cycle")));
  assert.ok(result.errors.some((error) => error.includes("missing prerequisite")));
  assert.ok(result.errors.some((error) => error.includes("repeats prerequisite")));
});

test("all released lessons form complete, validated journeys with retained review", () => {
  assert.deepEqual(validateLessons(seedLessons, seedSkills), { isValid: true, errors: [] });
  assert.equal(seedLessons.length, 6);

  for (const exemplar of seedLessons) {
    const phases = new Set(exemplar.steps.map((step) => step.phase));
    for (const phase of ["see", "touch", "discover", "guided", "independent", "explain", "transfer", "review"]) {
      assert.ok(phases.has(phase as never), `${exemplar.id} is missing ${phase}`);
    }
    assert.equal(exemplar.reviewStep.assessment?.evidenceType, "delayed-review");
    assert.ok(exemplar.steps.some((step) => step.hints.length >= 2));
    assert.ok(exemplar.steps.some((step) => step.assessment?.evidenceType === "transfer"));
    const independentRepresentations = exemplar.steps
      .filter((step) => step.assessment?.evidenceType === "independent")
      .map((step) => step.representation);
    assert.ok(!independentRepresentations.includes(exemplar.reviewStep.representation));
  }
});

test("lesson validation rejects transfer evidence that keeps full support", () => {
  const transferIndex = lesson.steps.findIndex(
    (step) => step.assessment?.evidenceType === "transfer",
  );
  const transfer = lesson.steps[transferIndex]!;
  const invalidLesson = {
    ...lesson,
    steps: lesson.steps.map((step, index) =>
      index === transferIndex
        ? {
            ...transfer,
            assessment: {
              ...transfer.assessment!,
              difficulty: { ...transfer.assessment!.difficulty, visualSupport: "full" as const },
            },
          }
        : step,
    ),
  };
  assert.ok(
    validateLessons([invalidLesson], seedSkills).errors.some((error) =>
      error.includes("full visual support"),
    ),
  );
});

test("generation is deterministic and representation metadata changes presentation", () => {
  assert.deepEqual(
    generateExerciseForStep(lesson, assessedStep, 42),
    generateExerciseForStep(lesson, assessedStep, 42),
  );

  const cardinalityLesson = seedLessonById.get("lesson-cardinality-lab")!;
  const storyStep = cardinalityLesson.steps.find((step) => step.id === "cardinality-transfer")!;
  const storyExercise = generateExerciseForStep(cardinalityLesson, storyStep, 42);
  const storyPresentation = resolveExercisePresentation(storyExercise);
  assert.equal(storyPresentation.showStoryOnly, true);
  assert.equal(storyPresentation.showConcreteObjects, false);

  const additionLesson = seedLessonById.get("lesson-addition-combining-studio")!;
  const equationStep = additionLesson.steps.find((step) => step.id === "addition-independent-total")!;
  const equationExercise = generateExerciseForStep(additionLesson, equationStep, 42);
  const equationPresentation = resolveExercisePresentation(equationExercise);
  assert.equal(equationPresentation.showEquationOnly, true);
  assert.equal(equationPresentation.showConcreteObjects, false);

  assert.equal(isEvidenceProfileEligible(storyExercise, "transfer"), true);
  assert.equal(
    isEvidenceProfileEligible(
      { ...storyExercise, difficulty: { ...storyExercise.difficulty, visualSupport: "full" } },
      "transfer",
    ),
    false,
  );
});

test("validation reports a targeted misconception without UI knowledge", () => {
  const wrong = initialExercise.payload.choices!.find(
    (choice) => choice.value !== initialExercise.expectedAnswer,
  )!;
  const result = validateAnswer(initialExercise, wrong.value);
  assert.equal(result.isCorrect, false);
  assert.equal(result.misconceptionId, "subitizing-counting-is-only-way");
});

test("ordinary evidence establishes proficiency, not retained mastery", () => {
  assert.equal(evidenceForAttempt(createAttempt({ evidenceType: "guided" })), 0.1);
  assert.equal(evidenceForAttempt(createAttempt({ evidenceType: "independent" })), 0.2);
  assert.equal(evidenceForAttempt(createAttempt({ evidenceType: "transfer" })), 0.28);
  assert.equal(evidenceForAttempt(createAttempt({ evidenceType: "delayed-review" })), 0.3);
  assert.equal(
    evidenceForAttempt(createAttempt({ evidenceType: "independent", hintsUsed: 2, strongestHintLevel: 2 })),
    0.13,
  );

  let state = createInitialSkillState(skill.id);
  for (const attempt of [
    createAttempt({ id: "g-1", evidenceType: "guided" }),
    createAttempt({ id: "g-2", evidenceType: "guided" }),
    createAttempt({ id: "i-1" }),
    createAttempt({ id: "i-2" }),
    createAttempt({ id: "t-1", evidenceType: "transfer" }),
  ]) {
    state = updateMastery(state, attempt, skill);
  }

  assert.equal(state.status, "proficient");
  assert.equal(state.masteredAt, null);
  assert.equal(state.reviewDueAt, "2026-08-14T12:00:00.000Z");
  assert.equal(masteryStatusAt(state, new Date("2026-08-15T00:00:00.000Z")), "review-due");
});

test("only a due delayed review can establish retained mastery", () => {
  const proficient = createProficientState(skill.id);
  const passed = updateMastery(
    proficient,
    createAttempt({
      id: "retained",
      evidenceType: "delayed-review",
      attemptedAt: "2026-08-15T12:00:00.000Z",
    }),
    skill,
  );
  assert.equal(passed.status, "mastered");
  assert.equal(passed.reviewDueAt, null);
  assert.equal(passed.masteredAt, "2026-08-15T12:00:00.000Z");

  const failed = updateMastery(
    proficient,
    createAttempt({
      id: "forgotten",
      evidenceType: "delayed-review",
      attemptedAt: "2026-08-15T12:00:00.000Z",
      validation: {
        isCorrect: false,
        normalizedAnswer: "4",
        expectedAnswer: "5",
        feedback: "Rebuild",
      },
    }),
    skill,
  );
  assert.equal(failed.status, "learning");
  assert.equal(failed.evidenceByType.independent.successfulAttempts, 2);
  assert.equal(failed.evidenceByType["delayed-review"].totalAttempts, 1);
});

test("a review submitted before its due time is rejected as mastery evidence", () => {
  const reviewExercise = generateExerciseForStep(lesson, lesson.reviewStep, lesson.initialSeed);
  const progress: LearnerProgress = {
    ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    skillStates: { [skill.id]: createProficientState(skill.id) },
  };
  const applied = applyExerciseAttempt({
    progress,
    lessonId: lesson.id,
    initialSeed: lesson.initialSeed,
    exercise: reviewExercise,
    skill,
    answer: reviewExercise.expectedAnswer,
    validation: validateAnswer(reviewExercise, reviewExercise.expectedAnswer),
    evidenceType: "delayed-review",
    representation: lesson.reviewStep.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "early-review",
    attemptedAt: "2026-08-12T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
  assert.equal(applied.progress.skillStates[skill.id]?.status, "proficient");
});

test("review exercises are fresh and failed reviews advance the deterministic seed", () => {
  const independentStep = lesson.steps.find((step) => step.id === "subitize-independent")!;
  const immediate = generateExerciseForStep(lesson, independentStep, lesson.initialSeed);
  const review = generateExerciseForStep(lesson, lesson.reviewStep, lesson.initialSeed);
  assert.notEqual(review.id, immediate.id);
  assert.notEqual(review.representation, immediate.representation);

  const attemptedProgress: LearnerProgress = {
    ...createGuestProgress(),
    attempts: [createAttempt({ exerciseId: review.id, validation: { ...createAttempt().validation, isCorrect: false } })],
  };
  const retired = retireAttemptedExercise(attemptedProgress, lesson.id, lesson.initialSeed, review.id);
  const nextSession = getLessonSession(retired, lesson.id, lesson.initialSeed);
  assert.equal(nextSession.currentSeed, nextExerciseSeed(lesson.initialSeed));
  assert.notEqual(
    generateExerciseForStep(lesson, lesson.reviewStep, nextSession.currentSeed).id,
    review.id,
  );
});

test("advanced exploration earns effort but cannot bypass prerequisites", () => {
  const cardinalityLesson = seedLessonById.get("lesson-cardinality-lab")!;
  const cardinalitySkill = seedSkillById.get(cardinalityLesson.skillId)!;
  const independent = cardinalityLesson.steps.find((step) => step.id === "cardinality-independent")!;
  const exercise = generateExerciseForStep(cardinalityLesson, independent, cardinalityLesson.initialSeed);
  const applied = applyExerciseAttempt({
    progress: createGuestProgress(),
    lessonId: cardinalityLesson.id,
    initialSeed: cardinalityLesson.initialSeed,
    exercise,
    skill: cardinalitySkill,
    answer: exercise.expectedAnswer,
    validation: validateAnswer(exercise, exercise.expectedAnswer),
    evidenceType: independent.assessment!.evidenceType,
    representation: independent.representation,
    hintsUsed: 0,
    strongestHintLevel: 0,
    attemptId: "explore-cardinality",
    attemptedAt: "2026-08-11T12:00:00.000Z",
  });
  assert.equal(applied.acceptedForCompletion, true);
  assert.equal(applied.acceptedForMastery, false);
  assert.equal(applied.progress.totalXp, 10);
  assert.equal(applied.progress.skillStates[cardinalitySkill.id], undefined);

  const exploredSession: LearnerProgress = {
    ...applied.progress,
    lessonSessions: {
      ...applied.progress.lessonSessions,
      [cardinalityLesson.id]: {
        ...getLessonSession(applied.progress, cardinalityLesson.id, cardinalityLesson.initialSeed),
        currentStepIndex: 3,
      },
    },
  };
  assert.equal(
    selectNextActivity(seedSkills, seedLessons, exploredSession)?.lessonId,
    lesson.id,
  );
});

test("guided selection starts at foundations, resumes work, and prioritises due review", () => {
  const fresh = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  assert.deepEqual(selectNextActivity(seedSkills, seedLessons, fresh)?.lessonId, lesson.id);

  const learning: LearnerProgress = {
    ...fresh,
    skillStates: { [skill.id]: { ...createInitialSkillState(skill.id), status: "learning" } },
  };
  assert.equal(selectNextActivity(seedSkills, seedLessons, learning)?.kind, "strengthen-foundation");

  const due: LearnerProgress = {
    ...learning,
    skillStates: { [skill.id]: createProficientState(skill.id, "2026-08-10T00:00:00.000Z") },
  };
  assert.equal(
    selectNextActivity(seedSkills, seedLessons, due, new Date("2026-08-11T00:00:00.000Z"))?.kind,
    "delayed-review",
  );
});

test("XP from one generated exercise cannot exceed ten and replay adds no evidence", () => {
  let progress = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const wrongAnswer = initialExercise.payload.choices!.find(
    (choice) => choice.value !== initialExercise.expectedAnswer,
  )!.value;

  progress = submitExercise(progress, wrongAnswer, 1).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitExercise(progress, wrongAnswer, 2).progress;
  assert.equal(progress.totalXp, 5);
  const correct = submitExercise(progress, initialExercise.expectedAnswer, 3);
  assert.equal(correct.progress.totalXp, MAX_XP_PER_EXERCISE);
  const replay = submitExercise(correct.progress, initialExercise.expectedAnswer, 4);
  assert.equal(replay.acceptedForMastery, false);
  assert.equal(replay.progress.totalXp, MAX_XP_PER_EXERCISE);
  assert.equal(replay.progress.skillStates[skill.id]?.successfulAttempts, 1);
  assert.equal(replay.progress.attempts.length, 4);
});

test("the lesson cursor and deterministic seed survive persisted reload", () => {
  const completed = submitExercise(
    createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    initialExercise.expectedAnswer,
    1,
  ).progress;
  const advanced = completeLessonStep(
    completed,
    lesson.id,
    lesson.initialSeed,
    assessedStep.id,
    4,
    initialExercise.id,
  );
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, advanced);
  const session = getLessonSession(loadGuestProgress(storage), lesson.id, lesson.initialSeed);
  assert.equal(session.currentStepIndex, 4);
  assert.ok(session.completedStepIds.includes(assessedStep.id));
  assert.equal(session.currentSeed, nextExerciseSeed(lesson.initialSeed));
});

test("guest progress round-trips and version-three mastery migrates conservatively", () => {
  const { memory, storage } = createMemoryStorage();
  const current = {
    ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    totalXp: 15,
  };
  saveGuestProgress(storage, current);
  assert.ok(memory.has(GUEST_PROGRESS_KEY));
  assert.deepEqual(loadGuestProgress(storage), current);

  const oldState = createProficientState(skill.id);
  memory.set(
    GUEST_PROGRESS_KEY,
    JSON.stringify({
      ...current,
      schemaVersion: 3,
      skillStates: {
        [skill.id]: {
          skillId: oldState.skillId,
          masteryScore: oldState.masteryScore,
          successfulAttempts: oldState.successfulAttempts,
          totalAttempts: oldState.totalAttempts,
          evidenceByType: oldState.evidenceByType,
          status: "mastered",
          lastPracticedAt: oldState.lastPracticedAt,
          reviewDueAt: oldState.reviewDueAt,
        },
      },
    }),
  );
  const migrated = loadGuestProgress(storage);
  assert.equal(migrated.schemaVersion, CURRENT_PROGRESS_SCHEMA_VERSION);
  assert.equal(migrated.skillStates[skill.id]?.status, "proficient");
  assert.equal(migrated.skillStates[skill.id]?.masteredAt, null);
});

test("version-one progress migrates and malformed data falls back safely", () => {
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

  memory.set(
    LEGACY_GUEST_PROGRESS_KEY,
    JSON.stringify({ schemaVersion: 1, learnerId: "guest", totalXp: "many" }),
  );
  const fallback = loadGuestProgress(storage, fixedNow);
  assert.equal(fallback.schemaVersion, CURRENT_PROGRESS_SCHEMA_VERSION);
  assert.equal(fallback.totalXp, 0);
  assert.equal(fallback.updatedAt, fixedNow.toISOString());
});
