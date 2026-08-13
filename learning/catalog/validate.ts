import { curriculumLevels, curriculumStatuses, type CurriculumNode } from "@/learning/catalog/types";
import type { Lesson, Skill } from "@/learning/domain/types";

export interface CatalogValidation { isValid: boolean; errors: string[] }

export function validateCurriculumCatalog(
  nodes: CurriculumNode[],
  skills: Skill[],
  lessons: Lesson[],
): CatalogValidation {
  const errors: string[] = [];
  const ids = new Set<string>();
  const skillIds = new Set(skills.map((skill) => skill.id));
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  for (const item of nodes) {
    if (ids.has(item.id)) errors.push(`Duplicate catalog id: ${item.id}`);
    ids.add(item.id);
  }
  for (const item of nodes) {
    if (item.parentId && !ids.has(item.parentId)) errors.push(`${item.id} has missing parent ${item.parentId}`);
    if (!ids.has(item.branchId)) errors.push(`${item.id} has missing branch ${item.branchId}`);
    for (const branchId of item.branchIds) if (!ids.has(branchId)) errors.push(`${item.id} has missing branch ${branchId}`);
    for (const prerequisiteId of item.prerequisiteIds) {
      if (!ids.has(prerequisiteId)) errors.push(`${item.id} has missing prerequisite ${prerequisiteId}`);
      if (prerequisiteId === item.id) errors.push(`${item.id} cannot require itself`);
    }
    for (const relatedId of item.relatedIds) if (!ids.has(relatedId)) errors.push(`${item.id} has missing related node ${relatedId}`);
    if (!curriculumLevels.includes(item.level)) errors.push(`${item.id} has invalid level`);
    if (!curriculumStatuses.includes(item.status)) errors.push(`${item.id} has invalid status`);
    if (
      item.kind === "skill" &&
      ["available", "coming-soon"].includes(item.status) &&
      (item.shortDescription?.trim().length ?? 0) < 24
    ) errors.push(`${item.id} needs a meaningful authored description`);
    if (/^(advanced topics|other topics|miscellaneous)/i.test(item.title)) errors.push(`${item.id} has a placeholder title`);
    if (item.shortDescription && /\b(and more|etc\.)\b/i.test(item.shortDescription)) errors.push(`${item.id} has a placeholder description`);
    if (item.shortDescription && /Develop the definitions, examples, and methods that make/i.test(item.shortDescription)) errors.push(`${item.id} has generated filler description`);
    const hasImplementation = Boolean(item.implementedSkillId || item.implementedLessonIds?.length);
    if (item.status === "available") {
      if (item.kind !== "skill") errors.push(`${item.id} available node must be a teachable skill`);
      if (!item.implementedSkillId || !skillIds.has(item.implementedSkillId)) errors.push(`${item.id} available node needs a real skill`);
      if (!item.implementedLessonIds?.length || item.implementedLessonIds.some((id) => !lessonIds.has(id))) errors.push(`${item.id} available node needs real lessons`);
    } else if (hasImplementation) {
      errors.push(`${item.id} future node cannot claim implemented content`);
    }
  }

  for (const skill of skills.filter((skill) => skill.releaseStatus === "available")) {
    const primaryNodes = nodes.filter((item) => item.implementedSkillId === skill.id);
    if (primaryNodes.length !== 1) errors.push(`${skill.id} needs exactly one primary catalog skill node`);
  }
  for (const lesson of lessons) {
    const matchingSkill = skills.find((skill) => skill.id === lesson.skillId);
    if (!matchingSkill || matchingSkill.releaseStatus !== "available") errors.push(`${lesson.id} needs a matching available active skill`);
    const primaryNodes = nodes.filter((item) => item.implementedLessonIds?.includes(lesson.id));
    if (primaryNodes.length !== 1) errors.push(`${lesson.id} needs exactly one primary catalog skill node`);
  }

  const byId = new Map(nodes.map((item) => [item.id, item]));
  const visiting = new Set<string>();
  const visited = new Set<string>();
  function visit(id: string): void {
    if (visiting.has(id)) { errors.push(`Catalog prerequisite cycle at ${id}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const prerequisiteId of byId.get(id)?.prerequisiteIds ?? []) if (byId.has(prerequisiteId)) visit(prerequisiteId);
    visiting.delete(id);
    visited.add(id);
  }
  for (const item of nodes) visit(item.id);
  return { isValid: errors.length === 0, errors };
}
