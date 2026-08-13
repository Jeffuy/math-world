import { defineBranch } from "@/learning/catalog/define";

export const foundationsCatalog = defineBranch({
  id: "foundations",
  title: "Foundations",
  description: "Mathematics before and through the first meanings of number, operation, space, pattern, and measure.",
  level: "foundations",
  tracks: [
    {
      id: "foundations-quantity-counting",
      title: "Quantity and Counting",
      modules: [
        {
          id: "foundations-first-quantities",
          title: "First quantities",
          topics: [
            "Noticing quantities",
            { id: "foundation-small-quantity-recognition", title: "See small groups at a glance", description: "Recognise a small group as one whole without counting every object.", formalTitle: "Subitising", status: "available", implementedSkillId: "skill-subitize-small-quantities", implementedLessonIds: ["lesson-see-small-quantities"], aliases: ["subitizing", "small-quantity recognition"] },
            { id: "foundation-count-each-object-once", title: "Count each object once", description: "Match one counting word to each object, with none missed or counted twice.", formalTitle: "One-to-one correspondence in counting", status: "available", implementedSkillId: "skill-one-to-one-correspondence", implementedLessonIds: ["lesson-count-each-object-once"], aliases: ["one to one counting", "one-to-one correspondence"] },
            { id: "foundation-keep-counting-order", title: "Keep the counting order", description: "Use the number words in the same reliable order whenever you count.", formalTitle: "Stable-order principle", status: "available", implementedSkillId: "skill-stable-counting-order", implementedLessonIds: ["lesson-keep-counting-order"], aliases: ["stable counting order", "stable-order principle"] },
            { id: "foundation-cardinality", title: "Know how many", description: "Understand that the final counting word tells the size of the whole group.", formalTitle: "Cardinality principle", status: "available", implementedSkillId: "skill-cardinality", implementedLessonIds: ["lesson-cardinality-lab"], prerequisiteIds: ["foundation-small-quantity-recognition", "foundation-count-each-object-once", "foundation-keep-counting-order"], aliases: ["cardinality", "cardinality principle"] },
            { title: "Quantity conservation", status: "coming-soon" },
            "Counting in different arrangements",
            "Counting out a requested amount",
            "Counting on and counting back",
          ],
        },
        {
          id: "foundations-numerals-order",
          title: "Numerals and order",
          topics: [
            { title: "Numeral recognition", status: "coming-soon" },
            "Number words",
            { title: "Numeral-to-quantity mapping", status: "coming-soon" },
            { title: "Comparing quantities", status: "coming-soon" },
            { title: "Ordering quantities", status: "coming-soon" },
            "Zero",
            { title: "Number-line intuition", status: "coming-soon" },
            "Ordinal numbers",
          ],
        },
      ],
    },
    {
      id: "foundations-part-whole-operations",
      title: "Parts, Wholes, and First Operations",
      prerequisiteIds: ["foundation-cardinality"],
      modules: [
        {
          id: "foundations-part-whole",
          title: "Building and breaking apart",
          topics: [
            { id: "foundation-compose-decompose", title: "Build and break apart numbers", description: "Make a whole from parts and find different parts that make the same whole.", formalTitle: "Composition and decomposition of number", status: "available", implementedSkillId: "skill-compose-decompose-quantities", implementedLessonIds: ["lesson-part-whole-workshop"], prerequisiteIds: ["foundation-cardinality"], aliases: ["composition and decomposition", "number decomposition"] },
            { title: "Equivalent number splits", status: "coming-soon" },
            { title: "Number bonds", status: "coming-soon" },
            { title: "Missing parts", status: "coming-soon" },
            "Whole-part diagrams",
          ],
        },
        {
          id: "foundations-early-operations",
          title: "Meanings of operations",
          topics: [
            { id: "foundation-addition-combining", title: "Add by joining groups", description: "Join two groups and find how many objects are in the new whole.", formalTitle: "Addition as combining", status: "available", implementedSkillId: "skill-addition-as-combining", implementedLessonIds: ["lesson-addition-combining-studio"], prerequisiteIds: ["foundation-compose-decompose"], aliases: ["addition as combining", "join problems"] },
            { title: "Addition as increasing", status: "coming-soon" },
            { title: "Subtraction as taking away", status: "coming-soon" },
            { title: "Subtraction as difference", status: "coming-soon" },
            { title: "Subtraction as missing part", status: "coming-soon" },
            { title: "Addition and subtraction as inverses", status: "coming-soon" },
            "Equality", "Unknown quantities", "Mental addition", "Mental subtraction",
          ],
        },
      ],
    },
    {
      id: "foundations-pattern-space-measure",
      title: "Pattern, Space, and Measure",
      modules: [
        { id: "foundations-patterns", title: "Patterns and sequences", topics: ["Repeating patterns", "Growing patterns", "Sorting and classifying", "Sequence prediction"] },
        { id: "foundations-spatial", title: "Spatial reasoning", topics: ["Position and direction", "Mental rotation", "Shape composition", "Basic shapes", "Symmetry intuition", "Three-dimensional objects"] },
        { id: "foundations-measure", title: "First measurement", topics: ["Comparing length", "Area intuition", "Volume intuition", "Comparing mass", "Time", "Money", "Choosing units", "Measuring with units"] },
      ],
    },
  ],
});
