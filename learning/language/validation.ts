import type {
  LanguageComplexity,
  Lesson,
  LessonStep,
} from "@/learning/domain/types";

export interface LanguageValidation {
  isValid: boolean;
  errors: string[];
}

const INTERNAL_LANGUAGE = [
  "mastery evidence",
  "response mode",
  "prerequisite graph",
  "demonstrated prerequisite",
  "mathematical invariant",
];

const RESTRICTED_FOUNDATION_LANGUAGE = [
  "coordinate touching",
  "one-to-one correspondence",
  "stable counting sequence",
  "representation",
  "decomposition",
  "cardinality",
  "transfer the idea",
];

export function validateLessonLanguage(lessons: Lesson[]): LanguageValidation {
  const errors: string[] = [];

  for (const lesson of lessons) {
    if (!isLanguageComplexity(lesson.languageLevel)) {
      errors.push(`${lesson.id} needs a valid language level`);
    }
    const allSteps = [
      ...lesson.steps,
      lesson.consolidationSteps.independentPractice,
      lesson.consolidationSteps.transferPractice,
      ...(lesson.consolidationSteps.misconceptionRemediation
        ? [lesson.consolidationSteps.misconceptionRemediation]
        : []),
      lesson.reviewStep,
    ];

    for (const step of allSteps) {
      const level = step.languageLevel ?? lesson.languageLevel;
      if (!isLanguageComplexity(level)) {
        errors.push(`${step.id} needs a valid language level`);
        continue;
      }
      const text = learnerFacingText(step).join(" ").toLowerCase();
      for (const phrase of INTERNAL_LANGUAGE) {
        if (text.includes(phrase)) {
          errors.push(`${step.id} exposes internal phrase “${phrase}”`);
        }
      }
      if (level === "visual" || level === "minimal") {
        for (const phrase of RESTRICTED_FOUNDATION_LANGUAGE) {
          if (text.includes(phrase)) {
            errors.push(`${step.id} uses restricted foundation phrase “${phrase}”`);
          }
        }
        if (step.prompt.length > 180) {
          errors.push(`${step.id} has a long ${level} prompt`);
        }
        if (step.guidance.length > 180) {
          errors.push(`${step.id} has long ${level} guidance`);
        }
      }
    }
  }

  return { isValid: errors.length === 0, errors };
}

function learnerFacingText(step: LessonStep): string[] {
  const content = step.content;
  return [
    step.title,
    step.prompt,
    step.guidance,
    ...step.hints.map((hint) => hint.text),
    content.story,
    content.reveal,
    content.explanation?.body,
    content.explanation?.highlight,
    content.workedExample?.problem,
    content.workedExample?.conclusion,
    ...((content.workedExample?.lines ?? []).flatMap((line) => [line.label, line.body])),
    ...((content.choices ?? []).map((choice) => choice.label)),
    step.assessment?.correctFeedback,
    step.assessment?.retryFeedback,
  ].filter((value): value is string => typeof value === "string");
}

function isLanguageComplexity(value: unknown): value is LanguageComplexity {
  return ["visual", "minimal", "plain", "formal"].includes(String(value));
}
