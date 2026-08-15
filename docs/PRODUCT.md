# Product

## Purpose

Mathworld is a guest-first, mastery-based mathematics learning product intended to grow from early number sense to advanced mathematics. Its promise is: **make every idea click**.

Playfulness should lower anxiety and invite experimentation. It must never replace teaching, conceal whether a learner understands, or reward completion as if it were mastery.

## Durable principles

1. A lesson is a teaching sequence, not a decorated question screen.
2. Learners should see, touch, discover, practise with support, practise independently, explain or predict, transfer, review, and eventually master an idea.
3. Learning is mastery-based, not completion-based.
4. Skills form a prerequisite graph of mathematical ideas, not a flat list of arbitrary number ranges.
5. Representations are part of the mathematics. Lessons should connect objects, structured dots, part-whole diagrams, number bonds, stories, numerals, equations, and number lines deliberately.
6. A skill describes a concept. Generator difficulty describes quantity range, visual support, reasoning steps, transfer distance, and symbolic load separately.
7. XP measures effort; mastery measures evidence.
8. Guided, independent, transfer, misconception-recovery, and delayed-review responses are different kinds of evidence.
9. Hints are progressive instructional support. Stronger hints reduce independence evidence but never effort credit.
10. Mistakes should trigger a diagnosis and targeted next action when the misconception is known.
11. A mascot may model, misunderstand, ask for explanation, or receive correction; it must serve learning rather than decoration.
12. Mathematical generation is deterministic by seed and validation is presentation-agnostic.
13. The experience is mobile-first, keyboard-operable, and reduced-motion aware.
14. Visitors can experience mathematics before creating an account.
15. The current product is local-first and has no authentication, backend learner service, runtime AI, database, or deployment configuration.
16. Teaching, practice, assessment, consolidation, and delayed review are distinct product moments. A screen may teach without asking a fake question.
17. Evidence should come from the learner behaviour that demonstrates the concept: touching each object once, constructing an order, building parts, or producing a number when those are the intended capabilities.
18. Mathematical complexity and language complexity are separate. Foundation mathematics uses visual or minimal, age-neutral language; formal names follow the experienced idea.
19. The active learning graph contains implemented journeys. The public curriculum atlas is a broader, explicitly status-labelled roadmap and must never make planned content appear playable.
20. Given information and answer information must be explicitly separated in prompts, representations, controls, and accessibility text.

## Current foundation

The current foundation includes:

- a 25-concept prerequisite graph spanning quantity, numerals, part-whole reasoning, early operations, and place-value foundations;
- 19 complete journeys at `/learn`, including Missing Parts, Addition as Increasing, and Groups of Ten alongside zero, equality, and Number Bonds;
- reusable explanation, worked-example, numeral-gallery, object-removal, rearrangement, touch-count, ordered-sequence, part-whole, number-bond, group-combining, group-increasing, ten-regrouping, number-line, numeric-input, choice, reflection, and teach-the-mascot interactions;
- data-defined teaching purposes, representations, response modes, difficulty, evidence quality, progressive hints, and misconception targets;
- deterministic assessed exercises, device-local progress, and separate effort and mastery systems.
- an original first adventure map at `/world`, where The Counting Wilds turns the real 19-lesson graph into connected, branching, replayable geography;
- reusable Pip explorer states, mathematical Mibble collections, and a restrained supporting cast used across world-aware lesson environments;
- a brief-visual subitising interaction with a persistent-view accessibility alternative whose evidence is classified honestly;
- graph-aware foundation placement that checks independent roots separately, skips only dependants whose foundations are uncertain, and never grants retained mastery;
- a public `/curriculum` atlas spanning first quantities through research-frontier mathematics, separate from the lesson runtime.

The intended learner flow is landing page → `/world` → a selected `/learn` journey → back to `/world`. The world is a graph-aware navigation layer, not a second progression engine. `/learn` still opens on one recommended activity when visited directly. Due retention checks come first, unfinished teaching comes next, and new concepts open only when their foundations are proficient. After a teaching journey, deterministic consolidation requests only the missing independent, transfer, or misconception-recovery evidence instead of replaying the tutorial. The lesson library remains secondary exploration; exploring a blocked concept may earn effort XP but cannot create mastery evidence.

The selected stage now supplies a reusable visual environment around the lesson without owning its mathematics. Concrete quantity lessons may use stable Mibble actors; structured dots, symbols, diagrams, and number lines remain when abstraction is the intended representation. Ambient actors and mathematical actors are separate, and assessment-aware scenery cannot expose answers. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

The concept map is broader than the released lesson library on purpose. It establishes prerequisite structure without pretending that the unreleased concepts already have teaching content.

The complete curriculum catalog extends that distinction. It is Mathworld's planned mathematics map, not a claim that all mathematics is permanently complete or currently taught. A coverage topic, a teachable skill, and an implemented lesson are different production layers. Catalog `kind` records conceptual scale; catalog `status` records readiness. A future skill can therefore be authored before it is implemented, while only `available` skill nodes may link to playable lessons.

Content production now follows [LESSON-AUTHORING.md](./LESSON-AUTHORING.md). The stable teaching engine should be extended only when a mathematical learning need requires a new domain interaction or validation rule.

## Explicit non-goals

The current product does not include accounts, cross-device sync, payments, a teacher dashboard, a content-authoring UI, runtime AI, symbolic algebra, rich equation input, three-dimensional visuals, production analytics, a database, or deployment infrastructure. Each requires a separate product decision.

## Success signals

Near-term success is architectural and qualitative: a learner can act on a mathematical representation, discover an invariant, receive specific feedback, explain a misconception, transfer the idea, and see that effort differs from understanding. Do not optimise streaks, time-on-site, or lesson completion at the expense of durable learning.
