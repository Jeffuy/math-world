# Mathworld repository guide

Mathworld is a local-first, guest-first, mastery-based mathematics learning product. Keep the user-facing experience in English and protect mathematical understanding over engagement metrics.

Read the relevant durable guide before changing a subsystem:

- Product scope and principles: `docs/PRODUCT.md`
- Learning and mastery rules: `docs/LEARNING.md`
- Curriculum graph and content: `docs/CURRICULUM.md`
- Code boundaries and data flow: `docs/ARCHITECTURE.md`
- Visual and interaction language: `docs/DESIGN.md`
- Required checks and test strategy: `docs/QUALITY.md`

Keep lesson rules out of React components. Exercise generation must be deterministic by seed; validation must stay presentation-agnostic. XP is effort, mastery is evidence. Do not add accounts, databases, runtime AI, symbolic algebra, deployment configuration, or other future infrastructure without an explicit task.
