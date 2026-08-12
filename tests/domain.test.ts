import assert from "node:assert/strict";
import test from "node:test";
import { arePrerequisitesMet, validateCurriculum } from "@/learning/curriculum/graph";
import { seedSkillById, seedSkills } from "@/learning/curriculum/seed";
import type { Attempt, LearnerProgress, Skill } from "@/learning/domain/types";
import { generateExerciseForStep } from "@/learning/exercises/generators";
import { validateAnswer } from "@/learning/exercises/validation";
import { seedLessons } from "@/learning/lessons/seed";
import { validateLessons } from "@/learning/lessons/validate";
import {
  createInitialSkillState,
  evidenceForAttempt,
  updateMastery,
} from "@/learning/mastery/update-mastery";
import { MAX_XP_PER_EXERCISE } from "@/learning/progress/rewards";
import {
  applyExerciseAttempt,
  completeLessonStep,
  getLessonSession,
  nextExerciseSeed,
} from "@/learning/sessions/exercise-session";
import { selectNextSkill } from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  CURRENT_PROGRESS_SCHEMA_VERSION,
  GUEST_PROGRESS_KEY,
  LEGACY_GUEST_PROGRESS_KEY,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";

const lesson = seedLessons[0]!;
const skill = seedSkillById.get(lesson.skillId)!;
const assessedStep = lesson.steps.find(
  (step) => step.id === "cardinality-guided-count",
)!;
const initialExercise = generateExerciseForStep(
  lesson,
  assessedStep,
  lesson.initialSeed,
);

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

test("the seed curriculum is a valid, branching concept graph", () => {
  assert.deepEqual(validateCurriculum(seedSkills), { isValid: true, errors: [] });
  assert.equal(seedSkills.length, 23);
  assert.equal("difficulty" in skill, false);
  assert.ok(seedSkills.every((candidate) => candidate.mathematicalIdea.length > 20));

  const conceptsDependingOnCardinality = seedSkills.filter((candidate) =>
    candidate.prerequisites.some(
      (prerequisite) => prerequisite.skillId === "skill-cardinality",
    ),
  );
  assert.ok(conceptsDependingOnCardinality.length >= 3);

  const compose = seedSkillById.get("skill-compose-decompose-quantities")!;
  assert.equal(arePrerequisitesMet(compose, { "skill-cardinality": 0.8 }), true);
  assert.equal(arePrerequisitesMet(compose, { "skill-cardinality": 0.79 }), false);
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

test("the exemplar lessons form validated teaching sequences", () => {
  assert.deepEqual(validateLessons(seedLessons, seedSkills), {
    isValid: true,
    errors: [],
  });
  assert.equal(seedLessons.length, 3);

  for (const exemplar of seedLessons) {
    const phases = new Set(exemplar.steps.map((step) => step.phase));
    for (const phase of [
      "see",
      "touch",
      "discover",
      "guided",
      "independent",
      "explain",
      "transfer",
      "review",
    ]) {
      assert.ok(phases.has(phase as never), `${exemplar.id} is missing ${phase}`);
    }
    assert.ok(exemplar.steps.some((step) => step.hints.length >= 2));
    assert.ok(exemplar.steps.some((step) => step.assessment?.evidenceType === "transfer"));
  }
});

test("exercise generation is deterministic and difficulty stays in generators", () => {
  const first = generateExerciseForStep(lesson, assessedStep, 42);
  const second = generateExerciseForStep(lesson, assessedStep, 42);
  assert.deepEqual(first, second);
  assert.ok(first.payload.choices?.some((choice) => choice.value === first.expectedAnswer));
  assert.ok((first.payload.quantity ?? 0) >= first.difficulty.quantityRange.min);
  assert.ok((first.payload.quantity ?? 0) <= first.difficulty.quantityRange.max);
  assert.equal(validateAnswer(first, ` ${first.expectedAnswer}.0 `).isCorrect, true);
});

test("validation reports the targeted misconception without UI knowledge", () => {
  const wrong = initialExercise.payload.choices!.find(
    (choice) => choice.value !== initialExercise.expectedAnswer,
  )!;
  const result = validateAnswer(initialExercise, wrong.value);
  assert.equal(result.isCorrect, false);
  assert.equal(result.misconceptionId, "quantity-one-to-one-correspondence");
  assert.match(result.feedback, /track|spark|count/i);
});

test("mastery distinguishes guided, independent, transfer, recovery, and hints", () => {
  const guided = createAttempt({ evidenceType: "guided" });
  const independent = createAttempt({ evidenceType: "independent" });
  const transfer = createAttempt({ evidenceType: "transfer" });
  const recovery = createAttempt({ evidenceType: "misconception-recovery" });
  const delayedReview = createAttempt({ evidenceType: "delayed-review" });
  const hintedIndependent = createAttempt({
    evidenceType: "independent",
    hintsUsed: 2,
    strongestHintLevel: 2,
  });

  assert.equal(evidenceForAttempt(guided), 0.1);
  assert.equal(evidenceForAttempt(independent), 0.2);
  assert.equal(evidenceForAttempt(transfer), 0.28);
  assert.equal(evidenceForAttempt(recovery), 0.16);
  assert.equal(evidenceForAttempt(delayedReview), 0.3);
  assert.equal(evidenceForAttempt(hintedIndependent), 0.13);

  let state = createInitialSkillState(skill.id);
  state = updateMastery(state, guided, skill);
  state = updateMastery(state, createAttempt({ id: "i-1" }), skill);
  state = updateMastery(state, createAttempt({ id: "i-2" }), skill);
  state = updateMastery(state, createAttempt({ id: "t-1", evidenceType: "transfer" }), skill);
  state = updateMastery(state, createAttempt({ id: "i-3" }), skill);

  assert.equal(state.status, "mastered");
  assert.equal(state.evidenceByType.guided.successfulAttempts, 1);
  assert.equal(state.evidenceByType.independent.successfulAttempts, 3);
  assert.equal(state.evidenceByType.transfer.successfulAttempts, 1);
});

test("guided success alone cannot establish mastery", () => {
  let state = createInitialSkillState(skill.id);
  for (let index = 0; index < 10; index += 1) {
    state = updateMastery(
      state,
      createAttempt({ id: `guided-${index}`, evidenceType: "guided" }),
      skill,
    );
  }
  assert.equal(state.masteryScore, 1);
  assert.equal(state.status, "learning");
});

test("XP from one generated exercise cannot exceed ten", () => {
  let progress = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const wrongAnswer = initialExercise.payload.choices!.find(
    (choice) => choice.value !== initialExercise.expectedAnswer,
  )!.value;

  progress = submitExercise(progress, wrongAnswer, 1).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitExercise(progress, wrongAnswer, 2).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitExercise(progress, initialExercise.expectedAnswer, 3).progress;
  assert.equal(progress.totalXp, MAX_XP_PER_EXERCISE);
  progress = submitExercise(progress, initialExercise.expectedAnswer, 4).progress;
  assert.equal(progress.totalXp, MAX_XP_PER_EXERCISE);
});

test("repeated incorrect submissions cannot farm XP but remain evidence", () => {
  let progress = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const wrongAnswer = initialExercise.payload.choices!.find(
    (choice) => choice.value !== initialExercise.expectedAnswer,
  )!.value;

  for (let index = 1; index <= 4; index += 1) {
    progress = submitExercise(progress, wrongAnswer, index).progress;
  }
  assert.equal(progress.totalXp, 5);
  assert.equal(progress.attempts.length, 4);
  assert.equal(progress.skillStates[skill.id]?.totalAttempts, 4);
});

test("the lesson step and deterministic seed survive persisted reload", () => {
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
    5,
    initialExercise.id,
  );
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, advanced);
  const reloaded = loadGuestProgress(storage);
  const session = getLessonSession(reloaded, lesson.id, lesson.initialSeed);

  assert.equal(session.currentStepIndex, 5);
  assert.ok(session.completedStepIds.includes(assessedStep.id));
  assert.equal(session.currentSeed, nextExerciseSeed(lesson.initialSeed));
});

test("a completed exercise replay cannot add mastery or XP", () => {
  const firstResult = submitExercise(
    createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    initialExercise.expectedAnswer,
    1,
  );
  const replay = submitExercise(firstResult.progress, initialExercise.expectedAnswer, 2);

  assert.equal(replay.acceptedForMastery, false);
  assert.equal(replay.progress.totalXp, 10);
  assert.equal(replay.progress.skillStates[skill.id]?.masteryScore, 0.1);
  assert.equal(replay.progress.skillStates[skill.id]?.successfulAttempts, 1);
});

test("adaptive selection prioritises due review", () => {
  const progress: LearnerProgress = {
    ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    skillStates: {
      [skill.id]: {
        ...createInitialSkillState(skill.id),
        status: "mastered",
        masteryScore: 0.9,
        successfulAttempts: 4,
        totalAttempts: 4,
        reviewDueAt: "2026-08-10T00:00:00.000Z",
      },
    },
  };
  assert.equal(
    selectNextSkill(seedSkills, progress, new Date("2026-08-11T00:00:00.000Z"))?.id,
    skill.id,
  );
});

test("guest progress round-trips through the current storage key", () => {
  const { memory, storage } = createMemoryStorage();
  const progress = {
    ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    totalXp: 15,
  };
  saveGuestProgress(storage, progress);
  assert.ok(memory.has(GUEST_PROGRESS_KEY));
  assert.deepEqual(loadGuestProgress(storage), progress);
});

test("version-two progress migrates evidence and lesson cursor fields", () => {
  const { memory, storage } = createMemoryStorage();
  const completed = submitExercise(
    createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    initialExercise.expectedAnswer,
    1,
  ).progress;
  const legacyAttempt = { ...completed.attempts[0] } as Record<string, unknown>;
  delete legacyAttempt.evidenceType;
  delete legacyAttempt.representation;
  delete legacyAttempt.strongestHintLevel;
  const legacySkillState = { ...completed.skillStates[skill.id] } as Record<string, unknown>;
  delete legacySkillState.evidenceByType;
  const legacySession = { ...completed.lessonSessions[lesson.id] } as Record<string, unknown>;
  delete legacySession.currentStepIndex;
  delete legacySession.completedStepIds;

  memory.set(
    GUEST_PROGRESS_KEY,
    JSON.stringify({
      ...completed,
      schemaVersion: 2,
      attempts: [legacyAttempt],
      skillStates: { [skill.id]: legacySkillState },
      lessonSessions: { [lesson.id]: legacySession },
    }),
  );
  const migrated = loadGuestProgress(storage);
  assert.equal(migrated.schemaVersion, CURRENT_PROGRESS_SCHEMA_VERSION);
  assert.equal(migrated.attempts[0]?.evidenceType, "independent");
  assert.equal(migrated.lessonSessions[lesson.id]?.currentStepIndex, 0);
  assert.equal(
    migrated.skillStates[skill.id]?.evidenceByType.independent.successfulAttempts,
    1,
  );
});

test("valid version-one progress migrates and malformed data falls back safely", () => {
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
  assert.equal(loadGuestProgress(storage).schemaVersion, 3);

  memory.set(
    LEGACY_GUEST_PROGRESS_KEY,
    JSON.stringify({ schemaVersion: 1, learnerId: "guest", totalXp: "many" }),
  );
  const fallback = loadGuestProgress(storage, fixedNow);
  assert.equal(fallback.schemaVersion, 3);
  assert.equal(fallback.totalXp, 0);
  assert.equal(fallback.updatedAt, fixedNow.toISOString());
});
