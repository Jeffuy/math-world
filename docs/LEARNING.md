# Learning model

## Evidence, not completion

Every answer produces independent effort and mastery outcomes:

- **Effort XP** is capped at 10 per generated exercise instance. A first-answer success earns 10 XP. The first incorrect answer earns 5 XP, and a later correct answer can earn only the remaining 5 XP. Further incorrect retries earn no XP.
- **Mastery evidence** changes the skill score. A correct answer without a hint contributes `0.22`, a correct answer after a hint contributes `0.12`, and an incorrect answer contributes `-0.05`, clamped to `0…1`.

XP and mastery are deliberately separate. An answer can produce mastery evidence even when the exercise has no XP remaining. A skill is mastered only when both its configured threshold and minimum successful-attempt count are met. The seed configuration requires a score of at least `0.8` and four successful attempts, so one answer can never cause mastery.

These values are an explicit MVP heuristic, not a researched psychometric model. Change them only with tests and a documented learning rationale.

## Exercise identity and session cursor

Generated exercises are deterministic by seed. Guest progress stores a per-lesson cursor and exercise-instance records containing attempts, awarded XP, and completion state.

- Refreshing an unfinished exercise preserves the same seed.
- Advancing a completed exercise persists the next seed before it is shown.
- A completed exercise ID cannot provide additional XP or mastery evidence if replayed.
- Legacy attempts are consulted when a stored version predates exercise-instance records, preventing an already completed deterministic exercise from becoming fresh evidence.

## Hints and mistakes

Hints are instructional support, not failure. They do not change the XP budget, but they make a correct answer weaker evidence of independent understanding. Wrong-answer validation may return a `misconceptionId`; the MVP records `quantity-one-to-one-correspondence` for an incorrect quantity answer. Later content can map these identifiers to targeted explanations and follow-up exercises.

## Review

When a skill becomes mastered, its state receives a `reviewDueAt` value based on the skill configuration. Adaptive selection checks due reviews before new available skills. The seed interval is three days. Future work should replace the fixed interval with an evidence-informed schedule while retaining deterministic, testable selection.

## Attempts, storage, and privacy

Guest progress is schema-versioned and stored only in the learner’s browser. Runtime validation checks the parsed structure before it is trusted. Valid version-one progress migrates to the current schema; malformed or unknown data falls back to a fresh guest state. The latest 50 attempts are retained, while exercise-instance state preserves the anti-replay and XP-cap invariants.

Do not put personal data into guest progress. Cross-device persistence is out of scope until account and privacy decisions are made.

## Session selection

The skill selector follows this order:

1. available skills with a due review;
2. the first available, unmastered skill whose prerequisites meet their required mastery;
3. no selection when neither exists.

Presentation may explain the choice, but it must not reimplement this logic.
