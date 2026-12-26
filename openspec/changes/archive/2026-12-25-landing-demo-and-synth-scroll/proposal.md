# Proposal

## Why

The landing page had no immediate audio preview, and the mobile synth piano roll scroll
affordance was only a text hint.

## What Changes

- Add a hero Play demo button that synthesizes a short 124 BPM kick/snare/hat/bass loop via
  Web Audio (no asset) and toggles to Stop; handles unsupported audio gracefully.
- Add a right-edge fade mask to the mobile synth piano-roll scroll container.
- Add e2e tests for the demo toggle and synth scroll affordance.

## Capabilities

### New Capabilities

- `landing-demo-and-synth-scroll`: synthesized landing demo and synth scroll fade.

### Modified Capabilities

None.

## Impact

`src/landing-demo.ts`, `src/landing.ts`, `index.html`, `src/landing.css`, `src/main.ts`,
`src/style.css`, tests, README, CHANGELOG. Out of scope: recorded audio assets, landing
full sequencer.
