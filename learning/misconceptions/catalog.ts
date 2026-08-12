import type { Misconception } from "@/learning/domain/types";

export const misconceptions: Misconception[] = [
  {
    id: "quantity-one-to-one-correspondence",
    title: "One count for one object",
    diagnosis: "The count may have skipped an object or counted one object more than once.",
    remediation: "Touch each object once and move it into a counted group as you say the next number.",
    representation: "objects",
  },
  {
    id: "cardinality-spread-means-more",
    title: "Spacing does not change how many",
    diagnosis: "A more spread-out collection may look larger even though no objects were added.",
    remediation: "Match each object in the first arrangement to the same object after it moves.",
    representation: "objects",
  },
  {
    id: "part-whole-parts-change-total",
    title: "The whole stays whole",
    diagnosis: "Moving objects between parts may be mistaken for changing the total.",
    remediation: "Recombine both parts and count the complete collection once.",
    representation: "part-whole",
  },
  {
    id: "addition-counts-only-one-part",
    title: "Combine before finding the total",
    diagnosis: "Only one addend may have been counted instead of both groups together.",
    remediation: "Slide the two groups into one collection, then count every object in the new whole.",
    representation: "objects",
  },
];

const misconceptionById = new Map(
  misconceptions.map((misconception) => [misconception.id, misconception]),
);

export function getMisconception(id: string | undefined): Misconception | null {
  return id ? misconceptionById.get(id) ?? null : null;
}
