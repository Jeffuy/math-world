import type { Misconception } from "@/learning/domain/types";

export const misconceptions: Misconception[] = [
  {
    id: "subitizing-counting-is-only-way",
    title: "A pattern can show the whole",
    diagnosis: "The learner may believe every small quantity must be counted one object at a time.",
    remediation: "Look for a familiar part, such as two and one more, then name the whole without restarting at one.",
    representation: "structured-dots",
  },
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
    id: "stable-order-changes-with-objects",
    title: "The counting words keep their order",
    diagnosis: "The learner may change the number-word sequence when the objects or rhythm change.",
    remediation: "Say the counting words on their own, then pair that same sequence with the objects.",
    representation: "number-words",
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
  {
    id: "numeral-symbol-is-quantity",
    title: "The symbol names the number",
    diagnosis: "The learner may treat a numeral's shape as if it were the objects themselves.",
    remediation: "Say the number name, then match the numeral to a group with that many objects.",
    representation: "numerals",
  },
  {
    id: "quantity-comparison-spacing",
    title: "Compare the objects, not the space",
    diagnosis: "A spread-out group may appear to contain more even when it does not.",
    remediation: "Pair objects from the two groups one by one and see whether either group has objects left.",
    representation: "objects",
  },
  {
    id: "number-order-neighbour-confusion",
    title: "Each number has a place",
    diagnosis: "The learner may recognise numerals but place neighbours in the wrong order.",
    remediation: "Start with the smallest shown number and count forward one step at a time.",
    representation: "numerals",
  },
  {
    id: "number-line-position-spacing",
    title: "Equal steps show number positions",
    diagnosis: "The learner may judge a position by visual closeness without following the labelled equal steps.",
    remediation: "Begin at zero and move one marked step for each next whole number.",
    representation: "number-line",
  },
  {
    id: "number-bond-diagram-roles",
    title: "One whole connects to both parts",
    diagnosis: "The learner may read the circles as an arbitrary shape instead of a whole-and-parts relationship.",
    remediation: "Join the two part amounts and check that they make the number in the whole circle.",
    representation: "number-bond",
  },
  {
    id: "zero-is-unknown",
    title: "Zero is a known number",
    diagnosis: "The learner may confuse an empty quantity with missing information or believe zero is not a number.",
    remediation: "Compare 0, which names none in a collection, with ?, which leaves the value unknown.",
    representation: "numerals",
  },
  {
    id: "equality-answer-next",
    title: "Equals means same value",
    diagnosis: "The learner may read the equals sign as a command to calculate or as an arrow toward an answer.",
    remediation: "Find the value on each side separately and check whether the two values are the same.",
    representation: "equation",
  },
  {
    id: "missing-part-repeats-known-part",
    title: "The known part is not the missing part",
    diagnosis: "The learner may copy the visible part instead of finding what completes the stated whole.",
    remediation: "Keep the whole fixed, mark the known part, and count on until every item in the whole is accounted for.",
    representation: "part-whole",
  },
  {
    id: "increase-counts-only-arrivals",
    title: "Keep the starting quantity",
    diagnosis: "The learner may report only the amount that arrived instead of the quantity after it increased.",
    remediation: "Begin with the starting amount and count forward once for each new arrival.",
    representation: "objects",
  },
  {
    id: "ten-unit-changes-quantity",
    title: "One ten still contains ten ones",
    diagnosis: "The learner may treat a unit label of one as if nine of the original objects disappeared.",
    remediation: "Look inside the band and account for each of the ten original ones before and after regrouping.",
    representation: "ten-unit",
  },
];

const misconceptionById = new Map(
  misconceptions.map((misconception) => [misconception.id, misconception]),
);

export function getMisconception(id: string | undefined): Misconception | null {
  return id ? misconceptionById.get(id) ?? null : null;
}
