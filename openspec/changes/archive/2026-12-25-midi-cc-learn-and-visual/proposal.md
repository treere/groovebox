# Proposal

## Why

MIDI was note/clock only with no CC control or learn; UI regressions were only covered by
DOM assertions. Dependabot PRs needed merging and actions bumps.

## What Changes

- Add MIDI CC handling with default map CC 7 master volume, CC 71 synth resonance,
  CC 74 synth cutoff; Learn button maps the next CC to the control touched while armed
  (Volume, Cutoff, Resonance).
- Add Playwright visual regression baseline for the slot bar layout (text hidden to avoid
  font flake).
- Merge Dependabot updates (actions major versions + TypeScript) and bump setup-node to v7.

## Capabilities

### New Capabilities

- `midi-cc-learn`: MIDI CC control and learn.

### Modified Capabilities

None.

## Impact

`src/midi-cc.ts`, `src/main.ts`, `src/style.css`, tests/unit, tests/e2e + snapshot,
workflows (setup-node v7), README, CHANGELOG. Out of scope: persisted CC map, MIDI clock
input, branch protection.
