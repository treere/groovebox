# Proposal

## Why

The machine loops one pattern forever. Two pattern slots (A/B) plus a short chain let
users build a real arrangement (for example A A B A) and hear it with one Play.

## What Changes

- Add a second pattern slot; toolbar has an A/B pattern selector; switching swaps the
  active slot and is undoable.
- Add a Chain input (letters A/B, up to 8 slots, empty = loop active slot). Playback
  advances through the chain at every loop boundary and updates the visible slot.
- Persist both slots, active slot and chain; share links and session JSON carry them;
  WAV export renders the chain when set.
- Storage bumps to version 8 with defaults for older sessions.

## Capabilities

### New Capabilities

- `arrangement`: pattern slots and chained playback.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`, `src/main.ts`,
`src/demo-songs.ts`, `README.md`. Out of scope: per-slot tempo/step count, recording a
performance, reorderable chain list UI.
