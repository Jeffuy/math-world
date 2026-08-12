# Quality

## Required checks

Run before completing a change:

```text
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run test` runs domain and foundation tests, creates a normal Next.js production build, starts it locally, and verifies `/` and `/learn`. Fix failures rather than merely reporting them. Keep `package-lock.json` aligned with `package.json`.

## Test layers

- **Curriculum tests** cover graph validity, branching, concept metadata, and prerequisite thresholds.
- **Lesson tests** validate teaching purposes, explanation/worked-example data, hint ladders, generator-response compatibility, direct-evidence gates, consolidation, and separate varied review steps.
- **Exercise tests** cover all five response modes, deterministic generation, numeric normalisation, interaction-history validation, sequence construction, part-whole relationships, presentation fidelity, transfer eligibility, and misconception diagnosis.
- **Mastery tests** distinguish guided, independent, transfer, recovery, delayed-review, and hint-strength evidence. Immediate work may establish proficiency but never retained mastery.
- **Session tests** cover prerequisite blocking, bounded XP, retry behaviour, fresh delayed review, persisted step and seed cursors, completed-step tracking, and duplicate-completion protection.
- **Storage tests** cover schema-version-four round trips, conservative legacy migration, and malformed fallback.
- **Foundation tests** assert standard Next.js scripts and the absence of Sites, Vinext, Vite, Wrangler, Cloudflare Worker, and OpenAI hosting configuration.
- **Route tests** start the built application with `next start`, request both public routes, and assert meaningful English HTML with no authentication gate.

## Manual browser checks

When learning UI changes, verify the following in a local browser:

1. use a non-assessed discovery and continue;
2. reveal at least two progressive hints;
3. answer incorrectly and confirm targeted remediation;
4. retry correctly and confirm effort and evidence remain distinct;
5. refresh before continuing and verify the completed exercise remains complete;
6. continue, refresh, and verify the next lesson step and deterministic seed survive;
7. finish a teaching journey and confirm the next activity is focused consolidation rather than the first teaching step;
8. test choice, numeric input, touch sequence, ordered sequence, and part-whole build;
9. confirm the guided recommendation is primary, then explore among all six journeys from the secondary library;
10. complete numeric submission, sequence movement, and part movement with keyboard only;
11. inspect a narrow mobile viewport for clipping and target size;
12. enable reduced motion and confirm every state change remains understandable.

## Performance guardrails

Keep the landing page server-rendered apart from small isolated discovery interactions. Do not import the lesson player, Motion, curriculum library, or persistence code into the first route. `/learn` may load only released lesson data, not future course content. Prefer data and CSS over one-off client pages.

## Local runtime checks

`npm run dev` must start at `http://localhost:3000` without external services. After `npm run build`, `npm run start` must serve the production build locally. Deployment is not part of routine validation and must never happen automatically.

## Definition of done

A change is complete when teaching rules remain in data/domain modules, mathematical validation stays outside React, the learning path works with touch and keyboard, mobile and reduced-motion behaviour remain clear, documentation reflects durable decisions, and all required local checks pass.
