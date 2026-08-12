# Curriculum

## Graph model

Every `Skill` names one mathematical idea, useful representations, learning objectives, known misconceptions, mastery gates, and explicit prerequisite edges. A skill does not carry a scalar generator difficulty.

The graph validator rejects duplicate IDs, repeated or missing prerequisite references, self-references, invalid mastery requirements, missing ideas or representations, and cycles. Lesson validation separately checks skill references, step IDs, teaching purposes, progressive hint order, generator and response compatibility, direct-evidence gates, quantity profiles, transfer integrity, consolidation, delayed review, and misconception IDs.

## Foundation concept map

The seed map contains 23 concepts. It is intentionally wider than the six released journeys:

```text
Quantity and counting
├─ see small quantities [journey] ─────┐
├─ count each object once [journey] ───┼─ know how many (cardinality) [journey]
└─ keep the counting order [journey] ──┘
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

The three counting foundations are parallel roots; none is fabricated as a prerequisite of another. Cardinality requires evidence from all three. Written numeral recognition remains a separate root and later connects to quantity after cardinality. The source data carries the complete edges where the compact diagram omits cross-links. This is a concept graph, not a promised release plan. Concepts without full teaching content remain `coming-soon`.

## Lesson authoring boundary

- `learning/curriculum/` owns concepts, prerequisites, and graph validation.
- `learning/lessons/` owns teaching sequences and multidimensional assessment profiles.
- `learning/exercises/generators/` turns a lesson step plus seed into a concrete exercise.
- `learning/exercises/validation.ts` evaluates typed learner responses without UI knowledge.
- `learning/misconceptions/` owns diagnoses and targeted remediation.

React may interpret interaction kinds and display representations. It must not contain skill-specific answers, number-generation rules, misconception diagnosis, or mastery weights.

## Adding content

When adding a concept, define the mathematical idea and prerequisite evidence first. Then identify useful representations and likely misconceptions. Only then author a lesson sequence and registered deterministic generator where assessment is needed.

New content should earn its place by teaching a relationship or exposing a misconception. Do not expand the map with arbitrary ranges such as “add within 10” and “add within 20” when the mathematical idea is unchanged. A released concept needs a focused teaching journey, independent and transfer consolidation steps, and a separately authored delayed-review step. Every assessment must use a response behaviour and evidence quality that honestly measure its concept.

## Determinism

A generator returns the same `GeneratedExercise` for the same lesson step, seed, and generator version. When generation changes meaningfully, introduce a new generator ID rather than silently changing persisted sessions.
