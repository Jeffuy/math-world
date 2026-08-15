# Curriculum

Mathworld has three related production layers:

- the **coverage atlas** in `learning/catalog/`, containing the long-term roadmap from first quantities to the research frontier;
- the **teachable skill graph** in `learning/curriculum/`, containing precise capabilities and prerequisite intent;
- the **implemented lessons** in `learning/lessons/`, containing playable teaching journeys.

A catalog node's `kind` describes whether it is an area, grouping topic, or teachable skill. Its `status` describes readiness. A future node may therefore be `kind: "skill"` without an implementation. A catalog node may link to an active skill and lesson only when its status is `available`. Planned nodes are searchable and browsable, but never playable.

## Graph model

Every `Skill` names one mathematical idea, useful representations, learning objectives, known misconceptions, mastery gates, and explicit prerequisite edges. A skill does not carry a scalar generator difficulty.

The graph validator rejects duplicate IDs, repeated or missing prerequisite references, self-references, invalid mastery requirements, missing ideas or representations, and cycles. Lesson validation separately checks skill references, step IDs, teaching purposes, progressive hint order, generator and response compatibility, direct-evidence gates, quantity profiles, transfer integrity, consolidation, delayed review, and misconception IDs.

## Foundation concept map

The seed map contains 25 concepts. Nineteen have released journeys; the remaining concepts preserve near-term mathematical structure without claiming lesson content.

```text
Counting roots -> cardinality [journey]
cardinality -> quantity conservation [journey]
cardinality -> compose and decompose [journey]
compose and decompose -> equivalent decompositions [journey]

recognise numerals [journey] + cardinality
  -> connect numerals and quantities [journey]
  -> understand zero [journey]

compare quantities [journey] + connect numerals and quantities
  -> order numbers [journey]
order numbers + understand zero
  -> number-line intuition [journey]

compose and decompose + connect numerals and quantities
  -> number bonds [journey]
equivalent decompositions + connect numerals and quantities
  -> understand equality [journey]
compose and decompose + understand equality
  -> missing parts [journey]

compose and decompose -> addition as combining [journey]
addition as combining + order numbers
  -> addition as increasing [journey]
number bonds + order numbers -> compose groups of ten [journey]
```

The three counting foundations are parallel roots; none is fabricated as a prerequisite of another. Cardinality requires evidence from all three. Written numeral recognition remains a separate root and combines with cardinality before Zero or numeral-to-quantity mapping. Quantity comparison is also an independent root. Number ordering requires both comparison and meaningful numeral-to-quantity connection. Number-line intuition then requires both number order and an understood zero reference. Equality and complete composition/decomposition precede Missing Parts. Number Bonds records complete whole-and-parts relationships and does not depend on, or assess, Missing Parts. Addition as Increasing follows both the combining meaning and number order; Groups of Ten follows Number Bonds and number order. Concepts without full teaching content remain `coming-soon`.

## Lesson authoring boundary

- `learning/curriculum/` owns concepts, prerequisites, and graph validation.
- `learning/lessons/specifications.ts` owns concise, machine-validatable teaching intent.
- `learning/lessons/` owns teaching sequences and multidimensional assessment profiles.
- `learning/exercises/generators/` turns a lesson step plus seed into a concrete exercise.
- `learning/exercises/validation.ts` evaluates typed learner responses without UI knowledge.
- `learning/misconceptions/` owns diagnoses and targeted remediation.
- `learning/catalog/` owns the modular public atlas, academic aliases, hierarchy, cross-branch prerequisites, implementation status, search, and catalog validation.

React may interpret interaction kinds and display representations. It must not contain skill-specific answers, number-generation rules, misconception diagnosis, or mastery weights.

`learning/worlds/` is a presentation mapping over the teachable skill graph. World coordinates and landmarks do not create prerequisites. Paths, lock state, and yellow/red branching meaning are derived from active graph edges and validated against released lessons. See [WORLD-DESIGN.md](./WORLD-DESIGN.md).

Every available active skill has exactly one primary catalog skill node, and every released lesson maps through that node. Available skill nodes require real implementations and authored descriptions. Coming-soon skills require authored intent but no implementation IDs. Planned browsing topics may remain title-only rather than receiving synthetic filler. See [LESSON-AUTHORING.md](./LESSON-AUTHORING.md).

## Adding content

When adding a concept, define the mathematical idea and prerequisite evidence first. Then identify useful representations and likely misconceptions. Only then author a lesson sequence and registered deterministic generator where assessment is needed.

New content should earn its place by teaching a relationship or exposing a misconception. Do not expand the map with arbitrary ranges such as “add within 10” and “add within 20” when the mathematical idea is unchanged. A released concept needs a focused teaching journey, independent and transfer consolidation steps, and a separately authored delayed-review step. Every assessment must use a response behaviour and evidence quality that honestly measure its concept.

## Catalog graph and branching

The catalog has a browsing hierarchy (`domain → track → module → topic or skill`) and a separate prerequisite graph. Primary parentage makes browsing understandable; prerequisite and related edges may cross any branch. Unlocks are computed as reverse prerequisite edges.

After shared foundations and proof language, the roadmap branches into algebra, analysis, geometry, discrete mathematics, probability, computation, optimization, physics, economics, biology, and other mathematical sciences. Multi-branch areas state their actual inputs: machine learning links linear algebra, probability, statistics, calculus, optimization, and numerical computing; differential geometry links linear algebra, multivariable calculus, real analysis, and topology; algebraic geometry links abstract algebra, commutative algebra, topology, and category theory.

Conceptual depth uses `foundations`, `elementary`, `intermediate`, `pre-university`, `undergraduate`, `advanced-undergraduate`, `graduate`, `advanced-graduate`, `research-preparation`, and `research-frontier`. These are not ages or school grades.

See [CURRICULUM-COVERAGE.md](./CURRICULUM-COVERAGE.md) for the external audit and maintenance process.

## Determinism

A generator returns the same `GeneratedExercise` for the same lesson step, seed, and generator version. When generation changes meaningfully, introduce a new generator ID rather than silently changing persisted sessions.
