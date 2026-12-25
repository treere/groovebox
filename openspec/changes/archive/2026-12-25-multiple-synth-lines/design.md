# Design

## Context

The `melodic-synth` spec (see openspec/specs/melodic-synth/spec.md) defines one synth
grid, one waveform/cutoff pair and one note matrix. This change multiplies the synth
voice without multiplying the visible UI: one grid on screen, N lines playing. Gate stays
`npm run check`.

## Goals / Non-Goals

**Goals:**

- Multiple synth lines with per-line notes, waveform and cutoff.
- A lean UI: compact tab bar in the Synth section header, single grid at a time.

**Non-Goals:**

- No mute/solo, volume per line, duplication, reordering, names, persistence.

## Decisions

**Data model.** `Pattern.synth: boolean[][]` becomes `Pattern.lines: SynthLine[]`, where
`SynthLine = { waveform: SynthWaveform; cutoff: number; notes: boolean[][] }` and `notes`
keeps the existing `[pitchIndex][step]` layout. `createSynthLine(steps, waveform,
cutoff)` defaults to `SYNTH_DEFAULT_WAVEFORM` (sawtooth) and `SYNTH_DEFAULT_CUTOFF`
(1200). `emptyPattern(steps)` creates one line. `resizePattern` resizes every line's
notes while keeping its parameters. Helpers: `toggleSynthStep(pattern, lineIndex,
pitchIndex, step)`, `addSynthLine(pattern, steps)`, `removeSynthLine(pattern, lineIndex)`
(no-op when only one line remains). Presets touch only `drums`.

**UI.** In the Synth section header, a compact tab bar holds one `.synth-tab` button per
line (`Synth 1`, `Synth 2`, …), an Add button (`+ Add`) and a Remove button (rendered
disabled when `lines.length === 1`). State `activeLine` lives in `main.ts`; switching
tabs updates `activeLine`, rebinds the waveform `<select>` and cutoff range to that
line's values and rebuilds only the visible synth grid. Waveform/cutoff input events
mutate the active line's fields; playback reads each line's fields at trigger time, so a
change applies to the next scheduled note of that line only. The Synth section keeps the
same heading, controls row and grid; the tab bar is the only added chrome, and it wraps
on narrow screens. Removing a line clamps `activeLine` and rebuilds the grid; the drum
grid is untouched.

**Playback.** The scheduler callback iterates every line: for each line and pitch with an
active cell at the current step, call `triggerSynth` with that line's waveform and
cutoff. Playhead columns keep containing drum cells plus the visible line's synth cells,
so highlighting the sound column still needs no per-line knowledge.

**Rebuild strategy.** `buildGrids()` is cheap (at most a few hundred buttons) and is
reused for step-count changes, add/remove and tab switches, keeping the column array
consistent. Sound scheduling reads the pattern object live, so rebuilding DOM never
interrupts playback.

## Risks / Trade-offs

- [Removing a line while it is sounding] → removal mutates pattern only; already scheduled
  notes finish their short envelope, next ticks use the new list.
- [Many lines with dense notes can tax the audio graph] → one gain/oscillator/filter per
  note with short 0.25 s envelopes; no artificial cap needed for hand-entered lines.
- [Tab bar could crowd the header on mobile] → small buttons, `flex-wrap`, same style as
  preset and step count controls.
