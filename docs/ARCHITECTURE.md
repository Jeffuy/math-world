# Architecture

## Runtime

Mathworld is a conventional Next.js 16 App Router application using React, strict TypeScript, Tailwind CSS, Motion, and KaTeX. It runs locally with `next dev`, `next build`, and `next start`. No compatibility layer, Worker runtime, hosting adapter, cloud account, API key, or external service is required.

The landing route remains server-rendered except for one isolated, state-only quantity discovery; it imports neither the lesson engine nor learner persistence. `/learn` owns the client boundary required for guided learning and device-local persistence. Motion is limited to step transitions; the mathematical interactions remain understandable without it.

## Boundaries

```text
learning/domain          shared contracts and typed learner-response unions
learning/curriculum      concept graph and prerequisite validation
learning/catalog         modular future atlas, search, status, and graph validation
learning/language        learner-copy complexity safeguards
learning/placement       graph-aware diagnostic challenges and provisional state
learning/lessons         teaching specifications, data-defined journeys, and validation
learning/exercises       deterministic generator registry and response validation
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

1. `/learn` selects one next activity: due review, blocking foundation, active journey, or ready new concept. The lesson library is secondary exploration.
2. The client loads and validates schema-versioned guest progress.
3. The stored lesson cursor selects a teaching step, consolidation step, or review step; an assessed step uses the stored deterministic seed.
4. The generic interaction renderer presents the step's purpose, representation, support profile, teaching display, and response control.
5. React collects a typed learner response. Presentation-agnostic validation returns correctness, structured normalisation, targeted feedback, and an optional misconception ID.
6. The session domain rejects stale or completed exercise replays.
7. XP is bounded per exercise; mastery accepts evidence only when prerequisites and transfer-profile rules are satisfied.
8. The completed step and next seed are persisted before the next step is shown.
9. Direct immediate evidence may establish proficiency and schedule review; teaching completion or supporting recognition alone cannot.
10. Missing evidence selects a focused consolidation step without resetting the teaching journey. Only a due delayed review can establish retained mastery.
11. The UI looks up targeted remediation and renders the result without deciding correctness or evidence weight.

The `/curriculum` route is a separate client boundary that imports the complete static catalog only on that route. It searches locally and initially renders bounded result pages. The landing route and `/learn` import neither catalog data nor the curriculum browser, so the roadmap does not inflate the lesson runtime or first page.

## Registries and validation

The generator registry supports subitised collections, one-to-one collections, counting-word and numeral sequences, cardinality and conservation collections, quantity comparison, numeral recognition, part-whole construction, number bonds, addition by combining, and discrete number-line placement. A generated task contains a discriminated response definition rather than one universal expected string. Lesson validation ensures an authored assessment can be dispatched before it reaches the UI and rejects incompatible controls, supporting evidence used as a mastery gate, and dishonest transfer or retained-review profiles.

Interaction kinds are a deliberately small renderer vocabulary: explanation, worked example, notice, touch-count, rearrange, part-whole builder, number-line explore, combine groups, question, teach the mascot, and reflection. Response controls are separately selected from `choice`, `numeric-input`, `touch-sequence`, `ordered-sequence`, `part-whole-build`, and `number-line-placement`. New lesson data should reuse these before a new primitive is added.

`brief-visual` is a reusable interaction for subitising. Its exposure is authored data; response time is absent from the response, attempt, mastery, and reward models. `touch-sequence` stores ordered `touchHistory`; marked IDs and target indexes are presentation derivations only.

## Persistence

Guest progress schema version 5 adds discriminated learner responses and evidence quality to explicit proficiency, retained-mastery, lesson-cursor, and evidence metadata. Runtime validators distrust parsed storage and migrate valid version-one through version-four records conservatively. Temporary input and manipulation state is not persisted; completed attempts and the deterministic exercise cursor are sufficient for safe resumption. Storage accepts a narrow `Storage` interface so migration and fallback remain testable without a browser.

Schema version 5 also normalizes optional placement state and a proficiency source (`learning` or `placement`) without invalidating earlier version-five guest data. Placement records passed, failed, and not-testable outcomes independently. It scans released lessons in topological order, presents only skills whose prerequisites passed or already exist in saved progress, and continues across other branches after a failure. Placement attempts use direct typed responses, award no XP, and schedule review through mastery domain rules rather than UI shortcuts.

`number-line-placement` stores a mathematical value plus minimum, maximum, target, and step. The reusable React component converts its native range control and alternative move buttons into that value. Discrete-position validation, clamping, correctness, and misconception diagnosis stay in `learning/exercises/` and never depend on pixels or the DOM.

## Intentional limitations

There is no backend state, authentication, analytics transport, exercise-authoring UI, runtime AI, database, symbolic engine, or deployment setup. The mastery heuristic and review interval require research validation before broad curriculum rollout.
