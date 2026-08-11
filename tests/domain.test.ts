import assert from "node:assert/strict";
import test from "node:test";
import { arePrerequisitesMet, validateCurriculum } from "@/learning/curriculum/graph";
import { seedSkills } from "@/learning/curriculum/seed";
import type { Attempt, LearnerProgress, Skill } from "@/learning/domain/types";
import { generateQuantityRecognition } from "@/learning/exercises/generators/quantity-recognition";
import { validateAnswer } from "@/learning/exercises/validation";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { MAX_XP_PER_EXERCISE } from "@/learning/progress/rewards";
import {
  advanceCompletedExercise,
  applyExerciseAttempt,
  getLessonSession,
  INITIAL_QUANTITY_SEED,
  nextExerciseSeed,
  QUANTITY_LESSON_ID,
} from "@/learning/sessions/exercise-session";
import { selectNextSkill } from "@/learning/sessions/select-next-skill";
import {
  createGuestProgress,
  GUEST_PROGRESS_KEY,
  LEGACY_GUEST_PROGRESS_KEY,
  loadGuestProgress,
  saveGuestProgress,
} from "@/learning/storage/guest-progress";

const firstSkill = seedSkills[0]!;
const secondSkill = seedSkills[1]!;
const initialExercise = generateQuantityRecognition(INITIAL_QUANTITY_SEED);

function createAttempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: "attempt-1",
    exerciseId: "exercise-1",
    skillId: firstSkill.id,
    answer: "3",
    validation: {
      isCorrect: true,
      normalizedAnswer: "3",
      expectedAnswer: "3",
      feedback: "Correct",
    },
    hintsUsed: 0,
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
    lessonId: QUANTITY_LESSON_ID,
    initialSeed: INITIAL_QUANTITY_SEED,
    exercise: initialExercise,
    skill: firstSkill,
    answer,
    validation: validateAnswer(initialExercise, answer),
    hintsUsed: 0,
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

test("the seed curriculum is a valid prerequisite graph", () => {
  assert.deepEqual(validateCurriculum(seedSkills), { isValid: true, errors: [] });
  assert.equal(seedSkills.length, 5);
  assert.equal(arePrerequisitesMet(secondSkill, { [firstSkill.id]: 0.8 }), true);
  assert.equal(arePrerequisitesMet(secondSkill, { [firstSkill.id]: 0.79 }), false);
});

test("curriculum validation reports missing references and cycles", () => {
  const invalid: Skill[] = [
    { ...firstSkill, id: "a", prerequisites: [{ skillId: "b", requiredMastery: 0.8 }] },
    { ...firstSkill, id: "b", prerequisites: [{ skillId: "a", requiredMastery: 0.8 }] },
    { ...firstSkill, id: "c", prerequisites: [{ skillId: "missing", requiredMastery: 0.8 }] },
  ];
  const result = validateCurriculum(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((error) => error.includes("cycle")));
  assert.ok(result.errors.some((error) => error.includes("missing prerequisite")));
});

test("exercise generation remains deterministic", () => {
  const first = generateQuantityRecognition(42);
  const second = generateQuantityRecognition(42);
  assert.deepEqual(first, second);
  assert.ok(first.payload.options?.includes(Number(first.expectedAnswer)));
  assert.equal(validateAnswer(first, ` ${first.expectedAnswer}.0 `).isCorrect, true);
  assert.equal(validateAnswer(first, "999").misconceptionId, "quantity-one-to-one-correspondence");
});

test("mastery requires repeated evidence and remains independent from XP", () => {
  const initial = createInitialSkillState(firstSkill.id);
  const noXpCorrect = createAttempt({ earnedXp: 0 });
  const afterOne = updateMastery(initial, noXpCorrect, firstSkill);
  const afterHint = updateMastery(initial, createAttempt({ hintsUsed: 1 }), firstSkill);

  assert.equal(afterOne.status, "learning");
  assert.equal(afterOne.masteryScore, 0.22);
  assert.equal(afterHint.masteryScore, 0.12);

  let repeated = initial;
  for (let index = 0; index < 4; index += 1) {
    repeated = updateMastery(repeated, createAttempt({ id: `mastery-${index}` }), firstSkill);
  }
  assert.equal(repeated.status, "mastered");
  assert.equal(repeated.successfulAttempts, 4);
});

test("XP from one generated exercise cannot exceed ten", () => {
  let progress = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const wrongAnswer = initialExercise.payload.options?.find(
    (option) => String(option) !== initialExercise.expectedAnswer,
  );
  assert.notEqual(wrongAnswer, undefined);

  progress = submitExercise(progress, String(wrongAnswer), 1).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitExercise(progress, String(wrongAnswer), 2).progress;
  assert.equal(progress.totalXp, 5);
  progress = submitExercise(progress, initialExercise.expectedAnswer, 3).progress;
  assert.equal(progress.totalXp, MAX_XP_PER_EXERCISE);
  progress = submitExercise(progress, initialExercise.expectedAnswer, 4).progress;
  assert.equal(progress.totalXp, MAX_XP_PER_EXERCISE);
});

test("repeated incorrect submissions cannot farm XP but remain recorded", () => {
  let progress = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const wrongAnswer = initialExercise.payload.options?.find(
    (option) => String(option) !== initialExercise.expectedAnswer,
  );

  for (let index = 1; index <= 4; index += 1) {
    progress = submitExercise(progress, String(wrongAnswer), index).progress;
  }

  assert.equal(progress.totalXp, 5);
  assert.equal(progress.attempts.length, 4);
  assert.equal(progress.skillStates[firstSkill.id]?.totalAttempts, 4);
});

test("the exercise cursor survives persisted reload after advancing", () => {
  const completed = submitExercise(
    createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    initialExercise.expectedAnswer,
    1,
  ).progress;
  const advanced = advanceCompletedExercise(
    completed,
    QUANTITY_LESSON_ID,
    INITIAL_QUANTITY_SEED,
    initialExercise.id,
  );
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, advanced);
  const reloaded = loadGuestProgress(storage);
  const session = getLessonSession(
    reloaded,
    QUANTITY_LESSON_ID,
    INITIAL_QUANTITY_SEED,
  );

  assert.equal(session.currentSeed, nextExerciseSeed(INITIAL_QUANTITY_SEED));
  assert.notEqual(generateQuantityRecognition(session.currentSeed).id, initialExercise.id);
});

test("a completed exercise replay cannot add mastery or XP after reload", () => {
  const firstResult = submitExercise(
    createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    initialExercise.expectedAnswer,
    1,
  );
  const { storage } = createMemoryStorage();
  saveGuestProgress(storage, firstResult.progress);
  const reloaded = loadGuestProgress(storage);
  const replay = submitExercise(reloaded, initialExercise.expectedAnswer, 2);

  assert.equal(replay.acceptedForMastery, false);
  assert.equal(replay.progress.totalXp, 10);
  assert.equal(replay.progress.skillStates[firstSkill.id]?.masteryScore, 0.22);
  assert.equal(replay.progress.skillStates[firstSkill.id]?.successfulAttempts, 1);
});

test("adaptive selection prioritises due review", () => {
  const progress: LearnerProgress = {
    ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")),
    skillStates: {
      [firstSkill.id]: {
        ...createInitialSkillState(firstSkill.id),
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
    firstSkill.id,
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

test("valid version-one progress migrates and malformed data falls back safely", () => {
  const fixedNow = new Date("2026-08-12T00:00:00.000Z");
  const { memory, storage } = createMemoryStorage();
  const current = createGuestProgress(new Date("2026-08-11T00:00:00.000Z"));
  const { lessonSessions: _lessonSessions, ...versionOneFields } = current;
  assert.deepEqual(_lessonSessions, {});
  memory.set(
    LEGACY_GUEST_PROGRESS_KEY,
    JSON.stringify({ ...versionOneFields, schemaVersion: 1 }),
  );
  const migrated = loadGuestProgress(storage, fixedNow);
  assert.equal(migrated.schemaVersion, 2);
  assert.deepEqual(migrated.lessonSessions, {});

  memory.set(
    LEGACY_GUEST_PROGRESS_KEY,
    JSON.stringify({ schemaVersion: 1, learnerId: "guest", totalXp: "many" }),
  );
  const fallback = loadGuestProgress(storage, fixedNow);
  assert.equal(fallback.schemaVersion, 2);
  assert.equal(fallback.totalXp, 0);
  assert.equal(fallback.updatedAt, fixedNow.toISOString());
});
