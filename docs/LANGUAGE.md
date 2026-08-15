# Learner-facing language

## Separate axes

Mathematical depth and reading difficulty are independent. A beginner in mathematics may be an adult, and an advanced mathematics learner may prefer concise instructions. Never infer age, maturity, or reading ability from mathematical progress.

Every lesson declares a default `languageLevel`; a step may override it when the mathematical purpose genuinely requires different language.

| Level | Purpose | Typical copy |
| --- | --- | --- |
| `visual` | The layout, demonstration, highlight, or action carries most of the meaning. | “Tap each dot.” |
| `minimal` | One short instruction or idea at a time, using common words. | “Touch each dot once.” |
| `plain` | Normal clear English for general mathematical learning. | “Different pairs can make the same whole.” |
| `formal` | Defined academic terminology when it becomes useful. | “A function is injective when different inputs have different outputs.” |

Simple language must remain age-neutral. Avoid baby talk, inflated excitement, condescending praise, and constant exclamation marks. Pip may be playful; the mathematics remains respectful.

## Idea before name

The learner usually experiences an idea before receiving its formal name. The lesson player therefore uses plain names, while the curriculum atlas may expose both:

- **Know how many** — mathematical name: **Cardinality principle**;
- **Count each object once** — mathematical name: **One-to-one correspondence in counting**;
- **Build and break apart numbers** — mathematical name: **Composition and decomposition of number**.

Formal terminology is optional detail at foundation level, not a reading gate.

Symbol learning must keep the name and symbol distinct. Numeral-recognition prompts use number words such as “seven” and ask the learner to choose `7`; they do not print the target symbol in the prompt. All symbols in an assessed range must be introduced first. At foundation level, read `=` as “has the same value as,” and explain zero as the number for none in a specific collection. Use `?` or a blank for unknown information; never use zero to mean unknown.

Accessible descriptions follow the same given-versus-answer boundary as visible copy. When quantity is the requested response, say “group of countable objects” instead of announcing its count. When a value is legitimately given, a precise label remains appropriate.

## Validation

`learning/language/validation.ts` provides lightweight safeguards. Visual and minimal steps reject known internal or unnecessarily formal phrases such as `mastery evidence`, `response mode`, `prerequisite graph`, `coordinate touching`, and `one-to-one correspondence`. It also guards unusually long prompts and guidance.

The same module exports a narrower beginner-UI terminology list. Static tests scan learner-facing React files, including placement, the lesson player and library, brief-visual support, progress, feedback, completion, and route copy. This catches product-system phrases such as `direct evidence`, `provisional proficiency`, and `targeted consolidation` without banning legitimate mathematical terminology in advanced content or developer documentation.

This is not a readability score and must not become a brittle vocabulary ban. Contributors should still review every learner-facing sentence in context, including hints, feedback, choices, explanations, worked examples, buttons, waiting states, completion states, and progress summaries.
