import type { GeneratedExercise } from "@/learning/domain/types";
import { createSeededRandom, shuffleWithSeed } from "@/learning/math/seeded-random";

export function generateQuantityRecognition(seed: number): GeneratedExercise {
  const random = createSeededRandom(seed);
  const quantity = 1 + Math.floor(random() * 6);
  const distractors = new Set<number>();

  for (const offset of [-2, -1, 1, 2]) {
    const candidate = quantity + offset;
    if (candidate >= 1 && candidate <= 8) distractors.add(candidate);
    if (distractors.size === 2) break;
  }

  while (distractors.size < 2) {
    const candidate = 1 + Math.floor(random() * 8);
    if (candidate !== quantity) distractors.add(candidate);
  }

  return {
    id: `quantity-${seed}`,
    templateId: "template-recognise-quantity",
    skillId: "skill-recognise-quantities",
    kind: "select-number",
    prompt: "How many sparks do you see?",
    seed,
    payload: {
      quantity,
      options: shuffleWithSeed([quantity, ...distractors], seed + 17),
    },
    expectedAnswer: String(quantity),
  };
}
