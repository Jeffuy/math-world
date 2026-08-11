# Design

## Character

Mathworld should feel warm, intelligent, and quietly playful — closer to a thoughtful activity book than a game lobby. The interface uses paper tones, deep green ink, coral for action and emphasis, mint for understanding, and yellow for curiosity. Typography is clear and editorial; serif italics add a human note without becoming the primary reading face.

Core tokens live in `app/globals.css`. Prefer those CSS custom properties over isolated colour values.

## Interaction rules

- Put one mathematical decision at the centre of a lesson screen.
- Use large touch targets and a single clear primary action.
- Motion may reveal a new quantity, show progress, or confirm state; it must not distract from counting or reading.
- Respect `prefers-reduced-motion` in CSS and `useReducedMotion` in Motion components.
- Feedback describes what happened and offers a next action. It does not shame mistakes.
- Hints are visible support, not a hidden penalty.
- Show mastery and XP as separate labelled elements.

## Responsive behaviour

The product is designed from narrow screens outward. On small screens, the lesson context stacks above the exercise, actions become full-width where useful, and decorative details disappear before mathematical content. Minimum interactive targets should remain near 44 CSS pixels.

## Accessibility

Use semantic headings, landmarks, buttons, lists, progressbar semantics, visible keyboard focus, useful text labels for quantity groups, and polite live feedback. Colour may reinforce state but must not be its only signal. English is the current product language.

## Mascot

Pip is currently a CSS placeholder with an accessible label. Treat it as a replaceable component: it can encourage or clarify, but it must never become required to interpret the mathematics.
