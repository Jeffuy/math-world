# Mathworld

Mathworld is a local-first, guest-first mathematics learning foundation. It includes a polished landing page, three interactive concept journeys, deterministic exercises, a 23-concept prerequisite graph, device-local progress, progressive remediation, and separate effort and mastery systems.

No cloud account, API key, authentication service, database, hosting provider, or deployment setup is required.

## Requirements

- Node.js 22.13 or newer
- npm 10 or newer

## Installation

```bash
git clone <repository>
cd math-world
npm install
```

## Local development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000/).

## Production build locally

```bash
npm run build
npm run start
```

The production build is then available at [http://localhost:3000](http://localhost:3000/).

## Quality checks

```bash
npm run typecheck
npm run lint
npm run test
```

Use `npm run check` to run the complete typecheck, lint, test, and build-backed route verification sequence.

Start with `AGENTS.md`; deeper product and engineering decisions live in `docs/`.
