import type {
  BranchInput,
  CurriculumNode,
  TopicInput,
} from "@/learning/catalog/types";

export function defineBranch(input: BranchInput): CurriculumNode[] {
  const nodes: CurriculumNode[] = [
    node({
      id: input.id,
      kind: "domain",
      title: input.title,
      shortDescription: input.description,
      branchId: input.id,
      level: input.level,
      ...(input.classificationReferences ? { classificationReferences: input.classificationReferences } : {}),
    }),
  ];

  for (const track of input.tracks) {
    nodes.push(node({
      id: track.id,
      kind: "track",
      title: track.title,
      shortDescription: track.description ?? `A connected path through ${track.title.toLowerCase()}.`,
      branchId: input.id,
      parentId: input.id,
      level: track.level ?? input.level,
      ...(track.prerequisiteIds ? { prerequisiteIds: track.prerequisiteIds } : {}),
      ...(track.relatedIds ? { relatedIds: track.relatedIds } : {}),
      ...(track.classificationReferences ? { classificationReferences: track.classificationReferences } : {}),
    }));
    for (const moduleInput of track.modules) {
      nodes.push(node({
        id: moduleInput.id,
        kind: "module",
        title: moduleInput.title,
        shortDescription: moduleInput.description ?? `Core ideas and methods in ${moduleInput.title.toLowerCase()}.`,
        branchId: input.id,
        parentId: track.id,
        level: moduleInput.level ?? track.level ?? input.level,
        ...(moduleInput.prerequisiteIds ? { prerequisiteIds: moduleInput.prerequisiteIds } : {}),
        ...(moduleInput.relatedIds ? { relatedIds: moduleInput.relatedIds } : {}),
      }));
      for (const topic of moduleInput.topics) {
        nodes.push(topicNode(input.id, moduleInput.id, moduleInput.level ?? track.level ?? input.level, topic));
      }
    }
  }
  return nodes;
}

function topicNode(
  branchId: string,
  parentId: string,
  defaultLevel: CurriculumNode["level"],
  topic: TopicInput,
): CurriculumNode {
  const data = typeof topic === "string" ? { title: topic } : topic;
  return node({
    id: data.id ?? `${parentId}-${slug(data.title)}`,
    kind: data.implementedSkillId ? "skill" : "topic",
    title: data.title,
    shortDescription:
      data.description ??
      `Develop the definitions, examples, and methods that make ${data.title.toLowerCase()} useful.`,
    branchId,
    parentId,
    level: data.level ?? defaultLevel,
    ...(data.formalTitle ? { formalTitle: data.formalTitle } : {}),
    ...(data.status ? { status: data.status } : {}),
    ...(data.prerequisiteIds ? { prerequisiteIds: data.prerequisiteIds } : {}),
    ...(data.relatedIds ? { relatedIds: data.relatedIds } : {}),
    ...(data.aliases ? { aliases: data.aliases } : {}),
    ...(data.academicKeywords ? { academicKeywords: data.academicKeywords } : {}),
    ...(data.classificationReferences ? { classificationReferences: data.classificationReferences } : {}),
    ...(data.implementedSkillId ? { implementedSkillId: data.implementedSkillId } : {}),
    ...(data.implementedLessonIds ? { implementedLessonIds: data.implementedLessonIds } : {}),
  });
}

function node(
  input: Pick<CurriculumNode, "id" | "kind" | "title" | "shortDescription" | "branchId" | "level"> &
    Partial<CurriculumNode>,
): CurriculumNode {
  return {
    id: input.id,
    kind: input.kind,
    title: input.title,
    shortDescription: input.shortDescription,
    branchId: input.branchId,
    branchIds: input.branchIds ?? [input.branchId],
    prerequisiteIds: input.prerequisiteIds ?? [],
    relatedIds: input.relatedIds ?? [],
    level: input.level,
    status: input.status ?? "planned",
    tags: input.tags ?? [],
    aliases: input.aliases ?? [],
    academicKeywords: input.academicKeywords ?? [],
    ...(input.parentId ? { parentId: input.parentId } : {}),
    ...(input.formalTitle ? { formalTitle: input.formalTitle } : {}),
    ...(input.implementedSkillId ? { implementedSkillId: input.implementedSkillId } : {}),
    ...(input.implementedLessonIds ? { implementedLessonIds: input.implementedLessonIds } : {}),
    ...(input.classificationReferences ? { classificationReferences: input.classificationReferences } : {}),
  };
}

function slug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
