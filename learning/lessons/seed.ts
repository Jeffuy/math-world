import type { Lesson } from "@/learning/domain/types";
import { additionCombiningLesson } from "@/learning/lessons/addition-combining";
import { cardinalityLesson } from "@/learning/lessons/cardinality";
import { composeDecomposeLesson } from "@/learning/lessons/compose-decompose";
import { oneToOneLesson } from "@/learning/lessons/one-to-one";
import { stableCountingOrderLesson } from "@/learning/lessons/stable-counting-order";
import { subitizingLesson } from "@/learning/lessons/subitizing";

export const seedLessons: Lesson[] = [
  subitizingLesson,
  oneToOneLesson,
  stableCountingOrderLesson,
  cardinalityLesson,
  composeDecomposeLesson,
  additionCombiningLesson,
];

export const seedLessonById = new Map(seedLessons.map((lesson) => [lesson.id, lesson]));
