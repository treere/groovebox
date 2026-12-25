# Proposal

## Why

On desktop the transport is still mouse-only: pressing Space is the universal
play/stop gesture in music software, and having to reach for the Play button breaks the
flow while placing steps.

## What Changes

- Space toggles playback (start when stopped, stop when playing) anywhere outside form
  fields, with page scrolling suppressed.
- Space pressed while a step or control button has focus toggles the transport instead of
  activating that button; inputs, selects and editable elements keep their native
  behaviour.
- Repeating Space (key held down) does not retrigger; the Play button carries a
  `Play / Stop (Space)` tooltip and `aria-keyshortcuts`.

## Capabilities

### New Capabilities

- `keyboard-shortcuts`: keyboard control of the transport.

### Modified Capabilities

None.

## Impact

`src/main.ts` (shared `togglePlayback`, keydown listener, Play button hint attributes).
No audio, pattern or storage changes. Out of scope: remappable shortcuts, arrow-key
navigation of cells, other keys, shortcut help panel.
