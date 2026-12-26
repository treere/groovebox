# Tasks

## 1. Model, voice and persistence

- [x] 1.1 Add attack/resonance/level/transpose to SynthLine, helpers, labels and clone/resize; extend SynthParams, envelope, filter Q, `synthParamsForLine`; verify `npm run check` passes
- [x] 1.2 Bump storage and share to version 6 with defaults/clamps for older saves; update render transpose/params; verify `npm run check` passes

## 2. Controls and playback

- [x] 2.1 Add Transpose, Resonance, Attack and Level controls to the synth header with sync/handlers and compact styling; wire labels, preview, playback and export through new params; verify `npm run check` passes
- [x] 2.2 Browser tests: attack/decay ramp timing, gain peak scaled by level, filter Q resonance, transpose shifts labels and oscillator frequency, per-line isolation, persistence reload, version 5 payload defaults; verify zero app console errors and `npm run check` green
