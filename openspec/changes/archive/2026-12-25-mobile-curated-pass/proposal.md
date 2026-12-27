# Proposal

## Why

The landing hero showed a desktop screenshot scaled down on phones, and mobile synth
panels could all stay open at once, making the page very long.

## What Changes

- Add `public/demo-mobile.png` (portrait 390×1120 app screenshot with Trap Night) and use
  `<picture>` with `max-width: 560px`; hero image eager/async.
- On ≤700 px, opening a synth panel collapses the others (exclusive accordion).
- Add e2e tests for mobile preview source and accordion behaviour.

## Capabilities

### New Capabilities

- `mobile-curated-pass`: dedicated mobile landing preview and synth accordion.

### Modified Capabilities

None.

## Impact

`public/demo-mobile.png`, `index.html`, `src/main.ts`, `tests/e2e/app.spec.ts`, README,
CHANGELOG. Out of scope: new touch gestures (drag paint and long-press are already present).
