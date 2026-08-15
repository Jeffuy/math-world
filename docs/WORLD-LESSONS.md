# World-aware lessons

## Lifecycle

The world and lesson player form one navigation loop:

```text
open stage → Pip travels → enter its lesson environment → act on the mathematics
→ finish or review → return to the same stage → derive the real new frontier
```

`buildWorldLessonHref` carries the world, stage, lesson, and entry source. `/learn` still validates access through the existing graph-aware activity selector. A valid entry becomes a short, reduced-motion-aware location transition. Completion builds an explicit return URL rather than relying on browser history. Direct `/learn` access has no entry context and resolves the environment from the active skill.

Replay uses the same environment but skips the entry intro for an already completed stage. Existing session, seed, XP-cap, prerequisite, and evidence rules remain authoritative. A due review enters the stage's short review activity; a successful review receives a restrained stage completion state before returning to the upgraded world marker.

## Environment boundary

`LessonEnvironment` is presentation data in `learning/environments/`. It maps each released lesson to its existing world, region, stage, landmark, scene layers, creature variant, supporting character, ambient policy, and permitted mathematical-actor uses. It contains no answer, generator, validation, prerequisite, mastery, or reward logic.

The reusable shell renders the location header, a subtle crop of the World One painting, its supplied landmark art, trail progress, entry transition, and completion emblem. The ordinary lesson step remains the source of teaching purpose, interaction, representation, hints, and assessment.

## Representation ladder

Early quantity work moves deliberately through:

```text
creatures / concrete objects
→ structured dots
→ number words
→ numerals
→ part-whole diagrams
→ equations
```

This is a choice by mathematical purpose, not a visual upgrade path. Mibbles support one-to-one counting, cardinality, comparison, zero, conservation, meaningful part-whole movement, concrete equality, addition by combining or increasing, and the initial regrouping of ten ones. A ten-unit band changes the visible grouping without removing, duplicating, or overlapping its ten individually countable actors. Structured dots remain in subitising and compact pattern checks. Number words, numeral cards, number bonds, equations, and the precise equally spaced number line remain abstract where that representation is the capability being learned or assessed.

## Mathematical and ambient actors

A **mathematical actor** belongs to the lesson step. It has a stable actor ID, is included in the exercise interaction zone, and may be touched, marked, moved, split, or combined. `CreatureGroup` renders a derived state only; validation stays presentation-agnostic. Ordered touch history remains canonical, so touching an already marked Mibble records a repeat rather than toggling the first touch away. Split and combine helpers preserve actor identity and total cardinality.

An **ambient actor** is decorative, inaccessible, and outside the mathematical group. Ambient Mibbles never carry `data-math-creature`, never enter a learner response, and are hidden for assessments and other count-sensitive screens. The Empty Clearing authors no ambient actors at all. Increasing and ten-regrouping helpers preserve stable actor IDs across every visible state.

## Environment and answer safety

`environmentPresentationSafety` evaluates the current step and generated exercise before the backdrop or creature representation is chosen. It:

- hides ambient actors for assessments and count-sensitive interactions;
- suppresses abstract signage for every assessment and whenever a field is hidden;
- permits Mibbles only for an authored concrete use and compatible representation;
- preserves abstract structured dots, numerals, equations, number bonds, and number lines;
- hides Pip before independent response unless the learner explicitly requests a hint;
- keeps target quantities, numerals, equations, hidden parts, and correct arrangements out of decoration and accessible labels.

Unknown groups use generic labels such as “Countable group of Mibbles”. Given quantities may still be announced. Decorative characters are hidden from assistive technology; interactive Mibbles use large buttons and expose pressed/counting state without encoding correctness by colour alone.

## Pip and supporting characters

Pip appears selectively: a brief world entry, a teaching invitation, a requested hint, outcome feedback, and stage completion. Pip stays spatially separate from answer choices and is absent before an unassisted assessment response. Correct feedback uses a calm celebration; errors use curious, thinking, or misconception reactions without shaming language.

Orli may appear in Symbol Village and Kivi in Splitstone Caverns only as contextual supporting characters, using their supplied idle, explaining or splitting, and happy poses. Their marks and positions never encode answers. Sound hooks are a future presentation concern; this milestone adds no audio assets or sound system.

## Return and unlock

The completion state's primary action is **Back to the world**. On return, the map selects the originating stage and Pip reacts briefly. A path receives the new-path treatment only when it leaves the returned stage, its destination is currently replayable, and the graph-derived path is not locked. The existing recommendation highlights one useful next stage without forcing it. Teaching completion alone cannot fake an unlock.

On narrow screens, scenery, ambient actors, signage, and supporting characters yield before the mathematical interaction. `prefers-reduced-motion` removes entry, actor, path, and ambient travel while preserving explicit before/after states and labels.
