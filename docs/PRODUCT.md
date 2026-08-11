# Product

## Purpose

Mathworld is a fast, interactive mathematics learning product intended to grow from absolute beginner topics to advanced university mathematics. The current repository is only the foundation: it proves the learning model, technical boundaries, and guest experience with a deliberately tiny curriculum.

The promise is: **make every idea click**. Playfulness should lower anxiety and invite experimentation, but it must never obscure whether a learner understands the mathematics.

## Durable principles

1. Learning is mastery-based, not completion-based.
2. Skills form a prerequisite graph, not a flat course list.
3. XP measures effort; mastery measures demonstrated understanding.
4. A single correct answer can never master a skill.
5. Hints weaken mastery evidence without reducing effort credit.
6. Mastered material returns through spaced review.
7. Validation can identify misconceptions so remediation can become specific later.
8. Mathematical ideas should be visual and interactive where that helps understanding.
9. The experience is mobile-first and reduced-motion aware.
10. Visitors can experience mathematics before creating an account.
11. The MVP is local-first, guest-first, and has no authentication.
12. The MVP has no runtime LLM or remote learner service.
13. Curriculum and exercises are data-driven and extensible.
14. Exercise generation is deterministic for a given seed.
15. Mathematical validation is separate from presentation.
16. Motion communicates state or mathematical meaning.

## MVP scope

The MVP includes a public landing route, one working quantity-recognition lesson at `/learn`, a five-skill seed graph, local guest progress, a placeholder mascot, and separate mastery and XP readouts.

The MVP does not include user accounts, cross-device sync, payments, a teacher dashboard, content authoring UI, a large curriculum, runtime AI, symbolic engines, rich equation input, three-dimensional visuals, production analytics, or deployment infrastructure. Those require separate product decisions.

## Success signals

Near-term success is architectural and qualitative: a learner can begin immediately, understand what to do, receive accurate feedback, and see that effort differs from understanding. Do not optimise the product around streaks, notifications, time-on-site, or lesson completion at the expense of durable learning.
