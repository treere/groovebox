# Proposal

## Why

Users need faster ways to reuse patterns, keep named sessions, discover shortcuts and work
in a light environment.

## What Changes

- Copy/paste slot (pattern, steps, BPM) with localStorage clipboard and undoable paste.
- Named session library in localStorage: save, load, delete sessions from the Session menu.
- Keyboard shortcuts overlay (`?` or button, Esc/close) listing shortcuts.
- Light/dark theme toggle persisted in localStorage with CSS variable overrides.

## Capabilities

### New Capabilities

- `workflow-polish`: slot clipboard, session library, shortcuts overlay and theme toggle.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, tests/e2e, README, CHANGELOG. Out of scope: cloud sync,
QR codes, collapsible panels, mobile 8×2 grid.
