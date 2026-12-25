# Tasks

## 1. Pattern model with synth lines

- [ ] 1.1 Refactor `Pattern` in `src/pattern.ts` to `lines: SynthLine[]` with `createSynthLine`, `addSynthLine`, `removeSynthLine`, `toggleSynthStep(pattern, lineIndex, pitchIndex, step)` and line-aware `resizePattern`/`emptyPattern`; verify `npm run check` passes
- [ ] 1.2 Update the scheduler callback to trigger every line with its own waveform and cutoff; verify `npm run check` passes and a browser test shows notes from two lines producing oscillators with their own waveform and cutoff values

## 2. Synth line UI

- [ ] 2.1 Add the compact tab bar (`Synth 1`, …, `+ Add`, `Remove`) to the Synth section header, wire add/remove/select and keep `Remove` disabled when only one line exists; verify `npm run check` passes and browser test covers add, switch, edit isolation and remove
- [ ] 2.2 Rebind waveform selector and cutoff slider to the selected line and rebuild only the synth grid on line changes; verify `npm run check` passes and browser test shows controls following tab switches and values kept per line
- [ ] 2.3 Keep step-count resize and presets line-aware; verify `npm run check` passes and browser test shows resizing preserves every line's notes while presets leave lines untouched

## 3. Verification

- [ ] 3.1 Run the headless browser suite covering existing drum/synth behaviours plus multiple lines: add, switch, remove, simultaneous playback, controls per line, resize all lines; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
