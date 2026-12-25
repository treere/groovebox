# Tasks

## 1. Model, voice and storage

- [ ] 1.1 Add `octave` and `decay` to `SynthLine` with constants, defaults and preservation in `resizePattern`; make `synthPitchLabel(index, octave)` shift labels; verify `npm run check` passes
- [ ] 1.2 Extend `SynthParams` and `triggerSynth` envelope with `decay`; verify `npm run check` passes
- [ ] 1.3 Bump storage to version 3, validate/clamp octave and decay, default them for older versions; verify `npm run check` passes

## 2. Controls and playback

- [ ] 2.1 Add octave select and decay slider to the synth controls, sync them per selected line, rebuild labels on octave change and persist; verify `npm run check` passes
- [ ] 2.2 Apply octave shift and decay in playback and preview; verify `npm run check` passes and browser test shows C3 frequency at octave −1, updated grid labels, and decay ramps matching the configured value

## 3. Verification

- [ ] 3.1 Browser tests: octave per line, labels and preview shift, decay per line, octave/decay survive reload, version 2 payload loads with defaults; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
