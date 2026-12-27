# Proposal

## Why

Every active synth step currently uses the same short note envelope, so sustained pads,
bass notes and long chords cannot be written without changing the line's decay and
blurring every note. Per-step note length adds gate/sustain control while length 1 keeps
existing sessions sounding unchanged.

## What Changes

- Add per-step note length for synth cells: options 0.5, 1, 2, 4 steps, default 1,
  stored per pitch and step next to velocity, probability, ratchet and humanize.
- Live playback and offline WAV/stems render hold a note for length × step duration
  (tempo aware, starting on the swing-adjusted step time); length 1 keeps the existing
  envelope unchanged.
- The Performance panel gains a Note length selector for the selected active synth step;
  sustained cells show a visible badge/marker and 0.5 shows a short marker.
- Persist the data with undo/redo, storage v20 and compact share links (`ln` key); MIDI
  export note-off ticks scale with the cell's note length.
- Update README, CHANGELOG and bundled example JSON to the new storage version.

## Capabilities

### New Capabilities

- `step-note-length`: per-step synth note gate lengths, UI selection/control,
  playback/export and persistence.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/synth-playback.ts`, `src/render.ts`,
`src/midi.ts`, `src/storage.ts`, `src/share.ts`, `src/main.ts`, `src/style.css`,
tests, `README.md`, `CHANGELOG.md`, `public/examples/*.json`.
Out of scope: drum note lengths, per-ratchet-hit duration scaling (each hit uses the
cell's length), velocity curves from note length, and MIDI CC/automation changes.
