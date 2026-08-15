# Learning model

## Teaching sequence

A `Lesson` owns an ordered sequence of meaningful `LessonStep` records. Every step declares a purpose: `teach`, `discover`, `practise`, `assess`, `remediate`, `reflect`, or `review`. Purpose is separate from its visual interaction. Explanations and worked examples are first-class data-defined teaching displays and do not require an assessment.

A strong initial journey moves through these phases as the idea requires:

```text
see → touch → discover → guided → independent → explain → transfer → review → master
```

The phase names express sequence, while purpose expresses why a step exists. A step also declares its representation, interaction, guidance, hint ladder, misconception targets, and optional assessment. React renders these definitions; it does not invent skill-specific teaching or correctness rules.

## Typed learner responses

Assessment is not synonymous with multiple choice. Generated exercises declare one response definition, and learners submit the matching discriminated response:

- `choice` for recognition or conceptual discrimination;
- `numeric-input` for producing a quantity;
- `touch-sequence` for an ordered touch history that preserves repeated touches while presentation derives unique marked targets;
- `ordered-sequence` for constructing mathematical order;
- `part-whole-build` for composing a whole from manipulable parts;
- `ten-unit-build` for regrouping exactly ten individually countable ones as one unit of ten;
- `number-line-placement` for submitting a discrete mathematical value on a line, never a pixel coordinate.

Domain validation normalises and evaluates the structured response. Numeric validation accepts safe equivalent forms such as `5` and `5.0` without evaluating expressions. Touch validation distinguishes skipped, repeated, and unexpected targets. Sequence validation distinguishes missing, repeated, and misplaced items. Part-whole validation checks the sum and, when requested, requires a decomposition different from the worked example. Ten-unit validation requires exactly ten ones in the unit while actor identity checks preserve the original quantity through regrouping.

Touch history is never a toggle. A sequence such as `object-1, object-2, object-2, object-3` remains exactly that sequence in the response and attempt record. A reset begins a clearly new counting attempt; it does not retroactively clean submitted evidence.

The 19 seed journeys use the full arc. Each lesson also owns a separate generated `reviewStep` that is not part of the immediate journey. “Master” is not a completion screen: it is a later state earned from a fresh delayed review.

## Assessment integrity

Given information and answer information must be explicitly separated. A direct response cannot be supplied accidentally by a prompt, a fixed choice position, an initialized control, a visible value, or accessibility text. Generated presentation data declares `hiddenFields`; rendering masks those fields before choosing a visual branch, including programmatic labels. Dynamic choices are shuffled deterministically.

Some tasks are meaningful only after an action. `requiresInteractionBeforeResponse` keeps conservation choices unavailable until the collection has actually changed arrangement. Reduced motion uses the same immediate before/after states without requiring animation. Number-line placement starts with no mathematical position selected, and construction controls require an intentional adjustment before submission.

## Evidence, not completion

Correct responses add provisional mastery evidence according to context:

| Evidence type | Base contribution |
| --- | ---: |
| Guided | `0.10` |
| Independent | `0.20` |
| Transfer | `0.28` |
| Misconception recovery | `0.16` |
| Delayed review | `0.30` |

Incorrect responses subtract a small context-sensitive amount between `0.02` and `0.06`. A correct response is multiplied by the strongest hint used: no hint `1.00`, level 1 `0.85`, level 2 `0.65`, level 3 `0.45`, and level 4 `0.25`.

A skill becomes **proficient** when all configured immediate gates are met. The seed configuration requires a score of at least `0.8`, four successful attempts, two independent successes, and one transfer success. Guided repetition alone can therefore never establish proficiency.

Proficiency schedules a retention check three days later. Only a correct delayed-review response submitted when that review is due changes the state to **mastered**. An incorrect delayed review returns the concept to `learning`, keeps its evidence history, and selects focused consolidation with a new generated example. Repeating ordinary items in the same session can never establish retained mastery.

Each assessment also declares whether its response is `supporting` or `direct` evidence. Independent, transfer, and delayed-review gates accept only direct evidence. A multiple-choice surrogate can therefore support thinking without accidentally satisfying a gate intended to measure touch tracking, constructed order, a part-whole build, or answer production.

These values are an explicit, transparent foundation heuristic rather than a researched psychometric model. Change them only with tests and a documented learning rationale.

## Brief visual subitising

Direct subitising checks show a structured collection for a configurable, comfortable exposure (currently 1,500 ms), then hide it before numeric production. The learner's answer time after hiding is neither stored nor scored. This is a provisional interaction design, not a psychometric reaction-time measure.

The learner may choose **Keep pattern visible**. That accessible mode remains available for teaching and practice, but a response made with the persistent pattern is supporting evidence and cannot satisfy direct independent, transfer, placement, or delayed-review gates. Accessibility is never a reason to deny the lesson; the evidence label describes only what the interaction can establish.

## Effort XP

Effort XP is independent from mastery and capped at 10 per generated exercise instance. A first-answer success earns 10 XP. A first incorrect response earns 5 XP, and a later correct response can earn only the remaining 5 XP. Further incorrect retries earn no XP.

A response may still produce mastery evidence when no XP remains. Replaying a completed deterministic exercise produces neither new XP nor new mastery evidence.

## Difficulty and representation

Skill records do not contain a scalar difficulty. Difficulty belongs to each assessment generator and is multidimensional:

- quantity range;
- visual support (`full`, `partial`, or `none`);
- required reasoning steps;
- transfer distance;
- symbolic load.

This keeps “cardinality” as a stable mathematical idea while allowing many concrete, representational, symbolic, guided, independent, and transfer instances.

Representations are recorded on both lesson steps and attempts. Rendering follows this metadata: story assessment does not reveal a concrete object model, equation assessment shows the symbolic relationship, number-word sequences render as sequences, and part-whole or number-bond assessment uses the corresponding diagram. `visualSupport` can deliberately suppress a complete model. Number Bonds assesses roles in complete relationships; Missing Parts separately requires producing an unknown part from a known whole and part without assuming subtraction notation. A ten-unit representation keeps ten ones individually countable while showing their new unit structure.

World-aware presentation follows the same metadata. The early representation ladder is concrete Mibbles or objects → structured dots → number words → numerals → part-whole diagrams → equations. A `LessonEnvironment` can contextualise a declared representation but cannot replace it, change validation, or add evidence. Stable Mibble IDs make touching, conservation, splitting, and combining visible while ordered touch history and constructed part values remain the mathematical response. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

A change of surface is not automatically transfer. Transfer and delayed-review evidence is rejected if it claims the same context or full visual support. Lesson validation also requires the retained check to vary the independent representation.

## Hints and misconceptions

Hints form an ordered ladder that begins with a visual or attention cue, then moves toward a strategy and finally a worked step when needed. The learner reveals one level at a time. The strongest revealed level is stored with the attempt.

Validation may return a `misconceptionId`. The misconception catalogue translates that diagnosis into a focused explanation and a concrete remediation action. Current exemplars address one-to-one counting, mistaking spread for quantity, changing parts versus changing the whole, and counting only one addend.

Pip can state one of these misconceptions so the learner must diagnose and teach it. This is recorded as misconception-recovery evidence rather than ordinary independent practice.

## Determinism and session cursor

Each assessed lesson step uses a registered versioned generator and a persisted per-lesson seed.

- Refreshing preserves the current lesson step and deterministic exercise.
- Completing an assessed step records its ID, advances the seed, and persists the next step before it is shown.
- Non-assessed discoveries advance the step without consuming a generator seed.
- A completed exercise ID cannot provide additional XP or mastery evidence.
- Restarting a journey keeps accumulated evidence but begins the teaching sequence again with new generated examples.

## Review and selection

Adaptive selection checks due reviews first, then unfinished blocking foundations, an active journey, and finally new concepts whose prerequisites are proficient or mastered. A proficient concept waits for its scheduled review while other ready foundations may continue.

Delayed review uses a dedicated generated step and the persisted seed. A failed review retires that exercise before consolidation, so a future retained check cannot replay the failed instance. Exploration is allowed outside the recommendation, but a response cannot update mastery while prerequisite evidence is missing.

## Placement

Foundation placement walks the released skill graph rather than treating it as one line. Independent roots are checked separately. A dependant is checked only when its prerequisites passed during placement or were already established in saved progress. If a prerequisite remains uncertain, the dependant is recorded as **not testable yet**, not failed, and placement continues on other branches.

Correct direct responses can mark a skill **proficient by placement** and schedule the same delayed review used after ordinary learning. Placement awards zero XP, cannot create `mastered`, and does not bypass later review. Accessible persistent subitising remains available; it does not establish brief-recognition placement evidence, but it also does not block checks of counting, numeral recognition, comparison, or any other independent root. Later contradictory ordinary work returns a placed skill to learning.

A future global diagnostic may choose more informative probes dynamically. The current implementation deliberately stays bounded to the released foundation graph.

## Teaching completion and consolidation

Completing the ordered teaching steps records only that the initial journey is complete. If proficiency still lacks direct independent evidence, transfer evidence, sufficient total evidence, or recovery from two consecutive instances of the same misconception, the selector chooses one corresponding consolidation step. Correct consolidation advances the deterministic seed and re-evaluates the need. It does not reset the lesson cursor or replay explanations and worked examples.

A failed delayed review likewise returns to focused consolidation. Teaching completion, proficiency, and retained mastery remain separate states.

## Storage and privacy

Guest progress schema version 5 stores typed learner responses and evidence quality in addition to step cursors, completed step IDs, evidence counts, representations, hint levels, proficiency time, review due time, and retained-mastery time. Placement state separately preserves passed, failed, and not-testable skill IDs plus the next challenge. Earlier version-five placement records are normalised without a schema bump. Valid version-one through version-four data migrates conservatively. Legacy string answers become supporting choice responses, and old “mastered” records become proficient where retention was not established. Malformed or unknown data falls back to a fresh guest state. The latest 50 attempts are retained while exercise-instance state preserves anti-replay and XP-cap invariants.

Do not put personal data into guest progress. Cross-device persistence remains out of scope.
