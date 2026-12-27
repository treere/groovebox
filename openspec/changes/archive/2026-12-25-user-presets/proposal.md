# Proposal

## Why

Built-in synth presets are fixed; users need to save and recall their own line sounds.

## What Changes

- Add named user synth presets in `localStorage` `groovebox/user-presets` (name + synth
  sound fields) with Save preset input/button, Load and Delete list in Line options.
- Add e2e test for save/reload/load.

## Capabilities

### New Capabilities

- `user-presets`: named user synth presets.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: pattern/note data in
presets, export/import files, LFO tempo sync, audio loop recording.
