# Proposal

## Why

Drums were fixed timbres with only mix controls; synth lines only had a lowpass filter.
Users want to shape every sound, not just patterns.

## What Changes

- Add per-voice drum sound parameters: tune (−12…+12 semitones), decay multiplier
  (0.25×–2.5×) and tone/brightness (0–100%), applied in preview, playback, WAV/stems.
- Add a Sound menu in Drums with per-voice sliders, outputs and Kit presets (808, 909,
  Lo-fi) applying a full drum sound set.
- Add per-line synth filter type (lowpass, bandpass, highpass) select in Tone.
- Storage v13, share link (`dso`, `ft`), demo songs/examples, tests.

## Capabilities

### New Capabilities

- `sound-customization`: drum voice shaping/kits and synth filter types.

### Modified Capabilities

None.

## Impact

`src/pattern.ts`, `src/voices.ts`, `src/storage.ts`, `src/share.ts`, `src/render.ts`,
`src/main.ts`, `src/drum-presets.ts`, `src/demo-songs.ts`, `src/style.css`, tests,
examples, README, CHANGELOG. Out of scope: audio samples, per-voice drum filters/effects,
modulation matrix.
