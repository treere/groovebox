# Proposal

## Why

Everything typed into the machine disappears on reload: a pattern takes time to build and
losing it is the worst possible UX failure for a small instrument. The session should
simply still be there when the page reopens.

## What Changes

- The app silently saves the whole session to `localStorage` after every change and
  restores it on load: step count, drum pattern, all synth lines (notes, waveform,
  cutoff), selected synth line, tempo and swing.
- No save/load buttons; persistence is invisible.
- Invalid or missing stored data falls back to default settings and an empty pattern
  without errors.
- A new `src/storage.ts` owns the versioned payload and validation.

## Capabilities

### New Capabilities

- `session-persistence`: autosave and restore of the complete editable session.

### Modified Capabilities

None.

## Impact

New `src/storage.ts`; `src/main.ts` initializes state from storage and persists after each
mutation; no pattern/audio changes. Out of scope: named presets, multiple sessions,
export/import files, cross-device sync, undo history.
