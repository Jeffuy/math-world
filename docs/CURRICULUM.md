# Curriculum

## Graph model

Every skill declares prerequisite edges by skill ID and required mastery. The graph validator rejects duplicate IDs, missing references, self-references, and cycles. Keep validation independent from page rendering and run it in tests whenever seed content changes.

The initial graph is intentionally small:

```text
Recognise quantities
  → Count objects
    → Compare quantities
      → Add within 10
        → Subtract within 10
```

The first three skills are marked available; arithmetic skills are represented but marked coming soon. A release flag does not bypass prerequisites.

## Content boundaries

- `learning/curriculum/` owns graph structure and validation.
- `learning/lessons/` maps a teachable sequence to skills and exercise templates.
- `learning/exercises/generators/` turns a template and seed into a concrete exercise.
- `learning/exercises/validation.ts` evaluates answers without UI knowledge.

React components may display these definitions, but must not contain skill-specific correctness rules or random generation.

## Adding a skill

Add the typed skill definition, connect explicit prerequisites, add learning objectives and mastery configuration, then add lesson/templates and a registered deterministic generator. Extend graph, generator, validator, and session-selection tests. Release only enough content to exercise the intended learning path; do not pre-build the future curriculum.

## Determinism

A generator must return the same `GeneratedExercise` for the same seed and version. When a generation algorithm changes meaningfully, introduce a new generator ID rather than silently changing reproducibility for persisted sessions.
