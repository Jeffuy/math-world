# Learning model

## Evidence, not completion

Each attempt produces two independent outcomes:

- **Effort XP** rewards participation. A correct attempt currently earns 10 XP and an incorrect attempt earns 5 XP. A hint does not punish effort.
- **Mastery evidence** changes a skill score. A correct answer without a hint contributes `0.22`, a correct answer after a hint contributes `0.12`, and an incorrect answer contributes `-0.05`, clamped to `0…1`.

A skill is mastered only when both its configured threshold and minimum successful-attempt count are met. The seed configuration requires a score of at least `0.8` and four successful attempts. Therefore one answer can never cause mastery.

These numbers are an explicit MVP heuristic, not a researched psychometric model. Change them only with tests and a documented learning rationale.

## Hints and mistakes

Hints are instructional support, not failure. They preserve effort XP while making a correct answer weaker evidence of independent understanding. Wrong-answer validation may return a `misconceptionId`; the MVP records `quantity-one-to-one-correspondence` for an incorrect quantity answer. Later content can map these identifiers to targeted explanations and follow-up exercises.

## Review

When a skill becomes mastered, its state receives a `reviewDueAt` value based on the skill configuration. Adaptive selection checks due reviews before new available skills. The seed interval is three days. Future work should replace the fixed interval with an evidence-informed schedule while retaining deterministic, testable selection.

## Attempts and privacy

Guest attempts and skill states are stored on the learner’s device. The current storage adapter retains the latest 50 attempts to keep the record bounded. Do not put personal data into guest progress. Cross-device persistence is out of scope until account and privacy decisions are made.

## Session selection

The selector follows this order:

1. available skills with a due review;
2. the first available, unmastered skill whose prerequisites meet their required mastery;
3. no selection when neither exists.

Presentation may explain the choice, but it must not reimplement this logic.
