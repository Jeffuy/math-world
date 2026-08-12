# Learning model

## Teaching sequence

A `Lesson` owns an ordered sequence of meaningful `LessonStep` records. A strong sequence moves through these phases as the idea requires:

```text
see → touch → discover → guided → independent → explain → transfer → review → master
```

The phase names express learning intent, not mandatory screen templates. A step also declares its representation, interaction, guidance, hint ladder, misconception targets, and optional assessment. React renders these definitions; it does not invent skill-specific teaching or correctness rules.

The three seed journeys use the full arc through review. “Master” is not a completion screen: it is a later state earned from varied evidence and delayed review.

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

A skill is mastered only when all configured gates are met. The seed configuration requires a score of at least `0.8`, four successful attempts, two independent successes, and one transfer success. Guided repetition alone can therefore never establish mastery.

These values are an explicit, transparent foundation heuristic rather than a researched psychometric model. Change them only with tests and a documented learning rationale.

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

Representations are recorded on both lesson steps and attempts. A change of surface is not automatically transfer: the author must mark the evidence context deliberately.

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

When a skill becomes mastered, it receives a `reviewDueAt` based on its configuration. Adaptive selection checks due reviews before new available skills, then checks prerequisite mastery. Delayed review is its own stronger evidence type; merely repeating a similar item immediately is not delayed review.

## Storage and privacy

Guest progress schema version 3 stores step cursors, completed step IDs, evidence counts by type, representations, and strongest hint levels. Valid version-one and version-two data migrate conservatively; malformed or unknown data falls back to a fresh guest state. The latest 50 attempts are retained while exercise-instance state preserves anti-replay and XP-cap invariants.

Do not put personal data into guest progress. Cross-device persistence remains out of scope.
