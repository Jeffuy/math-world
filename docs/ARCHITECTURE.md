# Architecture

## Runtime

Mathworld is a conventional Next.js 16 App Router application using React, strict TypeScript, Tailwind CSS, Motion, and KaTeX. It runs locally with the standard `next dev`, `next build`, and `next start` commands. No compatibility layer, Worker runtime, hosting adapter, cloud account, API key, or external service is required.

The landing route is server-rendered and ships no product client state. Only the lesson player is a client boundary. KaTeX rendering on the landing route stays server-side; Motion is limited to exercise state and feedback transitions.

## Boundaries

```text
learning/domain        shared TypeScript contracts
learning/curriculum    prerequisite data and graph validation
learning/lessons       lesson and exercise-template definitions
learning/exercises     deterministic generation and answer validation
learning/mastery       evidence updates and mastery state
learning/sessions      skill selection and exercise-instance lifecycle
learning/storage       guest parsing, migration, and persistence adapter
learning/progress      bounded effort XP and rewards
learning/math          presentation-agnostic math utilities

components/learning   interactive lesson presentation
components/progress   progress presentation
components/math       notation presentation
components/mascot     replaceable guide placeholder
app/                   App Router routes, metadata, and composition
```

Dependencies point from presentation into learning modules, never the reverse. Domain code does not import React, browser APIs, or framework modules. Storage accepts a narrow `Storage` interface so parsing and migration remain testable without a browser.

## Guest exercise flow

1. `/learn` server-renders a usable initial shell.
2. The client boundary loads and validates schema-versioned progress from local storage.
3. A persisted lesson cursor selects the deterministic exercise seed.
4. The validation module evaluates the answer.
5. The session domain rejects stale or completed exercise replays.
6. The progress domain awards only the XP remaining in that exercise’s 10 XP budget.
7. The mastery module updates evidence independently from XP.
8. Completion state and the next cursor are persisted before a later refresh.
9. The UI renders the result but never decides correctness, XP, mastery, or replay eligibility.

## Extension seams

Generator IDs and exercise kinds provide a small dispatch seam for future skills. The current MVP calls one generator directly; introduce a registry when a second generator is implemented, not before. Remote persistence and deployment configuration remain out of scope until explicitly requested.

## Intentional limitations

There is no backend state, authentication, analytics transport, exercise-authoring UI, runtime AI, database, or deployment setup. Guest progress is device-local. The current mastery heuristic and review interval need validation through learning research before broad curriculum rollout.
