# Proposal

## Why

Boolean preferences used repeated try/catch localStorage code in main.ts.

## What Changes

- Add `src/preferences.ts` (PREFERENCE_KEYS, readFlag, writeFlag); main uses it for
  simple-mode/fill-armed/compact-grid/midi-sync; unit tests.

## Capabilities

### New Capabilities

- `extract-preferences`: shared boolean preference helpers.

### Modified Capabilities

None.

## Impact

`src/preferences.ts`, `src/main.ts`, `tests/unit/preferences.test.ts`, CHANGELOG. Out of
scope: grid render/audio engine split.
