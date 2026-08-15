# Quality

## Required checks

Run before completing a change:

```text
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run test` runs domain and foundation tests, creates a normal Next.js production build, starts it locally, and verifies `/`, `/world`, `/learn`, and `/curriculum`. Fix failures rather than merely reporting them. Keep `package-lock.json` aligned with `package.json`.

## Test layers

- **Curriculum tests** cover graph validity, branching, concept metadata, and prerequisite thresholds.
- **Lesson tests** validate teaching purposes, explanation/worked-example data, hint ladders, generator-response compatibility, direct-evidence gates, consolidation, and separate varied review steps.
- **Exercise tests** cover all seven response modes, deterministic generation, answer masking, prompt leakage, choice-position variation, interaction gates, numeric normalisation, interaction-history validation, sequence construction, part-whole, missing-part, number-bond, increasing, and ten-unit relationships, mathematical number-line positions and endpoints, presentation fidelity, transfer eligibility, and misconception diagnosis.
- **Mastery tests** distinguish guided, independent, transfer, recovery, delayed-review, and hint-strength evidence. Immediate work may establish proficiency but never retained mastery.
- **Session tests** cover prerequisite blocking, bounded XP, retry behaviour, fresh delayed review, persisted step and seed cursors, completed-step tracking, and duplicate-completion protection.
- **Storage tests** cover schema-version-five round trips, conservative legacy migration, placement-outcome normalisation, and malformed fallback.
- **Foundation tests** assert standard Next.js scripts and the absence of Sites, Vinext, Vite, Wrangler, Cloudflare Worker, and OpenAI hosting configuration.
- **Route tests** start the built application with `next start`, request all four public routes, and assert meaningful English HTML with no authentication gate.
- **World tests** validate all released lesson and environment mappings, graph-derived edges and topology, fresh/locked/placed/replay states, stage bounds and spacing, one bounded geographic route per edge, supplied asset use, non-permanent map labels, contextual entry and return URLs, separate cosmetic position, bounded and identity-stable creature quantities, list navigation, keyboard affordances, and reduced motion.
- **Environment-safety tests** verify lesson creature/Pip/supporting-character asset mappings, exact mathematical actor counts and touch history, zero groups, and ambient exclusion; assessment scenery still suppresses ambient mathematical noise, target-bearing signage, hidden values, and advance Pip cues.
- **Language tests** require language metadata and scan beginner-facing components for internal product or pedagogy-system terminology.
- **Catalog tests** validate 1,880 nodes, references, acyclic prerequisites, kind/status separation, authored skill descriptions, implementation truth, academic aliases, 19 available mappings, and named coverage across major mathematical fields.
- **Assessment-integrity tests** verify that target numbers are not printed in production prompts, hidden values render as unknown, accessible labels do not contain hidden values, dynamic answer positions vary by seed, and no initialized control counts as a learner response.
- **Placement tests** distinguish failed from not-testable skills, exercise parallel branches, preserve zero-XP provisional proficiency, persist the frontier, and verify persistent subitising neither counts as direct placement evidence nor blocks independent roots.

## Manual browser checks

When learning UI changes, verify the following in a local browser:

1. use a non-assessed discovery and continue;
2. reveal at least two progressive hints;
3. answer incorrectly and confirm targeted remediation;
4. retry correctly and confirm effort and evidence remain distinct;
5. refresh before continuing and verify the completed exercise remains complete;
6. continue, refresh, and verify the next lesson step and deterministic seed survive;
7. finish a teaching journey and confirm the next activity is focused consolidation rather than the first teaching step;
8. test choice, numeric input, touch sequence, ordered sequence, part-whole build, and number-line placement;
9. confirm the guided recommendation is primary, then explore among all 19 journeys from the secondary library;
10. complete numeric submission, sequence movement, part movement, and number-line adjustment with keyboard only;
11. inspect a narrow mobile viewport for clipping and target size;
12. enable reduced motion and confirm every state change remains understandable.
13. repeat one target during touch counting and confirm the submitted history reports a repeat;
14. run brief subitising in timed-hide and persistent-view modes;
15. fail one placement root, use persistent subitising, and confirm independent roots continue while blocked dependants are not reported as failed;
16. search `/curriculum` for `cardinality`, `ODE`, `real analysis`, `VC dimension`, `Galois`, and `Navier Stokes`;
17. inspect curriculum branch/module browsing, skill prerequisites, and unlocks at desktop and narrow mobile widths;
18. verify pointer and touch number-line placement, including both endpoints;
19. inspect a placed skill after its delayed review becomes due and confirm placement never created retained mastery.
20. play all 19 journeys, including Missing Parts, Addition as Increasing, and Groups of Ten, and verify hidden-part masking, start/change/total fidelity, identity-preserving ten regrouping, name-to-symbol numeral prompts, gated conservation, complete Number Bonds, and an initially unselected number line;
21. inspect dynamic accessible names for assessed quantities and hidden whole/part values;
22. check the changed interactions at 390px and with reduced motion.
23. enter `/world` fresh and confirm independent roots are ready, converging stages are locked, and only the recommended stone pulses;
24. inspect yellow single-route, red branching, and terminal stones; confirm the three newly released stones no longer use a future treatment and progress markers do not replace topology colour;
25. move Pip by click and connected-stage arrow keys, pan and recenter the map, open and dismiss a panel, then repeat at 390px;
26. complete or revisit a lesson from the map, return to its stage celebration, and confirm replay cannot add duplicate XP or mastery evidence;
27. switch to list view and reach every stage without using map coordinates;
28. verify fresh, partial, placed-proficient, review-due, and mastered stage treatments, including locked URL rejection;
29. enable reduced motion and confirm Pip moves immediately while paths, water, fog, trees, and creatures stop animating.
30. enter each released stage from `/world`, verify its region and landmark remain visible in `/learn`, and return to that same stage;
31. confirm concrete counting, comparison, zero, conservation, part-whole, equality, combining, increasing, and ten-regrouping screens use only their mathematical Mibbles, while subitising, numeral, number-bond, equation, and number-line screens retain the authored abstraction;
32. inspect every assessed scene for decorative target numerals, hidden values, answer-bearing ARIA labels, ambient creatures, or directional Pip cues;
33. test fresh entry, replay entry, due-review entry, successful review return, real branching unlock, direct `/learn`, 390px layout, and reduced motion.

The central integrity review question is: can the learner answer correctly without demonstrating the intended capability because the prompt, position, initial state, visual, payload, or accessible name gives something away? Fix any clear yes before release.

## Performance guardrails

Keep the landing page server-rendered apart from small isolated discovery interactions. Do not import the world map, lesson player, Motion, catalog, curriculum browser, or persistence code into the first route. `/world` and `/learn` may load the active 25-skill graph and released lesson data, not the complete future catalog. `/curriculum` may import the static catalog but must use bounded results and progressive branch/module disclosure. Prefer data and CSS over one-off client pages.

## Local runtime checks

`npm run dev` must start at `http://localhost:3000` without external services. After `npm run build`, `npm run start` must serve the production build locally. Deployment is not part of routine validation and must never happen automatically.

## Definition of done

A change is complete when teaching rules remain in data/domain modules, mathematical validation stays outside React, the learning path works with touch and keyboard, mobile and reduced-motion behaviour remain clear, documentation reflects durable decisions, and all required local checks pass.
