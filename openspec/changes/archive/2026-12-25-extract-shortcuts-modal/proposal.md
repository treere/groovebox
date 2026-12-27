# Proposal

## Why

Keyboard shortcuts overlay DOM and replay-tour wiring lived inline in main.ts.

## What Changes

- Add `src/shortcuts-modal.ts` createShortcutsModal(onReplayTour) with toggle/close/isOpen
  and the shortcuts list; main wires button and Escape; overlay markup moves out.

## Capabilities

### New Capabilities

- `extract-shortcuts-modal`: shortcuts help modal module.

### Modified Capabilities

None.

## Impact

`src/shortcuts-modal.ts`, `src/main.ts`, CHANGELOG. Out of scope: shortcut bindings,
grid render/audio engine.
