# Proposal

## Why

Seven synth parameters are powerful but slow to dial in when starting a part. One-click
sound presets (Bass, Lead, Pluck, Pad, Acid, Bell) give an instant usable timbre on the
selected line while keeping the note grid untouched.

## What Changes

- A `Sound` dropdown in the Synth controls applies a named timbre preset to the selected
  line: waveform, cutoff, octave, transpose, decay, attack, resonance and level.
- Notes, mute/solo state, step count and other lines stay untouched; the action is one
  undo entry and the dropdown resets to its placeholder after applying.
- New `src/synth-presets.ts` holds the preset table and applier.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `melodic-synth`: sound preset selector for the selected line.

## Impact

New `src/synth-presets.ts`; `src/main.ts` (Sound select in synth controls, handler sync).
No storage format change. Out of scope: saving user presets, preset browsing across lines.
