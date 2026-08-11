# Quality

## Required checks

Run these before completing a change:

```text
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run test` runs domain and foundation tests, creates a normal Next.js production build, then starts that build on localhost and verifies `/` and `/learn`. Fix failures rather than merely reporting them. Keep `package-lock.json` aligned with `package.json`.

## Test layers

- **Domain tests** cover curriculum validity, deterministic generation, mastery evidence, exercise cursor persistence, duplicate-completion protection, bounded XP, retry behaviour, adaptive selection, and storage validation/migration.
- **Foundation tests** assert standard Next.js 16 scripts and dependencies and the absence of Sites, Vinext, Vite, Wrangler, Cloudflare Worker, and OpenAI hosting configuration.
- **Local route tests** start the built application with `next start` on `127.0.0.1`, request both public routes, and assert meaningful English HTML with no authentication gate.
- **Manual browser checks** should cover the critical lesson flow when UI behaviour changes: load guest progress, use a hint, answer incorrectly, answer correctly, continue, refresh, and verify that the new exercise position survives.

## Performance guardrails

Keep the landing page server-rendered. Do not import the lesson player, Motion, all curriculum content, or persistence code into the first route. Avoid remote font requests and unneeded images. Prefer data and CSS over one-off client code.

## Local runtime checks

`npm run dev` must start the development app at `http://localhost:3000` without external services. After `npm run build`, `npm run start` must serve the production build locally. Deployment is not part of routine validation and must never happen automatically.

## Definition of done

A change is complete when domain boundaries remain intact, accessibility and reduced motion are preserved, documentation reflects durable new decisions, the local app runs, and all required checks pass.
