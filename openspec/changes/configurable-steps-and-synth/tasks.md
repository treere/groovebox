# Tasks

## 1. Pattern model and configurable length

- [ ] 1.1 Refactor `src/pattern.ts` to `{ drums, synth }` with `STEP_COUNTS`, `emptyPattern(steps)`, `resizePattern(pattern, steps)` and `loadPreset(preset, steps)` repeating/truncating 16-step rows; verify `npm run check` passes
- [ ] 1.2 Update `Scheduler` with a configurable loop length (`setSteps`) and modulo wrap; verify `npm run check` passes and a browser test shows playhead wrapping at 8 and 32 steps

## 2. Synth voice and controls

- [ ] 2.1 Add `triggerSynth(ctx, output, midi, time, { waveform, cutoff })` to `src/voices.ts` using the design recipe; verify `npm run check` passes and a browser test shows synth nodes created without errors

## 3. UI: steps control and synth grid

- [ ] 3.1 Add the Steps control (8/16/32) that rebuilds both grids, resizes the pattern and updates the scheduler while playing; verify `npm run check` passes and browser test shows resizing preserves active steps inside the range and rounds new steps inactive
- [ ] 3.2 Add the Synth section (waveform select, cutoff slider, 12-pitch note grid) and wire toggling to the pattern; verify `npm run check` passes and browser test shows independent synth cell toggling and polyphonic steps
- [ ] 3.3 Trigger synth notes in the scheduler callback and extend the playhead highlight to synth cells; verify `npm run check` passes and browser test shows playhead highlight on both grids advancing and clearing on Stop

## 4. Verification

- [ ] 4.1 Run the headless browser suite covering existing drum behaviours plus step-count resize, preset adaptation at 8/32, synth toggling, waveform/cutoff readouts and start/stop; verify zero console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
