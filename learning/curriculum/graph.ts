import type { Skill, SkillState } from "@/learning/domain/types";

export interface CurriculumValidation {
  isValid: boolean;
  errors: string[];
}

export function validateCurriculum(skills: Skill[]): CurriculumValidation {
  const errors: string[] = [];
  const ids = new Set<string>();

  for (const skill of skills) {
    if (ids.has(skill.id)) errors.push(`Duplicate skill id: ${skill.id}`);
    ids.add(skill.id);
  }

  for (const skill of skills) {
    if (skill.mathematicalIdea.trim() === "") {
      errors.push(`${skill.id} needs a mathematical idea`);
    }
    if (skill.representations.length === 0) {
      errors.push(`${skill.id} needs at least one representation`);
    }
    const prerequisiteIds = new Set<string>();
    for (const prerequisite of skill.prerequisites) {
      if (prerequisiteIds.has(prerequisite.skillId)) {
        errors.push(`${skill.id} repeats prerequisite ${prerequisite.skillId}`);
      }
      prerequisiteIds.add(prerequisite.skillId);
      if (!ids.has(prerequisite.skillId)) {
        errors.push(`${skill.id} references missing prerequisite ${prerequisite.skillId}`);
      }
      if (prerequisite.skillId === skill.id) {
        errors.push(`${skill.id} cannot require itself`);
      }
      if (prerequisite.requiredMastery <= 0 || prerequisite.requiredMastery > 1) {
        errors.push(`${skill.id} has an invalid mastery requirement`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const byId = new Map(skills.map((skill) => [skill.id, skill]));

  function visit(skillId: string): void {
    if (visiting.has(skillId)) {
      errors.push(`Curriculum contains a cycle at ${skillId}`);
      return;
    }
    if (visited.has(skillId)) return;

    visiting.add(skillId);
    const skill = byId.get(skillId);
    for (const prerequisite of skill?.prerequisites ?? []) {
      if (byId.has(prerequisite.skillId)) visit(prerequisite.skillId);
    }
    visiting.delete(skillId);
    visited.add(skillId);
  }

  for (const skill of skills) visit(skill.id);
  return { isValid: errors.length === 0, errors };
}

export function arePrerequisitesMet(
  skill: Skill,
  stateBySkillId: Record<string, SkillState | undefined>,
): boolean {
  return skill.prerequisites.every(({ skillId, requiredMastery }) => {
    const state = stateBySkillId[skillId];
    return (
      state !== undefined &&
      state.masteryScore >= requiredMastery &&
      ["proficient", "review-due", "mastered"].includes(state.status)
    );
  });
}
