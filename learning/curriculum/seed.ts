import type {
  RepresentationKind,
  Skill,
  SkillPrerequisite,
  SkillReleaseStatus,
} from "@/learning/domain/types";

const defaultMastery = {
  masteryThreshold: 0.8,
  minimumSuccessfulAttempts: 4,
  minimumIndependentSuccesses: 2,
  minimumTransferSuccesses: 1,
  reviewIntervalDays: 3,
} as const;

interface SeedSkillInput {
  id: string;
  title: string;
  domain: string;
  idea: string;
  objectives: string[];
  representations: RepresentationKind[];
  prerequisites?: SkillPrerequisite[];
  misconceptions?: string[];
  releaseStatus?: SkillReleaseStatus;
}

function defineSkill(input: SeedSkillInput): Skill {
  return {
    id: input.id,
    slug: input.id.replace(/^skill-/, ""),
    title: input.title,
    domain: input.domain,
    mathematicalIdea: input.idea,
    prerequisites: input.prerequisites ?? [],
    learningObjectives: input.objectives,
    representations: input.representations,
    misconceptionIds: input.misconceptions ?? [],
    mastery: defaultMastery,
    releaseStatus: input.releaseStatus ?? "coming-soon",
  };
}

const requires = (...skillIds: string[]): SkillPrerequisite[] =>
  skillIds.map((skillId) => ({ skillId, requiredMastery: 0.8 }));

export const seedSkills: Skill[] = [
  defineSkill({
    id: "skill-subitize-small-quantities",
    title: "See small quantities",
    domain: "Quantity and counting",
    idea: "Small collections can be recognised as wholes without counting each object.",
    objectives: ["Recognise structured quantities to five without one-by-one counting"],
    representations: ["objects", "structured-dots"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-one-to-one-correspondence",
    title: "Count each object once",
    domain: "Quantity and counting",
    idea: "Counting pairs exactly one number word with each object.",
    objectives: ["Coordinate touching or tracking objects with one count word each"],
    representations: ["objects"],
    misconceptions: ["quantity-one-to-one-correspondence"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-stable-counting-order",
    title: "Keep the counting order",
    domain: "Quantity and counting",
    idea: "Number words follow a stable order whenever we count.",
    objectives: ["Use number words in a consistent sequence"],
    representations: ["objects", "number-words"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-cardinality",
    title: "Know how many",
    domain: "Quantity and counting",
    idea: "The last number said when counting names the quantity of the whole collection.",
    objectives: [
      "Count a collection and name its total",
      "Recognise that rearranging objects does not change how many there are",
    ],
    representations: ["objects", "structured-dots", "numerals"],
    prerequisites: requires(
      "skill-subitize-small-quantities",
      "skill-one-to-one-correspondence",
      "skill-stable-counting-order",
    ),
    misconceptions: [
      "quantity-one-to-one-correspondence",
      "cardinality-spread-means-more",
    ],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-quantity-conservation",
    title: "Keep quantity through change",
    domain: "Quantity and counting",
    idea: "Moving, spacing, or regrouping objects does not change their quantity.",
    objectives: ["Predict and justify quantity after a collection is rearranged"],
    representations: ["objects", "structured-dots"],
    prerequisites: requires("skill-cardinality"),
    misconceptions: ["cardinality-spread-means-more"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-compare-quantities",
    title: "Compare quantities",
    domain: "Quantity and counting",
    idea: "Two quantities can be compared as more, fewer, or equal.",
    objectives: ["Compare collections by matching or counting"],
    representations: ["objects", "structured-dots", "numerals"],
    prerequisites: [],
    misconceptions: ["quantity-comparison-spacing"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-recognise-numerals",
    title: "Recognise numerals",
    domain: "Numerals and order",
    idea: "Written numerals are symbols used to name numbers.",
    objectives: ["Identify written numerals and say their number names"],
    representations: ["numerals"],
    misconceptions: ["numeral-symbol-is-quantity"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-connect-numerals-and-quantities",
    title: "Connect numerals and quantities",
    domain: "Numerals and order",
    idea: "A numeral can name the quantity of a collection.",
    objectives: ["Match written numerals to collections with the same quantity"],
    representations: ["objects", "structured-dots", "numerals"],
    prerequisites: requires("skill-cardinality", "skill-recognise-numerals"),
    misconceptions: ["numeral-symbol-is-quantity"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-order-numbers",
    title: "Order numbers",
    domain: "Numerals and order",
    idea: "Numbers have relative positions and each counting number is one more than the previous.",
    objectives: ["Place numbers in order and identify neighbours"],
    representations: ["numerals", "number-line"],
    prerequisites: requires(
      "skill-compare-quantities",
      "skill-connect-numerals-and-quantities",
    ),
    misconceptions: ["number-order-neighbour-confusion"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-number-line-intuition",
    title: "Locate numbers on a line",
    domain: "Numerals and order",
    idea: "A number line represents numbers as ordered positions and distances.",
    objectives: ["Locate and compare whole numbers on a number line"],
    representations: ["number-line", "numerals"],
    prerequisites: requires("skill-order-numbers"),
    misconceptions: ["number-line-position-spacing"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-compose-decompose-quantities",
    title: "Build and break apart quantities",
    domain: "Part-whole reasoning",
    idea: "A whole quantity can be composed from parts and decomposed into parts without changing the whole.",
    objectives: [
      "Build a whole from two parts",
      "Find different decompositions of the same whole",
    ],
    representations: ["objects", "part-whole", "numerals"],
    prerequisites: requires("skill-cardinality"),
    misconceptions: ["part-whole-parts-change-total"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-equivalent-decompositions",
    title: "See equivalent decompositions",
    domain: "Part-whole reasoning",
    idea: "Different pairs of parts can compose the same whole.",
    objectives: ["Generate and compare multiple decompositions of one quantity"],
    representations: ["objects", "part-whole", "equation"],
    prerequisites: requires("skill-compose-decompose-quantities"),
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-number-bonds",
    title: "Represent number bonds",
    domain: "Part-whole reasoning",
    idea: "A number bond records the relationship between a whole and its parts.",
    objectives: ["Translate between objects, part-whole diagrams, and number bonds"],
    representations: ["part-whole", "numerals", "equation"],
    prerequisites: requires(
      "skill-compose-decompose-quantities",
      "skill-connect-numerals-and-quantities",
    ),
    misconceptions: ["number-bond-diagram-roles"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-missing-parts",
    title: "Find a missing part",
    domain: "Part-whole reasoning",
    idea: "When the whole and one part are known, the other part is determined.",
    objectives: ["Reason from a whole and known part to find the missing part"],
    representations: ["objects", "part-whole", "story"],
    prerequisites: requires("skill-compose-decompose-quantities"),
  }),
  defineSkill({
    id: "skill-addition-as-combining",
    title: "Understand addition as combining",
    domain: "Addition and subtraction",
    idea: "Addition can describe combining two disjoint quantities into one whole.",
    objectives: ["Combine two groups and determine the total"],
    representations: ["objects", "story", "equation"],
    prerequisites: requires("skill-compose-decompose-quantities"),
    misconceptions: ["addition-counts-only-one-part"],
    releaseStatus: "available",
  }),
  defineSkill({
    id: "skill-addition-as-increasing",
    title: "Understand addition as increasing",
    domain: "Addition and subtraction",
    idea: "Addition can describe a quantity increasing by an amount.",
    objectives: ["Model increase situations and identify the new quantity"],
    representations: ["objects", "story", "number-line"],
    prerequisites: requires("skill-addition-as-combining", "skill-order-numbers"),
  }),
  defineSkill({
    id: "skill-commutative-addition",
    title: "Reverse addends",
    domain: "Addition and subtraction",
    idea: "Changing the order of two addends does not change their sum.",
    objectives: ["Explain why reversing addends preserves the total"],
    representations: ["objects", "part-whole", "equation"],
    prerequisites: requires(
      "skill-addition-as-combining",
      "skill-equivalent-decompositions",
    ),
  }),
  defineSkill({
    id: "skill-unknown-addends",
    title: "Find an unknown addend",
    domain: "Addition and subtraction",
    idea: "An addition situation can have an unknown part rather than an unknown total.",
    objectives: ["Represent and solve addition situations with a missing addend"],
    representations: ["part-whole", "story", "equation"],
    prerequisites: requires("skill-addition-as-combining", "skill-missing-parts"),
  }),
  defineSkill({
    id: "skill-subtraction-as-taking-away",
    title: "Understand subtraction as taking away",
    domain: "Addition and subtraction",
    idea: "Subtraction can describe removing a part from a whole and finding what remains.",
    objectives: ["Model removal and determine the remaining quantity"],
    representations: ["objects", "story", "equation"],
    prerequisites: requires("skill-compose-decompose-quantities"),
  }),
  defineSkill({
    id: "skill-subtraction-as-difference",
    title: "Understand subtraction as difference",
    domain: "Addition and subtraction",
    idea: "Subtraction can describe how much greater one quantity is than another.",
    objectives: ["Compare two quantities and quantify their difference"],
    representations: ["objects", "story", "number-line"],
    prerequisites: requires(
      "skill-compare-quantities",
      "skill-subtraction-as-taking-away",
    ),
  }),
  defineSkill({
    id: "skill-subtraction-as-missing-part",
    title: "Understand subtraction as a missing part",
    domain: "Addition and subtraction",
    idea: "Subtraction can find an unknown part when the whole and another part are known.",
    objectives: ["Use subtraction to find a missing part"],
    representations: ["part-whole", "story", "equation"],
    prerequisites: requires("skill-missing-parts", "skill-subtraction-as-taking-away"),
  }),
  defineSkill({
    id: "skill-addition-subtraction-relationship",
    title: "Connect addition and subtraction",
    domain: "Addition and subtraction",
    idea: "Addition and subtraction describe inverse relationships among the same whole and parts.",
    objectives: ["Use related addition and subtraction equations for one part-whole relationship"],
    representations: ["part-whole", "equation", "number-line"],
    prerequisites: requires("skill-unknown-addends", "skill-subtraction-as-missing-part"),
  }),
  defineSkill({
    id: "skill-groups-of-ten",
    title: "Compose groups of ten",
    domain: "Place value foundations",
    idea: "Ten ones can be composed as one unit of ten while preserving quantity.",
    objectives: ["Regroup ten individual objects as one ten"],
    representations: ["objects", "part-whole", "numerals"],
    prerequisites: requires("skill-number-bonds", "skill-order-numbers"),
  }),
];

export const seedSkillById = new Map(seedSkills.map((skill) => [skill.id, skill]));
