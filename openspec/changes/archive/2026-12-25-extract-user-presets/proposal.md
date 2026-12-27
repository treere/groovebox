# Proposal

## Why

`main.ts` is 5,600+ lines; user preset parsing/capture logic was embedded and untested in
unit tests.

## What Changes

- Extract `src/user-presets.ts`: UserPreset type, key, parse/serialize, captureLinePreset,
  applyUserPreset; main wires UI to module; add unit tests.

## Capabilities

### New Capabilities

- `extract-user-presets`: first refactor module out of main.ts.

### Modified Capabilities

None.

## Impact

`src/user-presets.ts`, `src/main.ts`, `tests/unit/user-presets.test.ts`, CHANGELOG. Out of
scope: splitting grid/audio/toolbar modules (next steps).
