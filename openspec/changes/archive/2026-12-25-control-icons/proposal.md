# Proposal

## Why

Header controls were text-only and hard to scan quickly; small glyphs improve recognition.

## What Changes

- Add undo/redo button classes and CSS `::before` glyphs (↶ ↷ ♩ ● ♬ ◐ ✦ ◫) on header
  controls without changing accessible names; verify mobile/axe tests.

## Capabilities

### New Capabilities

- `control-icons`: compact glyph icons on header controls.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/style.css`, CHANGELOG. Out of scope: SVG icon system and a separate
collapsible advanced toolbar (Simple mode already hides advanced controls).
