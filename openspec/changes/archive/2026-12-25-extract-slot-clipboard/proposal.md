# Proposal

## Why

Slot clipboard persistence parsing was inline in main.ts without unit tests.

## What Changes

- Extract `src/slot-clipboard.ts`: CLIPBOARD_KEY, CopiedSlot, parseCopiedSlot,
  serializeCopiedSlot; main uses it; add unit tests.

## Capabilities

### New Capabilities

- `extract-slot-clipboard`: third refactor module from main.ts.

### Modified Capabilities

None.

## Impact

`src/slot-clipboard.ts`, `src/main.ts`, `tests/unit/slot-clipboard.test.ts`, CHANGELOG. Out
of scope: grid/audio/toolbar extraction.
