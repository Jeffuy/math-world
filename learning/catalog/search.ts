import type { CurriculumNode } from "@/learning/catalog/types";

export function searchCurriculum(
  nodes: CurriculumNode[],
  query: string,
): CurriculumNode[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (terms.length === 0) return nodes;
  return nodes
    .map((node) => ({ node, score: searchScore(node, terms) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.node.title.localeCompare(right.node.title))
    .map(({ node }) => node);
}

function searchScore(node: CurriculumNode, terms: string[]): number {
  const title = normalize(node.title);
  const formal = normalize(node.formalTitle ?? "");
  const aliases = normalize(node.aliases.join(" "));
  const academic = normalize(node.academicKeywords.join(" "));
  const description = normalize(node.shortDescription ?? "");
  if (!terms.every((term) => containsTerm(`${title} ${formal} ${aliases} ${academic} ${description}`, term))) return 0;
  return terms.reduce((score, term) =>
    score + (containsTerm(title, term) ? 10 : 0) + (containsTerm(formal, term) ? 8 : 0) +
      (containsTerm(aliases, term) ? 7 : 0) + (containsTerm(academic, term) ? 5 : 0) +
      (containsTerm(description, term) ? 1 : 0), 0);
}

function containsTerm(haystack: string, term: string): boolean {
  return term.length <= 3
    ? haystack.split(" ").includes(term)
    : haystack.includes(term);
}

function normalize(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
