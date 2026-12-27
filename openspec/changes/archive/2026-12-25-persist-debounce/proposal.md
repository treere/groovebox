# Proposal

## Why

Dragging a range slider called full JSON serialization + localStorage write on every input
event (and often twice), causing main-thread jank during live tweaking.

## What Changes

- Add `schedulePersist` (120 ms debounce) and `flushPersist`; addSynthRange input uses
  schedulePersist, change flushes; pagehide and hidden visibility flush pending writes.
- Other actions keep immediate persist.

## Capabilities

### New Capabilities

- `persist-debounce`: batched slider persistence with flush guarantees.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: IndexedDB sample metadata changes.
