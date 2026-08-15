# Design

## Character

Mathworld should feel warm, intelligent, and quietly playful—closer to a thoughtful activity book than a game lobby. The interface uses paper tones, deep green ink, coral for action, mint for understanding, and yellow for curiosity. Core tokens live in `app/globals.css`.

## Learning interaction rules

- Put one mathematical relationship or decision at the centre of a step.
- Let learners act on a representation before asking for a symbol when that action carries the meaning.
- Make invariants visible: when parts move, show the whole; when objects rearrange, preserve identity; when groups combine, reveal the resulting relationship.
- Keep instructions short and distinguish the prompt from optional guidance.
- Use large touch targets and one clear next action.
- Offer hints one level at a time, beginning with visual attention before strategy or worked explanation.
- Feedback names what happened and gives a concrete next action. It never shames a mistake.
- Show mastery and XP as separate labelled systems. Completion language must not imply mastery.
- Lead `/learn` with one recommended action and its reason. Keep the full lesson library behind a secondary exploration control.
- Explain learning progress with three learner-facing milestones: use it independently, use it somewhere new, and remember it later. Keep raw evidence counters internal.
- Motion may reveal a new state or mathematical transformation; it must not be required to infer the mathematics.
- Teaching explanations and worked examples remain concise, use one highlighted relationship, and expose no fake answer control.
- Separate given information from answer information in visible copy, visuals, control state, and accessibility text. A hidden answer stays hidden in every presentation path.
- Numeric production preserves the entered value after feedback. Construction tasks preserve the current arrangement so the learner can revise it.
- Touch counting separates marked objects from ordered touch history. Touching a marked object records another touch; **Reset count** starts a new attempt.
- Brief visual quantity checks have a calm ready state, no countdown, no speed score, and no time pressure after the pattern hides.

## Representations

Objects, structured dots, number-word sequences, part-whole diagrams, number bonds, stories, numerals, equations, and number lines are not interchangeable decoration. The lesson data declares the intended representation and support level, and transitions between representations should have a stated learning purpose. Do not leak a concrete model into a story-only or equation-only assessment.

Object layouts should support counting paths and grouping without making the answer visually accidental. Colour can distinguish parts but cannot be the only way the distinction is communicated.

Lesson scenery follows the representation instead of competing with it. Concrete quantity work may use Mibbles as stable mathematical actors; structured patterns, exact number lines, numerals, part-whole diagrams, number bonds, and equations remain recognisably mathematical. Ambient actors disappear whenever counting or assessment could make them ambiguous. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

## Mascot

Pip is a replaceable pedagogical role. Lessons and the overworld use the supplied illustrated idle, walking, happy, thinking, and pointing poses; non-world introductory surfaces may retain the lightweight mark. Pip may model a strategy, voice a plausible misconception, ask the learner to explain, or receive a correction. Pip must never provide information required to interpret the mathematics solely through decoration or animation.

Inside lessons, Pip appears for a brief entry, selective teaching or requested hints, outcome feedback, and completion—not beside every instruction. Before an unassisted assessment response Pip is absent or neutral and never points, looks, or stands near a correct option.

On `/world`, Pip is also the explorer. The local World One raster pack provides the painted landscape, Pip, supporting characters, and a few ambient Mibbles; semantic stage and route UI remains HTML/CSS/React. Yellow and red stones communicate single-route and branching graph topology with different internal symbols; checks, moons, rings, labels, and desaturation communicate progress separately. Illustration stays behind legibility, and no proprietary game assets or copied layouts are permitted. See [WORLD-DESIGN.md](./WORLD-DESIGN.md) and [WORLD-CHARACTERS.md](./WORLD-CHARACTERS.md).

## Language

Foundation copy is brief, respectful, and age-neutral. Instructions prefer concrete actions such as “Touch each dot once” and “How many?” Internal terms and formal names belong in metadata or the optional curriculum detail, not in the primary beginner instruction. See [LANGUAGE.md](./LANGUAGE.md).

The curriculum atlas shows a plain title first and an optional **Mathematical name** second. Learner labels distinguish broad areas, groups of ideas, topics, planned lessons, and playable lessons without exposing schema field names. Status labels always distinguish **Available now**, **Coming soon**, **Planned**, and **Research frontier**. Only skill nodes show exact prerequisites and unlocks; broad topics do not imply a graph that has not been authored. Missing optional descriptions collapse cleanly.

## Responsive behaviour

Design from narrow screens outward. Lesson selection stacks, context moves above the activity, diagrams reflow without clipping, answer choices become full-width, and decorative content disappears before mathematical content. Interactive targets should remain at least about 44 CSS pixels.

## Accessibility and motion

Use semantic headings, landmarks, buttons, lists, progressbar semantics, visible keyboard focus, useful labels for quantity groups, pressed state for counted objects, and polite live feedback. Colour may reinforce state but must not be its only signal.

CSS honours `prefers-reduced-motion`; Motion components use `useReducedMotion`. Reduced motion removes transitions without hiding changes of mathematical state. User-facing language is currently English.

The world has a non-spatial list view, native stage buttons with topology and status in their accessible names, arrow-key movement between connected stones, an explicit Center Pip control, and a dismissible stage panel. Touch targets remain large while the map pans inside a bounded viewport. Reduced motion removes Pip travel, pulsing routes, water, fog, tree, and creature animation.

Numeric input uses a labelled native input, decimal keyboard hint, visible focus, and Enter submission. Touch-sequence targets expose marked state but do not toggle history away; reset is the explicit revision action. Ordered sequences use labelled earlier/later buttons instead of requiring drag. Part-whole builds use large move controls. Number-line placement uses a labelled native range control for pointer, touch, and keyboard, plus explicit move-left and move-right buttons. The visible and announced selection is a mathematical value. All response modes retain practical 44-pixel targets on narrow screens.

Number-line assessment announces “No position selected” initially and disables Check until an intentional input. Conservation keeps choices disabled until the learner activates the before/after change; reduced motion swaps states immediately. Number bonds use a connected, labelled whole-over-parts structure, with complete values for representation checks and explicit `?` for any future hidden field.

Brief visual checks provide **Keep pattern visible** for learners who need it and explain only that the option can be used while learning. Internal scoring language is never shown. Placement continues to other independent ideas after this option is used.
