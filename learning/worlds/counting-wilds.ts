import type { WorldDefinition, WorldStage } from "@/learning/worlds/types";

const playable = (
  id: string,
  skillId: string,
  lessonId: string,
  x: number,
  y: number,
  regionId: string,
  landmark: string,
  description: string,
): WorldStage => ({ id, skillId, lessonId, kind: "playable", x, y, regionId, landmark, description });

const future = (
  id: string,
  skillId: string,
  x: number,
  y: number,
  regionId: string,
  landmark: string,
  description: string,
): WorldStage => ({ id, skillId, lessonId: null, kind: "future", x, y, regionId, landmark, description });

export const countingWilds: WorldDefinition = {
  id: "counting-wilds",
  title: "The Counting Wilds",
  subtitle: "Follow living paths from first quantities to parts, symbols, and first operations.",
  status: "expanding",
  bounds: { width: 1720, height: 1080 },
  regions: [
    { id: "arrival-meadow", name: "Arrival Meadow", description: "Small groups gather in the open grass.", x: 35, y: 395, width: 420, height: 560, tone: "meadow" },
    { id: "counting-grove", name: "Counting Grove", description: "Three forest paths build the foundations of counting.", x: 270, y: 500, width: 500, height: 500, tone: "grove" },
    { id: "symbol-village", name: "Symbol Village", description: "Signs and stones connect number names, symbols, and amounts.", x: 220, y: 65, width: 610, height: 440, tone: "village" },
    { id: "comparison-crossing", name: "Comparison Crossing", description: "Two banks make more, fewer, and the same visible.", x: 90, y: 230, width: 455, height: 315, tone: "river" },
    { id: "number-trail", name: "The Number Trail", description: "Evenly spaced stones climb toward ordered positions.", x: 760, y: 65, width: 640, height: 430, tone: "trail" },
    { id: "splitstone-caverns", name: "Splitstone Caverns", description: "Whole groups enter chambers and emerge as connected parts.", x: 650, y: 470, width: 760, height: 505, tone: "cave" },
    { id: "operation-clearing", name: "First Operation Clearing", description: "Groups meet and equal values open the old balance gate.", x: 1040, y: 500, width: 620, height: 520, tone: "clearing" },
  ],
  stages: [
    playable("stage-see-small", "skill-subitize-small-quantities", "lesson-see-small-quantities", 125, 555, "arrival-meadow", "Mibble Lookout", "Notice a small group as one whole."),
    playable("stage-count-once", "skill-one-to-one-correspondence", "lesson-count-each-object-once", 170, 715, "arrival-meadow", "Trackleaf Path", "Count every object without missing or repeating one."),
    playable("stage-counting-order", "skill-stable-counting-order", "lesson-keep-counting-order", 300, 890, "counting-grove", "Echo Stumps", "Keep the counting words in their stable order."),
    playable("stage-recognise-numerals", "skill-recognise-numerals", "lesson-recognise-numerals", 330, 170, "symbol-village", "Signkeeper Steps", "Connect a number name with its written symbol."),
    playable("stage-compare", "skill-compare-quantities", "lesson-compare-quantities", 195, 330, "comparison-crossing", "Twinbank Bridge", "Decide whether one group has more, fewer, or the same."),
    playable("stage-cardinality", "skill-cardinality", "lesson-cardinality-lab", 520, 690, "counting-grove", "How-Many Bridge", "Use the final count to name the whole collection."),
    playable("stage-zero", "skill-zero", "lesson-understand-zero", 585, 270, "symbol-village", "The Empty Clearing", "See zero as the number for an empty collection."),
    playable("stage-conservation", "skill-quantity-conservation", "lesson-quantity-conservation", 690, 875, "counting-grove", "Wandering Glade", "Keep an amount steady while its objects move."),
    playable("stage-connect-numerals", "skill-connect-numerals-and-quantities", "lesson-connect-numerals-quantities", 650, 445, "symbol-village", "Naming House", "Match a written numeral with the amount it names."),
    playable("stage-order", "skill-order-numbers", "lesson-order-numbers", 900, 340, "number-trail", "Before-and-After Fork", "Arrange numbers and find their neighbours."),
    playable("stage-number-line", "skill-number-line-intuition", "lesson-number-line-intuition", 1180, 205, "number-trail", "Stepping-Stone Rise", "Place a whole number at its position on a line."),
    playable("stage-compose", "skill-compose-decompose-quantities", "lesson-part-whole-workshop", 790, 690, "splitstone-caverns", "Wholemouth Cavern", "Make a whole from parts and break it apart again."),
    playable("stage-equivalent", "skill-equivalent-decompositions", "lesson-equivalent-decompositions", 1015, 820, "splitstone-caverns", "Many-Ways Chamber", "Build different pairs of parts for the same whole."),
    playable("stage-number-bonds", "skill-number-bonds", "lesson-number-bonds", 1030, 590, "splitstone-caverns", "Bondstone Arch", "Read how a complete number bond connects one whole and two parts."),
    playable("stage-equality", "skill-equality", "lesson-understand-equality", 1245, 690, "operation-clearing", "The Balance Gate", "Recognise when two sides have the same value."),
    playable("stage-addition", "skill-addition-as-combining", "lesson-addition-combining-studio", 1160, 905, "operation-clearing", "Meeting Place", "Join two groups to make one total."),
    future("stage-missing-parts", "skill-missing-parts", 1480, 745, "operation-clearing", "Veiled Split Gate", "A future path for finding an unknown part."),
    future("stage-addition-increasing", "skill-addition-as-increasing", 1480, 955, "operation-clearing", "Growing Trail", "A future path where a quantity increases."),
    future("stage-groups-ten", "skill-groups-of-ten", 1460, 425, "number-trail", "Tenstone Pass", "A future path toward groups of ten."),
  ],
  landmarks: [
    { id: "landmark-village", label: "Symbol Village", x: 450, y: 105, kind: "village" },
    { id: "landmark-bridge", label: "Comparison Crossing", x: 270, y: 415, kind: "bridge" },
    { id: "landmark-zero", label: "Empty Clearing", x: 570, y: 195, kind: "clearing" },
    { id: "landmark-peak", label: "Number Trail", x: 1120, y: 105, kind: "peak" },
    { id: "landmark-cave", label: "Splitstone", x: 860, y: 565, kind: "cave" },
    { id: "landmark-gate", label: "Balance Gate", x: 1280, y: 600, kind: "gate" },
  ],
  pathBends: [
    { pathId: "stage-recognise-numerals--stage-zero", dx: 30, dy: -52 },
    { pathId: "stage-cardinality--stage-zero", dx: -48, dy: -40 },
    { pathId: "stage-compare--stage-order", dx: 40, dy: -78 },
    { pathId: "stage-connect-numerals--stage-order", dx: 18, dy: -44 },
    { pathId: "stage-zero--stage-number-line", dx: 52, dy: -110 },
    { pathId: "stage-order--stage-number-line", dx: 25, dy: -44 },
    { pathId: "stage-connect-numerals--stage-number-bonds", dx: 40, dy: -55 },
    { pathId: "stage-equivalent--stage-equality", dx: 34, dy: 44 },
    { pathId: "stage-order--stage-addition-increasing", dx: 100, dy: -10 },
    { pathId: "stage-order--stage-groups-ten", dx: 80, dy: -58 },
  ],
  futureExit: { label: "More paths will open here", x: 1640, y: 570 },
};

export const countingWildsStageById = new Map(countingWilds.stages.map((stage) => [stage.id, stage]));
