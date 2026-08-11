import { arePrerequisitesMet } from "@/learning/curriculum/graph";
import type { LearnerProgress, Skill } from "@/learning/domain/types";

export function selectNextSkill(
  skills: Skill[],
  progress: LearnerProgress,
  now = new Date(),
): Skill | null {
  const masteryBySkillId = Object.fromEntries(
    Object.values(progress.skillStates).map((state) => [state.skillId, state.masteryScore]),
  );

  const reviewDue = skills.find((skill) => {
    const state = progress.skillStates[skill.id];
    return (
      skill.releaseStatus === "available" &&
      state?.reviewDueAt !== null &&
      state?.reviewDueAt !== undefined &&
      new Date(state.reviewDueAt) <= now
    );
  });
  if (reviewDue) return reviewDue;

  return (
    skills.find(
      (skill) =>
        skill.releaseStatus === "available" &&
        (progress.skillStates[skill.id]?.status ?? "new") !== "mastered" &&
        arePrerequisitesMet(skill, masteryBySkillId),
    ) ?? null
  );
}
