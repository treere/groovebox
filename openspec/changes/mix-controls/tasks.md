# Tasks

## 1. Model, storage and renderer

- [ ] 1.1 Add `solo` to `SynthLine` and `isLineAudible` helper in `src/pattern.ts`; preserve solo in resize/clone; verify `npm run check` passes
- [ ] 1.2 Add `volume` to `SavedSession`, bump storage to version 4 with solo/volume validation and v3 defaults (solo false, volume 0.8); verify `npm run check` passes
- [ ] 1.3 Use `isLineAudible` and master `volume` in `src/render.ts`; verify `npm run check` passes

## 2. UI and playback

- [ ] 2.1 Add Solo chip, soloed tab styling, `toggleSolo` with history and audibility checks in playback/preview paths; verify `npm run check` passes
- [ ] 2.2 Add Volume slider bound to master gain, readout, persistence and export; fix mobile synth tools wrapping in `src/style.css`; verify `npm run check` passes

## 3. Verification

- [ ] 3.1 Browser tests: solo isolates a line during playback, solo overrides mute, un-solo restores, solo per line and undoable; volume updates master gain, zero volume gives silent WAV, volume/solo survive reload, version 3 payload migrates with defaults; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
