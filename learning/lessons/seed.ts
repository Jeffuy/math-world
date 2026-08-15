import type { Lesson } from "@/learning/domain/types";
import { additionCombiningLesson } from "@/learning/lessons/addition-combining";
import { additionIncreasingLesson } from "@/learning/lessons/addition-increasing";
import { cardinalityLesson } from "@/learning/lessons/cardinality";
import { compareQuantitiesLesson } from "@/learning/lessons/compare-quantities";
import { connectNumeralsQuantitiesLesson } from "@/learning/lessons/connect-numerals-quantities";
import { composeDecomposeLesson } from "@/learning/lessons/compose-decompose";
import { equivalentDecompositionsLesson } from "@/learning/lessons/equivalent-decompositions";
import { equalityLesson } from "@/learning/lessons/equality";
import { groupsOfTenLesson } from "@/learning/lessons/groups-of-ten";
import { missingPartsLesson } from "@/learning/lessons/missing-parts";
import { numberBondsLesson } from "@/learning/lessons/number-bonds";
import { numberLineIntuitionLesson } from "@/learning/lessons/number-line-intuition";
import { oneToOneLesson } from "@/learning/lessons/one-to-one";
import { orderNumbersLesson } from "@/learning/lessons/order-numbers";
import { quantityConservationLesson } from "@/learning/lessons/quantity-conservation";
import { recogniseNumeralsLesson } from "@/learning/lessons/recognise-numerals";
import { stableCountingOrderLesson } from "@/learning/lessons/stable-counting-order";
import { subitizingLesson } from "@/learning/lessons/subitizing";
import { zeroLesson } from "@/learning/lessons/zero";

export const seedLessons: Lesson[] = [
  subitizingLesson,
  oneToOneLesson,
  stableCountingOrderLesson,
  recogniseNumeralsLesson,
  compareQuantitiesLesson,
  cardinalityLesson,
  zeroLesson,
  quantityConservationLesson,
  connectNumeralsQuantitiesLesson,
  orderNumbersLesson,
  numberLineIntuitionLesson,
  composeDecomposeLesson,
  equivalentDecompositionsLesson,
  numberBondsLesson,
  equalityLesson,
  additionCombiningLesson,
  missingPartsLesson,
  additionIncreasingLesson,
  groupsOfTenLesson,
];

export const seedLessonById = new Map(seedLessons.map((lesson) => [lesson.id, lesson]));
