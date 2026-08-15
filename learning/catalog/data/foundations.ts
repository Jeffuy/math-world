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
      description: "Ways to recognise, count, preserve, and compare whole-number quantities.",
      modules: [
        {
          id: "foundations-first-quantities",
          title: "First quantities",
          description: "Build reliable meanings for how many before relying on written symbols.",
          topics: [
            "Noticing quantities",
            { id: "foundation-small-quantity-recognition", title: "See small groups at a glance", description: "Recognise a small group as one whole without counting every object.", formalTitle: "Subitising", status: "available", implementedSkillId: "skill-subitize-small-quantities", implementedLessonIds: ["lesson-see-small-quantities"], aliases: ["subitizing", "small-quantity recognition"] },
            { id: "foundation-count-each-object-once", title: "Count each object once", description: "Match one counting word to each object, with none missed or counted twice.", formalTitle: "One-to-one correspondence in counting", status: "available", implementedSkillId: "skill-one-to-one-correspondence", implementedLessonIds: ["lesson-count-each-object-once"], aliases: ["one to one counting", "one-to-one correspondence"] },
            { id: "foundation-keep-counting-order", title: "Keep the counting order", description: "Use the number words in the same reliable order whenever you count.", formalTitle: "Stable-order principle", status: "available", implementedSkillId: "skill-stable-counting-order", implementedLessonIds: ["lesson-keep-counting-order"], aliases: ["stable counting order", "stable-order principle"] },
            { id: "foundation-cardinality", title: "Know how many", description: "Understand that the final counting word tells the size of the whole group.", formalTitle: "Cardinality principle", status: "available", implementedSkillId: "skill-cardinality", implementedLessonIds: ["lesson-cardinality-lab"], prerequisiteIds: ["foundation-small-quantity-recognition", "foundation-count-each-object-once", "foundation-keep-counting-order"], aliases: ["cardinality", "cardinality principle"] },
            { id: "foundation-quantity-conservation", kind: "skill", title: "Keep the amount when objects move", description: "Decide whether an amount stays the same when the same objects move or spread out.", formalTitle: "Conservation of number", status: "available", implementedSkillId: "skill-quantity-conservation", implementedLessonIds: ["lesson-quantity-conservation"], prerequisiteIds: ["foundation-cardinality"], aliases: ["quantity conservation", "number conservation"] },
            "Counting in different arrangements",
            "Counting out a requested amount",
            "Counting on and counting back",
          ],
        },
        {
          id: "foundations-numerals-order",
          title: "Numerals and order",
          description: "Connect written number symbols with quantities, order, and positions on a line.",
          topics: [
            { id: "foundation-recognise-numerals", kind: "skill", title: "Recognise written numbers", description: "Identify written numerals as symbols that name numbers.", formalTitle: "Numeral recognition", status: "available", implementedSkillId: "skill-recognise-numerals", implementedLessonIds: ["lesson-recognise-numerals"], aliases: ["numeral recognition", "recognize numerals"] },
            "Number words",
            { id: "foundation-connect-numerals-quantities", kind: "skill", title: "Match written numbers to amounts", description: "Connect a numeral with an object group or dot pattern showing the same amount.", formalTitle: "Numeral-to-quantity mapping", status: "available", implementedSkillId: "skill-connect-numerals-and-quantities", implementedLessonIds: ["lesson-connect-numerals-quantities"], prerequisiteIds: ["foundation-cardinality", "foundation-recognise-numerals"], aliases: ["numeral quantity mapping", "number symbol matching"] },
            { id: "foundation-compare-quantities", kind: "skill", title: "Compare amounts", description: "Decide whether one group has more, fewer, or the same number of objects.", formalTitle: "Comparison of quantities", status: "available", implementedSkillId: "skill-compare-quantities", implementedLessonIds: ["lesson-compare-quantities"], aliases: ["comparing quantities", "more fewer same"] },
            { id: "foundation-order-numbers", kind: "skill", title: "Put numbers in order", description: "Arrange numbers and identify which comes before, after, or between others.", formalTitle: "Ordering whole numbers", status: "available", implementedSkillId: "skill-order-numbers", implementedLessonIds: ["lesson-order-numbers"], prerequisiteIds: ["foundation-compare-quantities", "foundation-connect-numerals-quantities"], aliases: ["ordering quantities", "order numbers"] },
            { id: "foundation-zero", kind: "skill", title: "Understand zero", description: "Connect an empty quantity with the number word zero and the numeral 0.", formalTitle: "Zero as cardinal number", status: "available", implementedSkillId: "skill-zero", implementedLessonIds: ["lesson-understand-zero"], prerequisiteIds: ["foundation-cardinality", "foundation-recognise-numerals"], aliases: ["zero", "empty quantity", "none"] },
            { id: "foundation-number-line-intuition", kind: "skill", title: "Place numbers on a line", description: "Use ordered positions on a number line to locate and compare whole numbers.", formalTitle: "Number-line representation", status: "available", implementedSkillId: "skill-number-line-intuition", implementedLessonIds: ["lesson-number-line-intuition"], prerequisiteIds: ["foundation-order-numbers", "foundation-zero"], aliases: ["number-line intuition", "number line placement"] },
            { id: "foundation-groups-of-ten", kind: "skill", title: "Compose groups of ten", description: "Regroup ten individual ones as one unit of ten without changing the quantity.", formalTitle: "Unitising ten", status: "available", implementedSkillId: "skill-groups-of-ten", implementedLessonIds: ["lesson-groups-of-ten"], prerequisiteIds: ["foundation-number-bonds", "foundation-order-numbers"], aliases: ["groups of ten", "one ten", "unitising ten", "unitizing ten"] },
            "Ordinal numbers",
          ],
        },
      ],
    },
    {
      id: "foundations-part-whole-operations",
      title: "Parts, Wholes, and First Operations",
      description: "Understand how parts make a whole before using operation symbols as shortcuts.",
      prerequisiteIds: ["foundation-cardinality"],
      modules: [
        {
          id: "foundations-part-whole",
          title: "Building and breaking apart",
          description: "Build the same whole from parts and record the relationships among them.",
          topics: [
            { id: "foundation-compose-decompose", title: "Build and break apart numbers", description: "Make a whole from parts and find different parts that make the same whole.", formalTitle: "Composition and decomposition of number", status: "available", implementedSkillId: "skill-compose-decompose-quantities", implementedLessonIds: ["lesson-part-whole-workshop"], prerequisiteIds: ["foundation-cardinality"], aliases: ["composition and decomposition", "number decomposition"] },
            { id: "foundation-equivalent-decompositions", kind: "skill", title: "Find different parts for the same whole", description: "Construct more than one pair of parts that makes the same whole number.", formalTitle: "Equivalent decompositions", status: "available", implementedSkillId: "skill-equivalent-decompositions", implementedLessonIds: ["lesson-equivalent-decompositions"], prerequisiteIds: ["foundation-compose-decompose"], aliases: ["equivalent number splits", "equivalent decompositions"] },
            { id: "foundation-number-bonds", kind: "skill", title: "Read and build number bonds", description: "Connect objects, parts, and numerals in a number-bond diagram.", formalTitle: "Number bonds", status: "available", implementedSkillId: "skill-number-bonds", implementedLessonIds: ["lesson-number-bonds"], prerequisiteIds: ["foundation-compose-decompose", "foundation-connect-numerals-quantities"], aliases: ["number bond", "part whole bond"] },
            { id: "foundation-equality", kind: "skill", title: "Understand the equals sign", description: "Recognise when two amounts or familiar expressions have the same value.", formalTitle: "Equality as a relation", status: "available", implementedSkillId: "skill-equality", implementedLessonIds: ["lesson-understand-equality"], prerequisiteIds: ["foundation-connect-numerals-quantities", "foundation-equivalent-decompositions"], aliases: ["equality", "equals sign", "same value"] },
            { id: "foundation-missing-parts", kind: "skill", title: "Find a missing part", description: "Find an unknown part when the whole and another part are known.", formalTitle: "Missing-part reasoning", status: "available", implementedSkillId: "skill-missing-parts", implementedLessonIds: ["lesson-missing-parts"], prerequisiteIds: ["foundation-compose-decompose", "foundation-equality"], aliases: ["missing part", "unknown part", "find the other part"] },
            "Whole-part diagrams",
          ],
        },
        {
          id: "foundations-early-operations",
          title: "Meanings of operations",
          description: "Develop operation meanings from changes, comparisons, and part-whole relationships.",
          topics: [
            { id: "foundation-addition-combining", title: "Add by joining groups", description: "Join two groups and find how many objects are in the new whole.", formalTitle: "Addition as combining", status: "available", implementedSkillId: "skill-addition-as-combining", implementedLessonIds: ["lesson-addition-combining-studio"], prerequisiteIds: ["foundation-compose-decompose"], aliases: ["addition as combining", "join problems"] },
            { id: "foundation-addition-increasing", kind: "skill", title: "Add by increasing an amount", description: "Model a starting amount that grows when more objects join it.", formalTitle: "Addition as change increase", status: "available", implementedSkillId: "skill-addition-as-increasing", implementedLessonIds: ["lesson-addition-increasing"], prerequisiteIds: ["foundation-addition-combining", "foundation-order-numbers"], aliases: ["addition as increasing", "add more", "change increase"] },
            { id: "foundation-subtraction-taking-away", kind: "skill", title: "Subtract by taking away", description: "Remove a part from a whole and find the amount that remains.", status: "coming-soon", prerequisiteIds: ["foundation-compose-decompose"] },
            { id: "foundation-subtraction-difference", kind: "skill", title: "Compare by finding the difference", description: "Find how many more or fewer one quantity has than another.", status: "coming-soon", prerequisiteIds: ["foundation-compare-quantities", "foundation-subtraction-taking-away"] },
            { id: "foundation-subtraction-missing-part", kind: "skill", title: "Subtract to find a missing part", description: "Use subtraction when the whole and one part are known.", status: "coming-soon", prerequisiteIds: ["foundation-missing-parts", "foundation-subtraction-taking-away"] },
            { id: "foundation-operation-inverses", kind: "skill", title: "Connect addition and subtraction", description: "Use addition and subtraction to describe the same whole-and-parts relationship.", status: "coming-soon", prerequisiteIds: ["foundation-subtraction-missing-part"] },
            "Unknown quantities", "Mental addition", "Mental subtraction",
          ],
        },
      ],
    },
    {
      id: "foundations-pattern-space-measure",
      title: "Pattern, Space, and Measure",
      description: "Early relationships in pattern, position, shape, comparison, and measurement.",
      modules: [
        { id: "foundations-patterns", title: "Patterns and sequences", topics: ["Repeating patterns", "Growing patterns", "Sorting and classifying", "Sequence prediction"] },
        { id: "foundations-spatial", title: "Spatial reasoning", topics: ["Position and direction", "Mental rotation", "Shape composition", "Basic shapes", "Symmetry intuition", "Three-dimensional objects"] },
        { id: "foundations-measure", title: "First measurement", topics: ["Comparing length", "Area intuition", "Volume intuition", "Comparing mass", "Time", "Money", "Choosing units", "Measuring with units"] },
      ],
    },
  ],
});
