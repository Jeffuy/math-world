# Architecture

## Runtime

Mathworld is a conventional Next.js 16 App Router application using React, strict TypeScript, Tailwind CSS, Motion, and KaTeX. It runs locally with `next dev`, `next build`, and `next start`. No compatibility layer, Worker runtime, hosting adapter, cloud account, API key, or external service is required.

The landing route remains server-rendered and ships no learning state. `/learn` owns the client boundary required for interactions and device-local persistence. Motion is limited to step transitions; the mathematical interactions remain understandable without it.

## Boundaries

```text
learning/domain          shared contracts
learning/curriculum      concept graph and prerequisite validation
learning/lessons         data-defined teaching sequences and lesson validation
learning/exercises       deterministic generator registry and answer validation
learning/misconceptions  diagnosis and targeted remediation catalogue
learning/mastery         evidence weights, gates, and review state
learning/sessions        step cursor and exercise-instance lifecycle
learning/storage         guest parsing, migration, and persistence adapter
learning/progress        bounded effort XP and rewards
learning/math            deterministic math utilities

components/learning      generic lesson engine and reusable interactions
components/progress      progress presentation
components/math          notation presentation
components/mascot        replaceable pedagogical guide
app/                     App Router routes, metadata, and composition
```

Dependencies point from presentation into learning modules, never the reverse. Domain code imports neither React nor browser or framework APIs.

## Data flow

1. `/learn` renders the lesson library and first data-defined step.
2. The client loads and validates schema-versioned guest progress.
3. The stored lesson cursor selects a step; an assessed step uses the stored deterministic seed.
4. The generic interaction renderer presents the step’s representation and interaction kind.
5. Presentation-agnostic validation returns correctness, feedback, and an optional misconception ID.
6. The session domain rejects stale or completed exercise replays.
7. XP is bounded per exercise; mastery records evidence type, representation, and strongest hint separately.
8. The completed step and next seed are persisted before the next step is shown.
9. The UI looks up targeted remediation and renders the result without deciding correctness or evidence weight.

## Registries and validation

The generator registry currently supports cardinality collections, missing part-whole quantities, addition by combining, and static conceptual choices. Lesson validation ensures an authored assessment can be dispatched before it reaches the UI.

Interaction kinds are a deliberately small renderer vocabulary: notice, touch-count, rearrange, part-whole builder, combine groups, answer selection, teach the mascot, and reflection. New lesson data should reuse these before a new interaction primitive is added.

## Persistence

Guest progress schema version 3 adds lesson step cursors and typed evidence metadata. Runtime validators distrust parsed storage and migrate valid version-one and version-two records. Storage accepts a narrow `Storage` interface so migration and fallback remain testable without a browser.

## Intentional limitations

There is no backend state, authentication, analytics transport, exercise-authoring UI, runtime AI, database, symbolic engine, or deployment setup. The mastery heuristic and review interval require research validation before broad curriculum rollout.
