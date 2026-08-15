# Lesson authoring standard

This guide defines the production contract for Mathworld lessons. It complements [LEARNING.md](./LEARNING.md), [CURRICULUM.md](./CURRICULUM.md), and [LANGUAGE.md](./LANGUAGE.md). The executable specifications live in `learning/lessons/specifications.ts`.

## Three different layers

Keep these layers separate:

1. A **catalog topic** is a navigational or conceptual area. It can organise the atlas without being directly teachable and does not map to a lesson.
2. A **catalog skill** is a specific learnable capability. A future skill has an authored description and prerequisite intent, but no implementation mapping. An available skill maps to exactly one active curriculum skill and one or more real lessons.
3. A **lesson** is a playable teaching journey for an available skill. It supplies deterministic exercises, validation, remediation, consolidation, and delayed review.

`kind` answers what a catalog node means. `status` answers whether it is playable now. Do not infer one from the other.

## Required teaching specification

Before a lesson is released, add one `SkillTeachingSpecification` containing:

- the exact skill and primary catalog node IDs;
- the mathematical idea and learner goal;
- why each prerequisite is necessary and what is explicitly not a prerequisite;
- formal terminology, where useful to adults and educators;
- the planned representation sequence and teaching journey;
- a worked example and guided-practice intent;
- what counts as direct evidence and examples of weak or supporting evidence;
- the transfer context;
- likely misconceptions and targeted remediation;
- a delayed-review plan;
- learner language level and accessibility provisions.

The specification is not learner-facing copy. It is the durable bridge between curriculum intent, lesson data, and review.

### Mathematical idea

State the exact relationship or invariant, not the activity used to teach it.

### Prerequisites

Name only capabilities without which this idea cannot yet be understood, and explain each edge.

### Non-prerequisites

Name tempting dependencies that must not block the skill. This prevents the graph from becoming an unnecessarily rigid sequence.

### Learner-facing goal

Describe an observable capability in natural language.

### Formal mathematical name

Record the established term when it helps educators or later study. It need not lead the learner experience.

### Representations

List the mathematical forms used and the reason for moving among them.

### Teaching journey

Describe how the learner will experience, articulate, practise, and revisit the idea.

### Worked example

Specify what Mathworld demonstrates and which reasoning is made visible.

### Guided practice

Specify the remaining support and how it prepares the learner for independence.

### Independent evidence

Describe the learner behaviour that directly demonstrates the target capability.

### Transfer

Name the new context or representation and why the mathematical demand remains fair.

### Misconceptions

Distinguish plausible wrong ideas from ordinary slips.

### Remediation

Give a concrete action or representation that addresses each important misconception.

### Delayed review

Specify a fresh task that can check the idea after the review interval.

### Language level

Choose the reading complexity independently from the mathematical depth.

### Accessibility

Name the alternative controls or supports required to preserve access to the mathematics.

### What must not count as mastery evidence

List weak surrogate behaviours explicitly so implementation convenience cannot silently redefine the skill.

## Teaching journey

Every lesson must do more than present a sequence of questions. The normal journey is:

1. **Discover or manipulate.** Let the learner notice or act on the mathematical relationship.
2. **Explain.** State the idea explicitly in short, natural English.
3. **Worked example.** Show the reasoning, not only the answer.
4. **Guided practice.** Provide support that can be removed.
5. **Independent evidence.** Ask the learner to produce or construct the target capability.
6. **Transfer.** Change the context or representation without changing the mathematical idea.
7. **Reflect.** Reconnect the activity to the idea in learner language.
8. **Consolidate and revisit.** Supply independent practice, transfer practice, misconception remediation, and a fresh delayed review.

Not every mathematical idea needs the same interaction. Prefer the smallest interaction that exposes the intended reasoning: touching for one-to-one correspondence, construction for ordering and part-whole work, and mathematical positions for number lines.

When a released lesson receives a world environment, author context only after choosing the necessary representation. Use creatures for genuinely concrete actions, preserve structured dots and exact mathematical controls when they are stronger, and keep the environment free of answers and learning rules. Declare ambient and mathematical actors separately; never add a decorative countable group to a count-sensitive screen. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

## Evidence quality

Assessment mode alone does not establish evidence quality. Ask whether the response demonstrates the target capability.

- A recognition choice can be direct when recognition itself is the skill, such as identifying a numeral.
- A choice is weak for a productive skill when the learner should construct, order, locate, or calculate.
- Persistent visual support is accessible teaching support, but it cannot be counted as direct evidence when brief visual recognition is the target.
- Raw pointer coordinates are never mathematical evidence. A number-line response stores and validates the mathematical value.
- Replaying a completed exercise may support learning, but it must not add XP or another mastery observation.

Document both the strong evidence and tempting weak substitutes in the teaching specification.

## Assessment integrity

Given information and answer information must be explicitly separated. A learner must never receive the correct response unintentionally through the prompt, fixed answer position, initial control state, representation, generated payload, hidden text, or accessible name.

For every independent, transfer, placement, and delayed-review task:

- declare answer-bearing presentation fields in typed `hiddenFields` and render them as `?`, a blank, or a non-leaking equivalent before representation branching;
- use the same masking rule for visible and programmatic labels;
- shuffle generated choices deterministically when position could predict correctness;
- start response controls without a valid submitted value and require an intentional construction or selection;
- declare `requiresInteractionBeforeResponse` when a transformation or experiment is part of the evidence;
- keep worked-example values out of fresh assessment state.

Guided support may reveal more, but the support must be deliberate and its evidence quality honest. Do not infer secrecy in React from generator names. Review each generated task by asking whether it can be answered correctly without demonstrating the intended capability.

Number Bonds and Missing Parts are separate constructs. Number Bonds identifies the whole, identifies both parts, and matches complete known relationships to complete bond diagrams. Missing Parts requires producing an unknown part from a known whole and visible part without assuming subtraction notation.

## Deterministic generation and validation

All assessed exercises must be generated deterministically from the lesson seed and step. A saved seed must reproduce the same mathematical task after a reload.

Validation must remain presentation-agnostic. It receives mathematical responses such as a chosen value, an ordered sequence, a touch history, a pair of parts, or a number-line value. It must not depend on React state, pixels, animation, or DOM layout.

New generators and response modes require:

- a typed response definition and learner response;
- deterministic generation tests;
- correct, incorrect, malformed, and boundary validation tests;
- persistence and replay checks;
- accessible presentation controls for pointer, touch, and keyboard when applicable.

## Language

Learner-facing copy should describe the next action and the mathematical idea. Do not expose implementation or curriculum-system vocabulary such as evidence profiles, response modes, prerequisite graphs, provisional proficiency, mastery gates, or retention checks.

Formal terms may appear as optional supporting labels. They must never replace the plain explanation.

## Accessibility

Accessibility is part of the interaction design, not a later variant. Each lesson specification must name its provisions. At minimum:

- all controls have visible and programmatic labels;
- keyboard operation does not require drag gestures;
- touch targets are usable without fine pointing;
- colour and motion are not the only carriers of meaning;
- reduced motion preserves all mathematical information;
- optional learning support remains available even when it changes the strength of an assessment observation.

## Catalog release checklist

Before changing a catalog skill to `available`, verify:

- the active curriculum skill exists and has audited prerequisites;
- exactly one primary catalog node maps to the skill;
- every referenced lesson exists and maps back to that skill;
- the teaching specification exists and points to the same catalog node;
- the lesson passes structural, language, generation, accessibility, persistence, and mastery tests;
- the catalog contains no generated filler description or claimed implementation for future content.

## Review checklist

Reviewers should be able to answer yes to each question:

- Is the mathematical idea more precise than the activity?
- Are prerequisites necessary rather than merely conventional?
- Does the lesson teach before it measures?
- Does independent evidence require the target capability?
- Is transfer meaningfully new while staying fair?
- Does remediation address a named misconception?
- Is delayed review fresh and scheduled after the initial learning?
- Can the interaction be completed with keyboard and touch?
- Does learner copy sound natural to a beginner?
- Does every catalog, skill, specification, and lesson ID map exactly?
