# Proposal

## Why

The four demo songs were built before drum kits/shaping, synth filter types and per-line
delay sends existed and still used neutral drum sounds and lowpass filters only.

## What Changes

- Give each demo song a drum kit and per-voice overrides: Neon Drive (909), Boom Bap
  Lounge (Lo-fi), Acid Warehouse (909), Trap Night (808).
- Use synth filter types (bandpass/highpass) and varied delay sends (including dry sub
  bass) across demo lines.
- Regenerate `public/examples/*.json` to storage v13 and assert these features in unit
  tests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `demo-songs`: demo songs showcase sound customization, filter types and delay sends.

## Impact

`src/demo-songs.ts`, `public/examples/*.json`, tests/unit, README, CHANGELOG. Out of scope:
new demo songs.
