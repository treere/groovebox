# Proposal

## Why

The Preset groove dropdown had only four patterns; new style kits lacked matching grooves.

## What Changes

- Add six PRESETS grooves: deep-house, rock, breakbeat, dub, afrobeat, reggaeton; unit
  test verifies unique ids, 16-char rows and 32-step expansion with kick content.

## Capabilities

### New Capabilities

- `drum-groove-presets`: style groove patterns for the existing Preset dropdown.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `tests/unit/drum-presets.test.ts`, CHANGELOG. Out of scope: auto-applying
kit+groove together (user picks both manually).
