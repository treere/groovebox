# Design

## Context

Synth cells are booleans per pitch/step with parallel velocity, probability, ratchet and
humanize rows. `triggerSynth` uses a fixed attack then exponential decay envelope, and
`triggerLineStep` fans hits out to the synth bus for both live playback and offline
render. Storage is at v19 and share links use compact keys (`lp`, `lr`, `lh`, `z`). See
proposal.md.

## Decisions

- **Model (`pattern.ts`)**: add `NOTE_LENGTH_OPTIONS = [0.5, 1, 2, 4]`, `NoteLength`,
  `DEFAULT_NOTE_LENGTH = 1`, `normalizeNoteLength()` (valid option or default 1) and
  `SynthLine.noteLength: number[][]` (12 × steps, filled with 1). Empty lines, clone,
  resize, duplicate, presets and demo builders copy/reset it like the other per-step rows.
  Deactivating a synth cell resets its note length to 1, matching other performance rows.
- **Envelope (`voices.ts`)**: `triggerSynth` gains an optional trailing `gate?: number`
  (seconds). When omitted or undefined, the existing envelope is untouched (default
  length 1 path). When provided, attack is clamped to the gate, gain holds at peak until
  `time + gate`, then releases exponentially to near-silence over a short release capped
  at 60 ms, with oscillator/LFO/vibrato stops extended to the same end time.
- **Playback (`synth-playback.ts`)**: `triggerLineStep` reads each hit's cell length;
  for length ≠ 1 it passes `gate = length × stepDuration` to `triggerSynth`. The step
  `time` already carries the scheduler/render swing offset and `stepDuration` comes from
  the current BPM, so gate length follows tempo and remains grid-aligned. Ratchet hits
  each receive the cell's full gate; arp spacing is unchanged.
- **Render/MIDI (`render.ts`, `midi.ts`)**: render reuses `triggerLineStep` with the
  slot BPM. MIDI note-off is `tick + length × STEP_TICKS - 10` (clamped to ≥1 tick).
- **Persistence (`storage.ts`, `share.ts`)**: bump `STORAGE_VERSION` to 20 and support
  version 20 in `SUPPORTED_VERSIONS`. Parse/encode `line.noteLength`; missing rows default
  to 1; invalid values normalize to 1. Share encodes only non-default rows as `ln` and
  decodes with option validation. Regenerate bundled `public/examples/*.json` to v20.
- **UI (`main.ts`, `style.css`)**: track `selectedSynth` (pitch/step) on synth cell
  pointerdown/click. Clicking an active unselected cell selects it without toggling;
  clicking the selected cell toggles it off. The Performance panel adds a `Note length`
  select (`aria-label="Note length"`) with options ½, 1, 2, 4 steps; it is disabled
  unless the selected cell is active, applies on change with undo history and persists. `syncSynthCell`
  toggles `sustained` (length > 1) or `short` (length 0.5), writes `data-note-length`, and
  updates the aria-label; CSS renders a small corner badge (`2`/`4`/`½`) for non-default
  active cells.

## Risks / Trade-offs

- [Long gates overlap subsequent notes] → intended polyphonic behaviour; user can shorten
  length or lower level.
- [Envelope semantics differ from legacy decay] → only applies to length ≠ 1; default 1
  preserves old sound exactly.
- [Storage/share size] → sparse/default encoding means all-default sessions stay compact.
