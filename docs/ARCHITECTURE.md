# Architecture

## Runtime

Mathworld is a conventional Next.js 16 App Router application using React, strict TypeScript, Tailwind CSS, Motion, and KaTeX. It runs locally with `next dev`, `next build`, and `next start`. No compatibility layer, Worker runtime, hosting adapter, cloud account, API key, or external service is required.

The landing route remains server-rendered except for one isolated, state-only quantity discovery; it imports neither the lesson engine nor learner persistence. `/world` owns a client boundary for the graph-aware map, device-local progress display, camera, and Pip movement. `/learn` owns the separate client boundary required for guided learning and device-local persistence. Motion is used for step transitions and brief map travel; neither mathematics nor map state depends on it.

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
learning/worlds          world definitions, graph-derived map state, and cosmetic position
learning/environments    lesson-scene mappings, entry context, actor identity, and presentation safety

components/learning      generic lesson engine and reusable interactions
components/progress      progress presentation
components/math          notation presentation
components/mascot        replaceable pedagogical guide
components/world         graph-aware camera map, supplied World One raster art, creatures, and supporting cast
app/                     App Router routes, metadata, and composition
```

Dependencies point from presentation into learning modules, never the reverse. Domain code imports neither React nor browser or framework APIs.

## Data flow

1. `/world` loads validated guest progress, derives its edges and stage states from the active graph, and recommends the same next skill as guided learning.
2. Selecting an open stage moves Pip, saves only the cosmetic position, and links to `/learn` with requested lesson, world, and stage context. `/learn` validates that the lesson is open or previously started before honouring the request.
3. `/learn` otherwise selects one next activity: due review, blocking foundation, active journey, or ready new concept. The lesson library is secondary exploration.
4. The client loads and validates schema-versioned guest progress.
5. The stored lesson cursor selects a teaching step, consolidation step, or review step; an assessed step uses the stored deterministic seed.
6. The generic interaction renderer presents the step's purpose, representation, support profile, teaching display, and response control.
7. React collects a typed learner response. Presentation-agnostic validation returns correctness, structured normalisation, targeted feedback, and an optional misconception ID.
8. The session domain rejects stale or completed exercise replays.
9. XP is bounded per exercise; mastery accepts evidence only when prerequisites and transfer-profile rules are satisfied.
10. The completed step and next seed are persisted before the next step is shown.
11. Direct immediate evidence may establish proficiency and schedule review; teaching completion or supporting recognition alone cannot.
12. Missing evidence selects a focused consolidation step without resetting the teaching journey. Only a due delayed review can establish retained mastery.
13. The UI looks up targeted remediation and renders the result without deciding correctness or evidence weight.
14. A presentation-only lesson environment is resolved from the active skill. It may select scene layers and stable Mibble actors, but assessment-aware safety suppresses ambiguous ambient content and answer-bearing signage.
15. Completion returns through an explicit world/stage URL. The world derives the resulting stage and path state from current progress; it never trusts the return query as evidence of an unlock.

The `/curriculum` route is a separate client boundary that imports the complete static catalog only on that route. It searches locally and initially renders bounded result pages. The landing route and `/learn` import neither catalog data nor the curriculum browser, so the roadmap does not inflate the lesson runtime or first page.

## Registries and validation

The generator registry supports subitised collections, one-to-one collections, counting-word and numeral sequences, cardinality and conservation collections, quantity comparison, number-word-to-numeral recognition, part-whole construction, missing parts, complete number-bond recognition, zero, equality, addition by combining, addition by increasing, regrouping ten ones, and discrete number-line placement. A generated task contains a discriminated response definition rather than one universal expected string. Typed presentation metadata separates given values from `hiddenFields`; the renderer never infers masking from a generator ID.

Interaction kinds are a deliberately small renderer vocabulary: explanation, worked example, notice, compact numeral gallery, remove-to-zero, touch-count, rearrange, part-whole builder, number-line explore, combine groups, increase a group, regroup ten, question, teach the mascot, and reflection. Response controls remain `choice`, `numeric-input`, `touch-sequence`, `ordered-sequence`, `part-whole-build`, `ten-unit-build`, and `number-line-placement`; Zero and Equality require no dedicated response mode.

`brief-visual` is a reusable interaction for subitising. Its exposure is authored data; response time is absent from the response, attempt, mastery, and reward models. `touch-sequence` stores ordered `touchHistory`; marked IDs and target indexes are presentation derivations only.

## Persistence

Guest progress schema version 5 adds discriminated learner responses and evidence quality to explicit proficiency, retained-mastery, lesson-cursor, and evidence metadata. Runtime validators distrust parsed storage and migrate valid version-one through version-four records conservatively. Temporary input and manipulation state is not persisted; completed attempts and the deterministic exercise cursor are sufficient for safe resumption. Storage accepts a narrow `Storage` interface so migration and fallback remain testable without a browser.

Schema version 5 also normalizes optional placement state and a proficiency source (`learning` or `placement`) without invalidating earlier version-five guest data. Placement records passed, failed, and not-testable outcomes independently. It scans released lessons in topological order, presents only skills whose prerequisites passed or already exist in saved progress, and continues across other branches after a failure. Placement attempts use direct typed responses, award no XP, and schedule review through mastery domain rules rather than UI shortcuts.

Pip's last stage uses the separate `mathworld.world.counting-wilds.position` key. It is validated against the world definition and never enters schema-versioned learner progress, mastery, placement, or lesson selection.

World entry context is transient URL state, not learner progress. Direct `/learn` access therefore needs no migration and resolves the same default environment by skill. Mathematical actor IDs are deterministic presentation identities; submitted touch histories and part values keep the existing response schemas.

`number-line-placement` stores a mathematical value plus minimum, maximum, target, and step. Its presentation state begins as `null`; pointer, keyboard, Home/End, or move-button interaction establishes the first mathematical value before Check becomes available. Discrete-position validation, clamping, correctness, and misconception diagnosis stay in `learning/exercises/` and never depend on pixels or the DOM.

## Intentional limitations

There is no backend state, authentication, analytics transport, exercise-authoring UI, runtime AI, database, symbolic engine, or deployment setup. The mastery heuristic and review interval require research validation before broad curriculum rollout.
