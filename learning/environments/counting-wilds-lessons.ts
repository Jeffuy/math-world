import type { Lesson, Skill } from "@/learning/domain/types";
import type { EnvironmentValidation, LessonEnvironment, LessonSceneType, MathematicalActorUse } from "@/learning/environments/types";
import { countingWilds } from "@/learning/worlds/counting-wilds";
import type { WorldDefinition } from "@/learning/worlds/types";

type EnvironmentAuthoring = Pick<LessonEnvironment,
  "scene" | "introduction" | "backgroundLayers" | "foregroundDecoration" |
  "creatureVariant" | "mathematicalActorUses" | "creatureRepresentations" |
  "ambientActors" | "supportingCharacter" | "mathematicalSignage" | "ambientAnimation"
>;

const authoredBySkillId: Record<string, EnvironmentAuthoring> = {
  "skill-subitize-small-quantities": authored("meadow", "Small patterns appear briefly at Mibble Lookout.", [], "grass", "meadow"),
  "skill-one-to-one-correspondence": authored("meadow", "The Mibbles are ready to be counted, one careful touch at a time.", ["concrete-objects"], "grass", "meadow"),
  "skill-stable-counting-order": authored("grove", "Echo Stumps keeps the counting words in a steady order.", [], "leaves", "leaf"),
  "skill-recognise-numerals": authored("village", "Orli has opened the quiet sign path through Symbol Village.", [], "signpost", "courier", "orli", "abstract-marks"),
  "skill-compare-quantities": authored("bridge", "Two Mibble groups wait on opposite sides of Twinbank Bridge.", ["concrete-objects"], "bridge-rail", "meadow"),
  "skill-cardinality": authored("grove", "A counted group gathers at How-Many Bridge.", ["concrete-objects", "transformation"], "leaves", "leaf"),
  "skill-zero": authored("empty-clearing", "The last Mibble leaves, and the clearing still has a quantity.", ["concrete-objects"], "signpost", "moon", undefined, "none", "none"),
  "skill-quantity-conservation": authored("grove", "The same Mibbles move across Wandering Glade without anyone joining or leaving.", ["transformation"], "leaves", "leaf"),
  "skill-connect-numerals-and-quantities": authored("village", "At Naming House, groups and written numerals meet.", ["concrete-objects"], "signpost", "courier", "orli", "abstract-marks"),
  "skill-order-numbers": authored("trail", "Before-and-After Fork keeps neighbouring numbers in view.", [], "trail-stones", "moon"),
  "skill-number-line-intuition": authored("trail", "The precise number line runs beside the Number Trail.", [], "trail-stones", "moon"),
  "skill-compose-decompose-quantities": authored("cavern", "Wholemouth Cavern has one chamber for a whole and two for its parts.", ["part-whole"], "cave-edge", "cave", "kivi"),
  "skill-equivalent-decompositions": authored("cavern", "Kivi is looking for another split that keeps the same whole.", ["part-whole"], "cave-edge", "cave", "kivi"),
  "skill-number-bonds": authored("cavern", "Bondstone Arch connects one whole with both of its parts.", ["part-whole"], "cave-edge", "cave", "kivi"),
  "skill-equality": authored("balance-gate", "The Balance Gate opens when both sides have the same value.", ["concrete-objects"], "gate-posts", "courier", undefined, "abstract-marks"),
  "skill-addition-as-combining": authored("meeting-clearing", "Two Mibble groups arrive at the same meeting place.", ["concrete-objects", "combining"], "grass", "meadow"),
  "skill-missing-parts": authored("cavern", "A known whole reaches Veiled Split Gate with one part still covered.", ["concrete-objects"], "cave-edge", "cave", "kivi"),
  "skill-addition-as-increasing": authored("meeting-clearing", "One Mibble group follows Growing Trail as more travellers join it.", ["concrete-objects", "increasing"], "trail-stones", "meadow"),
  "skill-groups-of-ten": authored("trail", "Tenstone Pass bands ten individual Mibbles into one unit of ten.", ["concrete-objects", "grouping-ten"], "trail-stones", "moon"),
};

export const countingWildsLessonEnvironments: LessonEnvironment[] = countingWilds.stages.flatMap((stage) => {
  if (stage.kind !== "playable" || !stage.lessonId) return [];
  const region = countingWilds.regions.find((candidate) => candidate.id === stage.regionId);
  const authoring = authoredBySkillId[stage.skillId];
  if (!region || !authoring) return [];
  return [{
    id: `${countingWilds.id}:${stage.id}`,
    worldId: countingWilds.id,
    stageId: stage.id,
    skillId: stage.skillId,
    lessonId: stage.lessonId,
    regionId: stage.regionId,
    regionName: region.name,
    landmark: stage.landmark,
    ...authoring,
  }];
});

export const lessonEnvironmentBySkillId = new Map(countingWildsLessonEnvironments.map((environment) => [environment.skillId, environment]));
export const lessonEnvironmentByLessonId = new Map(countingWildsLessonEnvironments.map((environment) => [environment.lessonId, environment]));

export function resolveLessonEnvironment(skillId: string): LessonEnvironment {
  const environment = lessonEnvironmentBySkillId.get(skillId);
  if (!environment) throw new Error(`No lesson environment for ${skillId}`);
  return environment;
}

export function validateLessonEnvironments(
  environments: LessonEnvironment[],
  skills: Skill[],
  lessons: Lesson[],
  world: WorldDefinition,
): EnvironmentValidation {
  const errors: string[] = [];
  const skillsById = new Map(skills.map((skill) => [skill.id, skill]));
  const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const stagesById = new Map(world.stages.map((stage) => [stage.id, stage]));
  const ids = new Set<string>();
  const mappedSkills = new Set<string>();
  for (const environment of environments) {
    if (ids.has(environment.id)) errors.push(`Duplicate lesson environment ${environment.id}`);
    ids.add(environment.id);
    if (mappedSkills.has(environment.skillId)) errors.push(`Duplicate environment skill ${environment.skillId}`);
    mappedSkills.add(environment.skillId);
    const skill = skillsById.get(environment.skillId);
    const lesson = lessonsById.get(environment.lessonId);
    const stage = stagesById.get(environment.stageId);
    if (!skill) errors.push(`${environment.id} references a missing skill`);
    if (!lesson) errors.push(`${environment.id} references a missing lesson`);
    if (!stage) errors.push(`${environment.id} references a missing stage`);
    if (lesson && lesson.skillId !== environment.skillId) errors.push(`${environment.id} lesson and skill differ`);
    if (stage && (stage.skillId !== environment.skillId || stage.lessonId !== environment.lessonId)) errors.push(`${environment.id} contradicts its world stage`);
    if (environment.worldId !== world.id) errors.push(`${environment.id} references the wrong world`);
    if (!world.regions.some((region) => region.id === environment.regionId)) errors.push(`${environment.id} references a missing region`);
  }
  for (const lesson of lessons) {
    const skill = skillsById.get(lesson.skillId);
    if (skill?.releaseStatus === "available" && !mappedSkills.has(skill.id)) errors.push(`Missing lesson environment for ${skill.id}`);
  }
  return { isValid: errors.length === 0, errors };
}

function authored(
  scene: LessonSceneType,
  introduction: string,
  mathematicalActorUses: MathematicalActorUse[],
  foregroundDecoration: LessonEnvironment["foregroundDecoration"],
  creatureVariant: LessonEnvironment["creatureVariant"],
  supportingCharacter?: LessonEnvironment["supportingCharacter"],
  mathematicalSignage: LessonEnvironment["mathematicalSignage"] = "none",
  ambientActors: LessonEnvironment["ambientActors"] = "separated",
): EnvironmentAuthoring {
  const layerByScene: Record<LessonSceneType, LessonEnvironment["backgroundLayers"]> = {
    meadow: ["sky", "terrain", "trees"],
    grove: ["sky", "terrain", "trees"],
    village: ["sky", "terrain", "signs"],
    bridge: ["sky", "terrain", "water"],
    "empty-clearing": ["sky", "terrain", "signs"],
    trail: ["sky", "terrain", "stones"],
    cavern: ["terrain", "cave", "stones"],
    "meeting-clearing": ["sky", "terrain", "trees"],
    "balance-gate": ["sky", "terrain", "gate"],
  };
  return {
    scene,
    introduction,
    backgroundLayers: layerByScene[scene],
    foregroundDecoration,
    creatureVariant,
    mathematicalActorUses,
    creatureRepresentations: mathematicalActorUses.includes("part-whole")
      ? ["objects", "part-whole"]
      : mathematicalActorUses.includes("grouping-ten")
        ? ["objects", "ten-unit"]
        : ["objects"],
    ambientActors,
    ...(supportingCharacter ? { supportingCharacter } : {}),
    mathematicalSignage,
    ambientAnimation: scene === "empty-clearing" ? "none" : "subtle",
  };
}
