# Design

## Context

The existing app (see openspec/specs/drum-sequencer/spec.md) stores one boolean array per
drum voice of fixed length 16 and the scheduler wraps at 16. This change makes the length
dynamic and adds a second, melodic instrument on the same transport. Gate remains
`npm run check`; no runtime dependencies.

## Goals / Non-Goals

**Goals:**

- One step-count setting driving drums, synth, scheduler and presets.
- A compact, playable synth grid and voice with two meaningful controls.

**Non-Goals:**

- No per-note duration, velocity, envelope controls or presets for the synth.
- No scale/chord helpers: the grid exposes the 12 chromatic pitches of one octave.

## Decisions

**Step count options and resizing.** `STEP_COUNTS = [8, 16, 32]`, default 16. Changing the
length rebuilds the pattern from the old one: for every row (each drum voice and each
synth pitch), `newRow[i] = oldRow[i] ?? false`, truncating when shrinking and filling
new steps with `false` when growing. The active step count also lives on the scheduler
(`setSteps(n)`) so the modulo wrap uses it; if `nextStep >= n` the nextStep is reduced
modulo `n` immediately, and the playhead queue is cleared so stale columns are not
highlighted. Presets store 16-step rows and are expanded over the current length with
`row[i % 16]` (truncate for 8, repeat for 32). Grids are rebuilt on length change with
dynamic CSS columns `84px repeat(n, minmax(34px, 1fr))` and a minimum width of
`84px + n * 39px` so narrow screens scroll horizontally.

**Pattern shape.** `Pattern` becomes `{ drums: Record<Voice, boolean[]>, synth:
boolean[][] }`, where `synth` is indexed `[pitchIndex][step]` with
`SYNTH_PITCHES = [60..71]` (MIDI C4 to B4, names computed from pitch class). Toggling
helpers `toggleDrumStep` and `toggleSynthStep` mutate in place as before; `emptyPattern(n)`,
`resizePattern(pattern, n)` and `loadPreset(preset, n)` are pure enough to test through the
browser.

**Synth voice recipe.** `triggerSynth(ctx, output, midi, time, { waveform, cutoff })`:
frequency `440 * 2^((midi - 69) / 12)`; one oscillator of the selected waveform
(`sine | triangle | sawtooth | square`, default `sawtooth`) → lowpass `BiquadFilterNode`
(`filter.type = 'lowpass'`, cutoff clamped 200–8000 Hz, default 1200 Hz, Q 0.7) →
gain envelope: `setValueAtTime(0, time)`, linear ramp to 0.25 at `time + 0.005`, then
exponential ramp to 0.001 at `time + 0.25`; oscillator stopped at `time + 0.3`. Each
active synth cell triggers its own voice instance, so steps with several active pitches
are polyphonic. Controls are read when the note is scheduled, so changes affect the next
scheduled step.

**UI layout.** Header keeps Play, Tempo, Swing, Presets and gains a Steps segmented
control (`8 | 16 | 32`). Body gains a second section below the drum grid: a heading
"Synth", waveform `<select>`, cutoff range input with readout, and the pitch grid with a
label per row (C4 … B4) and the same step-number header. Both grids keep a column
reference `columns[step]` merged across drums and synth so `setPlayhead` highlights the
whole column; cells are rebuilt together when the length changes.

**Scheduler callback.** The step callback triggers drum voices from `pattern.drums` and
synth voices from `pattern.synth`, reading the waveform and cutoff from their controls at
callback time.

## Risks / Trade-offs

- [Rebuilding grids on step change loses DOM references] → rebuild all cells and column
  arrays together, then resync active state; verified by browser test toggling after a
  resize.
- [Synth grid is 12 rows tall, pushing drums off-screen on mobile] → compact 34 px cells
  and the section scrolls with the page; horizontal grid scroll is unchanged.
- [Polyphonic notes on one step can clip] → synth peak gain is 0.25 per note and the
  existing master gain stays 0.8.
