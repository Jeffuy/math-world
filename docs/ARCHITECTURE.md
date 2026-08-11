# Architecture

## Runtime

The app uses an App Router-compatible React and TypeScript surface with Vinext, Vite, and the bundled Sites/Cloudflare Worker runtime. This preserves familiar `app/`, `next/link`, metadata, server component, and client component conventions while producing Cloudflare-compatible ESM output. TypeScript is strict, including unchecked-index and exact-optional checks.

The landing route is server-rendered and ships no product client state. Only the lesson player is a client boundary. KaTeX rendering on the landing route stays server-side; Motion is limited to exercise state and feedback transitions.

Internal route links currently use normal document navigation because the Vinext beta RSC-prefetch transition is unreliable in the pinned runtime. Revisit this workaround when the runtime is upgraded; do not replace it without a browser interaction check.

## Boundaries

```text
learning/domain        shared TypeScript contracts
learning/curriculum    prerequisite data and graph validation
learning/lessons       lesson and exercise-template definitions
learning/exercises     deterministic generation and answer validation
learning/mastery       evidence updates and mastery state
learning/sessions      adaptive next-skill selection
learning/storage       guest persistence adapter
learning/progress      effort XP and rewards
learning/math          presentation-agnostic math utilities

components/learning   interactive lesson presentation
components/progress   progress presentation
components/math       notation presentation
components/mascot     replaceable guide placeholder
app/                   routes, metadata, and composition
```

Dependencies point from presentation into learning modules, never the reverse. Domain code must not import React, browser APIs, or framework modules. Storage accepts a narrow `Storage` interface so it is testable without a browser.

## Guest progress flow

1. `/learn` server-renders a usable initial shell.
2. The client boundary loads schema-versioned progress from local storage.
3. A deterministic generator creates an exercise from the session seed.
4. The validation module evaluates the answer.
5. The mastery module updates evidence; the progress module assigns XP.
6. The storage adapter persists the combined learner state.
7. The UI renders the result but never decides correctness or mastery itself.

## Extension seams

Generator IDs and exercise kinds provide a small dispatch seam for future skills. The current MVP calls one generator directly; introduce a registry when a second generator is implemented, not before. Likewise, remote persistence should implement an adapter only after authentication and privacy requirements exist.

## Intentional limitations

There is no backend state, authentication, analytics transport, exercise-authoring UI, runtime AI, or database. Guest progress is device-local. The current mastery heuristic and review interval need validation through learning research before broad curriculum rollout.
