# Curriculum

## Graph model

Every `Skill` names one mathematical idea, useful representations, learning objectives, known misconceptions, mastery gates, and explicit prerequisite edges. A skill does not carry a scalar generator difficulty.

The graph validator rejects duplicate IDs, repeated or missing prerequisite references, self-references, invalid mastery requirements, missing ideas or representations, and cycles. Lesson validation separately checks skill references, step IDs, progressive hint order, generator IDs, quantity profiles, and misconception IDs.

## Foundation concept map

The seed map contains 23 concepts. It is intentionally wider than the three released exemplar journeys:

```text
Quantity and counting
├─ see small quantities
├─ count each object once
├─ keep the counting order
└─ know how many (cardinality) [exemplar]
   ├─ keep quantity through change
   ├─ compare quantities
   └─ build and break apart quantities [exemplar]
      ├─ equivalent decompositions
      ├─ number bonds ───────────────┐
      ├─ missing parts               │
      ├─ addition as combining [exemplar]
      │  ├─ addition as increasing
      │  ├─ reverse addends
      │  └─ unknown addends
      └─ subtraction as taking away
         ├─ subtraction as difference
         ├─ subtraction as missing part
         └─ addition/subtraction relationship

Numerals and order
├─ recognise numerals
└─ connect numerals and quantities
   └─ order numbers
      └─ number-line intuition

number bonds + order numbers
└─ compose groups of ten
```

The source data carries the complete edges where the compact diagram omits cross-links. This is a concept graph, not a promised release plan. Concepts without full teaching content remain `coming-soon`.

## Lesson authoring boundary

- `learning/curriculum/` owns concepts, prerequisites, and graph validation.
- `learning/lessons/` owns teaching sequences and multidimensional assessment profiles.
- `learning/exercises/generators/` turns a lesson step plus seed into a concrete exercise.
- `learning/exercises/validation.ts` evaluates answers without UI knowledge.
- `learning/misconceptions/` owns diagnoses and targeted remediation.

React may interpret interaction kinds and display representations. It must not contain skill-specific answers, number-generation rules, misconception diagnosis, or mastery weights.

## Adding content

When adding a concept, define the mathematical idea and prerequisite evidence first. Then identify useful representations and likely misconceptions. Only then author a lesson sequence and registered deterministic generator where assessment is needed.

New content should earn its place by teaching a relationship or exposing a misconception. Do not expand the map with arbitrary ranges such as “add within 10” and “add within 20” when the mathematical idea is unchanged.

## Determinism

A generator returns the same `GeneratedExercise` for the same lesson step, seed, and generator version. When generation changes meaningfully, introduce a new generator ID rather than silently changing persisted sessions.
