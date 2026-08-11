# Quality

## Required checks

Run these before completing a change:

```text
npm run typecheck
npm run lint
npm run test
```

`npm run test` runs fast domain tests, produces a deployment build, and tests the rendered HTML for both public routes. `npm run build` remains a useful focused deployment check.

Fix failures; do not merely report them. Keep the lockfile aligned with `package.json`.

## Test layers

- **Domain tests** cover curriculum validity, deterministic generation, validation, XP/mastery separation, hint evidence, review selection, and guest-state persistence.
- **Rendered route tests** execute the built Worker and assert that `/` and `/learn` return meaningful English HTML with no starter preview or authentication gate.
- **Manual browser checks** should cover the critical lesson flow at mobile and desktop sizes when UI behaviour changes: load guest progress, use a hint, answer incorrectly, answer correctly, continue, refresh, and verify persistence.

Add full browser automation when the interaction surface grows enough to justify its installation and runtime. Until then, keep interaction logic in tested domain modules and make the client boundary thin.

## Performance guardrails

Keep the landing page server-rendered. Do not import the lesson player, Motion, all curriculum content, or persistence code into the first route. Avoid remote font requests and unneeded images. Prefer data and CSS over one-off client code.

## Definition of done

A change is complete when domain boundaries remain intact, accessibility and reduced motion are preserved, documentation reflects durable new decisions, the app runs, and all required checks pass.
