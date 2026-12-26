# Design

## Context

`SynthLine` holds waveform, cutoff, octave, decay, muted, solo, notes. `triggerSynth`
builds osc→lowpass→gain per note; storage is version 5; share encodes compact lines and
validates through `parseSession`. See proposal.md.

## Decisions

**Model (`pattern.ts`).** Add `attack`, `resonance`, `level`, `transpose` to `SynthLine`.
Constants: `MIN_TRANSPOSE = -12`, `MAX_TRANSPOSE = 12`, `DEFAULT_TRANSPOSE = 0`.
`createSynthLine` defaults attack/resonance/level from voices constants and transpose 0;
`resizePattern` and `clonePattern` copy all four. `synthPitchLabel(index, octave, transpose)`
shifts MIDI by `12 * octave + transpose`.

**Voice (`voices.ts`).** Constants `SYNTH_MIN_ATTACK = 0.001`, `SYNTH_MAX_ATTACK = 0.5`,
`SYNTH_DEFAULT_ATTACK = 0.005`, `SYNTH_MIN_RESONANCE = 0.1`, `SYNTH_MAX_RESONANCE = 12`,
`SYNTH_DEFAULT_RESONANCE = 0.7`. `SynthParams` gains `attack`, `resonance`, `level`.
`triggerSynth`: if level ≤ 0 return; peak = max(0.002, 0.25 * level); filter Q =
resonance; gain 0 at time, linear ramp to peak at `time + attack`, exponential to 0.001 at
`time + attack + decay`, osc stop at `time + attack + decay + 0.05`. Helper
`synthParamsForLine(line)` builds params from a line.

**Storage (`storage.ts`).** Version 6, supported 1–6. Parse each line's new fields: missing
-> defaults; present must be finite number, clamped to ranges (transpose rounded to
integer, level 0–1). Saves write version 6. Share compact keys `a` (attack), `r`
(resonance), `v` (level), `t` (transpose); decode carries them into the raw payload and
parseSession validates; raw version 6.

**Render/main.** `renderSessionWav` uses `synthParamsForLine` and MIDI shift
`12 * line.octave + line.transpose`. Main preview/playback likewise. `buildGrids` uses the
selected line's octave and transpose for labels, titles and aria-labels.

**UI.** Synth controls append: Transpose `input[type=number]` (−12…12, aria-label
`Synth transpose`, class `synth-number`), Resonance range (0.1–12 step 0.1, readout 1
decimal), Attack range (1–500 ms stored in seconds, readout `N ms`), Level range (0–100%,
readout `N%`). `syncSynthControls` updates all; input handlers mutate the current line and
persist (transpose also rebuilds grids for labels). Synth slider width reduced to ~112 px
via CSS so the controls wrap compactly.

## Risks / Trade-offs

- [Seven synth controls crowd the header] → compact widths, flex wrap, full-width tools on
  phones; labels stay tiny uppercase like existing controls.
- [Level 0 breaks exponential ramps] → early return when level is zero and positive peak
  floor otherwise.
- [Old tests assuming decay ramp at time + decay] → attack defaults to 5 ms; audio still
  valid and new tests assert attack + decay scheduling.
