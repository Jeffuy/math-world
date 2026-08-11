import assert from "node:assert/strict";
import test from "node:test";
import { arePrerequisitesMet, validateCurriculum } from "@/learning/curriculum/graph";
import { seedSkills } from "@/learning/curriculum/seed";
import type { Attempt, LearnerProgress, Skill } from "@/learning/domain/types";
import { generateQuantityRecognition } from "@/learning/exercises/generators/quantity-recognition";
import { validateAnswer } from "@/learning/exercises/validation";
import { createInitialSkillState, updateMastery } from "@/learning/mastery/update-mastery";
import { xpForAttempt } from "@/learning/progress/rewards";
import { selectNextSkill } from "@/learning/sessions/select-next-skill";
import { createGuestProgress, loadGuestProgress, saveGuestProgress } from "@/learning/storage/guest-progress";

const firstSkill = seedSkills[0]!;
const secondSkill = seedSkills[1]!;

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

test("the seed curriculum is a valid prerequisite graph", () => {
  assert.deepEqual(validateCurriculum(seedSkills), { isValid: true, errors: [] });
  assert.equal(seedSkills.length, 5);
  assert.equal(arePrerequisitesMet(secondSkill, { [firstSkill.id]: 0.8 }), true);
  assert.equal(arePrerequisitesMet(secondSkill, { [firstSkill.id]: 0.79 }), false);
});

test("curriculum validation reports missing references and cycles", () => {
  const base = firstSkill;
  const invalid: Skill[] = [
    { ...base, id: "a", prerequisites: [{ skillId: "b", requiredMastery: 0.8 }] },
    { ...base, id: "b", prerequisites: [{ skillId: "a", requiredMastery: 0.8 }] },
    { ...base, id: "c", prerequisites: [{ skillId: "missing", requiredMastery: 0.8 }] },
  ];
  const result = validateCurriculum(invalid);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((error) => error.includes("cycle")));
  assert.ok(result.errors.some((error) => error.includes("missing prerequisite")));
});

test("exercise generation is deterministic and validation is presentation-agnostic", () => {
  const first = generateQuantityRecognition(42);
  const second = generateQuantityRecognition(42);
  assert.deepEqual(first, second);
  assert.ok(first.payload.options?.includes(Number(first.expectedAnswer)));
  assert.equal(validateAnswer(first, ` ${first.expectedAnswer}.0 `).isCorrect, true);
  assert.equal(validateAnswer(first, "999").misconceptionId, "quantity-one-to-one-correspondence");
});

test("mastery requires repeated evidence and hints contribute less", () => {
  const skill = firstSkill;
  const initial = createInitialSkillState(skill.id);
  const afterOne = updateMastery(initial, createAttempt(), skill);
  const afterHint = updateMastery(initial, createAttempt({ hintsUsed: 1 }), skill);

  assert.equal(afterOne.status, "learning");
  assert.equal(afterOne.masteryScore, 0.22);
  assert.equal(afterHint.masteryScore, 0.12);

  let repeated = initial;
  for (let index = 0; index < 4; index += 1) {
    repeated = updateMastery(repeated, createAttempt({ id: `attempt-${index}` }), skill);
  }
  assert.equal(repeated.status, "mastered");
  assert.equal(repeated.successfulAttempts, 4);
  assert.ok(repeated.reviewDueAt);
});

test("XP rewards effort independently of mastery evidence", () => {
  const correctWithHint = createAttempt({ hintsUsed: 1 });
  const incorrect = createAttempt({ validation: { ...createAttempt().validation, isCorrect: false } });
  assert.equal(xpForAttempt(correctWithHint), 10);
  assert.equal(xpForAttempt(incorrect), 5);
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
  assert.equal(selectNextSkill(seedSkills, progress, new Date("2026-08-11T00:00:00.000Z"))?.id, firstSkill.id);
});

test("guest progress round-trips through a storage adapter", () => {
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  };
  const progress = { ...createGuestProgress(new Date("2026-08-11T00:00:00.000Z")), totalXp: 15 };
  saveGuestProgress(storage, progress);
  assert.deepEqual(loadGuestProgress(storage), progress);
});
