# Proposal

## Why

Eight voices (adding rim and cowbell) and two more drum presets (Trap, Techno) widen the
palette without changing the workflow: same grid, same synthesis approach, same controls.

## What Changes

- Add `rim` and `cowbell` synthesized voices to the drum rows (types, labels, grid, preview,
  WAV export and share link all inherit them from the voice list).
- Add `Trap` and `Techno` drum presets alongside the existing two.
- Storage version 5: older saves load with the new rows silent.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `drum-sequencer`: expands the drum voice set from six to eight and adds presets.

## Impact

`src/pattern.ts` (voices, labels, rows, presets, clear/random helpers), `src/voices.ts`
(synthesis recipes), `src/storage.ts` (version 5 migration), `src/share.ts` (compact rows).
Out of scope: per-voice tuning controls or new synth features.
