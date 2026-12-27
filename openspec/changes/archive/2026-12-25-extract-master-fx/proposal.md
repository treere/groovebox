# Proposal

## Why

Master FX settings parsing/clamping lived inline in main.ts without tests.

## What Changes

- Extract `src/master-fx.ts`: MASTER_FX_KEY, MasterFx, DEFAULT_MASTER_FX, parseMasterFx,
  serializeMasterFx; main wires state and save; add unit tests.

## Capabilities

### New Capabilities

- `extract-master-fx`: fourth refactor module from main.ts.

### Modified Capabilities

None.

## Impact

`src/master-fx.ts`, `src/main.ts`, `tests/unit/master-fx.test.ts`, CHANGELOG. Out of scope:
grid/audio module split.
