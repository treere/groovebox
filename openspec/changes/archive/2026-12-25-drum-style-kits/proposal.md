# Proposal

## Why

Drum kit selector only had classic machine kits (808/909/Lo-fi); users asked for
style-based presets like House, Rock, Techno.

## What Changes

- Add DRUM_KITS entries house, techno, rock, trap, dub with per-voice tune/decay/tone
  shapes; add unit tests for unique ids, apply and parameter ranges.

## Capabilities

### New Capabilities

- `drum-style-kits`: stylized drum kits in the kit selector.

### Modified Capabilities

None.

## Impact

`src/drum-presets.ts`, `tests/unit/drum-presets.test.ts`, CHANGELOG. Out of scope: style
groove/pattern presets and landing UI changes.
