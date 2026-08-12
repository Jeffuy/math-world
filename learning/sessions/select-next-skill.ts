import { arePrerequisitesMet } from "@/learning/curriculum/graph";
import type {
  LearnerProgress,
  LearningActivity,
  Lesson,
  Skill,
} from "@/learning/domain/types";
import {
  createInitialSkillState,
  isDelayedReviewDue,
} from "@/learning/mastery/update-mastery";

export type LessonAccess = "recommended" | "available-to-explore" | "needs-foundation";

export function selectNextActivity(
  skills: Skill[],
  lessons: Lesson[],
  progress: LearnerProgress,
  now = new Date(),
): LearningActivity | null {
  const lessonBySkillId = new Map(
    lessons.map((lesson) => [lesson.skillId, lesson]),
  );
  const releasedSkills = skills.filter(
    (skill) =>
      skill.releaseStatus === "available" && lessonBySkillId.has(skill.id),
  );

  for (const skill of releasedSkills) {
    const state = progress.skillStates[skill.id];
    const lesson = lessonBySkillId.get(skill.id)!;
    if (state && isDelayedReviewDue(state, now)) {
      return {
        kind: "delayed-review",
        skillId: skill.id,
        lessonId: lesson.id,
        reason: "A short review is ready to check what stayed with you.",
      };
    }
  }

  const activeLesson = lessons.find((lesson) => {
    const lessonSkill = releasedSkills.find(
      (skill) => skill.id === lesson.skillId,
    );
    if (
      !lessonSkill ||
      !arePrerequisitesMet(lessonSkill, progress.skillStates)
    ) {
      return false;
    }
    const state = progress.skillStates[lesson.skillId];
    const session = progress.lessonSessions[lesson.id];
    return (
      (state?.status === "learning" &&
        (session === undefined || session.currentStepIndex < lesson.steps.length)) ||
      (session !== undefined &&
        session.currentStepIndex > 0 &&
        session.currentStepIndex < lesson.steps.length)
    );
  });
  if (activeLesson) {
    return {
      kind: "continue",
      skillId: activeLesson.skillId,
      lessonId: activeLesson.id,
      reason: "Continue from the idea you were already building.",
    };
  }

  for (const skill of releasedSkills) {
    const lesson = lessonBySkillId.get(skill.id)!;
    const state = progress.skillStates[skill.id];
    const session = progress.lessonSessions[lesson.id];
    if (
      !state ||
      state.status !== "learning" ||
      !session ||
      session.currentStepIndex < lesson.steps.length ||
      !arePrerequisitesMet(skill, progress.skillStates)
    ) {
      continue;
    }

    const repeatedMisconception = findRepeatedMisconception(
      progress,
      skill.id,
    );
    if (
      repeatedMisconception &&
      lesson.consolidationSteps.misconceptionRemediation
    ) {
      return {
        kind: "misconception-remediation",
        skillId: skill.id,
        lessonId: lesson.id,
        reason: "A short repair targets the pattern behind recent mistakes.",
      };
    }
    if (
      state.evidenceByType.independent.successfulAttempts <
      skill.mastery.minimumIndependentSuccesses
    ) {
      return {
        kind: "independent-practice",
        skillId: skill.id,
        lessonId: lesson.id,
        reason: "One focused challenge can supply the independent evidence still needed.",
      };
    }
    if (
      state.evidenceByType.transfer.successfulAttempts <
      skill.mastery.minimumTransferSuccesses
    ) {
      return {
        kind: "transfer-practice",
        skillId: skill.id,
        lessonId: lesson.id,
        reason: "Use the idea in a new representation or context instead of replaying the tutorial.",
      };
    }
    return {
      kind: "independent-practice",
      skillId: skill.id,
      lessonId: lesson.id,
      reason: "A fresh focused example can strengthen the remaining evidence without repeating the teaching journey.",
    };
  }

  const learningSkill = releasedSkills.find((skill) => {
    const state = progress.skillStates[skill.id];
    return (
      state?.status === "learning" &&
      arePrerequisitesMet(skill, progress.skillStates)
    );
  });
  if (learningSkill) {
    return {
      kind: "strengthen-foundation",
      skillId: learningSkill.id,
      lessonId: lessonBySkillId.get(learningSkill.id)!.id,
      reason: "Continue the teaching journey for this foundation.",
    };
  }

  const newSkill = releasedSkills.find((skill) => {
    const state =
      progress.skillStates[skill.id] ?? createInitialSkillState(skill.id);
    return (
      state.status === "new" &&
      arePrerequisitesMet(skill, progress.skillStates)
    );
  });
  if (newSkill) {
    return {
      kind: "start",
      skillId: newSkill.id,
      lessonId: lessonBySkillId.get(newSkill.id)!.id,
      reason:
        newSkill.prerequisites.length === 0
          ? "This is a strong place to begin from the very foundations."
          : "Your foundations are ready for this connected idea.",
    };
  }

  const waiting = releasedSkills
    .map((skill) => ({
      skill,
      lesson: lessonBySkillId.get(skill.id)!,
      state: progress.skillStates[skill.id],
    }))
    .filter(
      (entry) =>
        entry.state?.status === "proficient" &&
        entry.state.reviewDueAt !== null,
    )
    .sort(
      (left, right) =>
        new Date(left.state!.reviewDueAt!).getTime() -
        new Date(right.state!.reviewDueAt!).getTime(),
    )[0];

  return waiting
    ? {
        kind: "wait-for-review",
        skillId: waiting.skill.id,
        lessonId: waiting.lesson.id,
        reason: "You have shown proficiency. A later review will check retention.",
      }
    : null;
}

export function findRepeatedMisconception(
  progress: LearnerProgress,
  skillId: string,
): string | null {
  const recent = progress.attempts
    .filter((candidate) => candidate.skillId === skillId)
    .slice(-2);
  if (
    recent.length !== 2 ||
    recent.some((attempt) => attempt.validation.isCorrect)
  ) {
    return null;
  }
  const [first, second] = recent;
  return first?.validation.misconceptionId &&
    first.validation.misconceptionId === second?.validation.misconceptionId
    ? first.validation.misconceptionId
    : null;
}

export function lessonAccessFor(
  skill: Skill,
  progress: LearnerProgress,
  recommendedSkillId: string | null,
): LessonAccess {
  if (skill.id === recommendedSkillId) return "recommended";
  return arePrerequisitesMet(skill, progress.skillStates)
    ? "available-to-explore"
    : "needs-foundation";
}

export function selectNextSkill(
  skills: Skill[],
  progress: LearnerProgress,
  now = new Date(),
  lessons: Lesson[] = [],
): Skill | null {
  const activity = selectNextActivity(skills, lessons, progress, now);
  return activity
    ? skills.find((skill) => skill.id === activity.skillId) ?? null
    : null;
}
