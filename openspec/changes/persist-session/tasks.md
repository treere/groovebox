# Tasks

## 1. Storage module

- [ ] 1.1 Add `src/storage.ts` with `SavedSession`, `saveSession`, `loadSession` and strict `parseSession` validation covering steps, tempo, swing, drums, synth lines and active line; verify `npm run check` passes
- [ ] 1.2 Add a browser test that malformed JSON and invalid payloads load defaults with no console errors, and that absent storage writes nothing until the first change

## 2. Wire persistence into the app

- [ ] 2.1 Initialize state and tempo/swing controls from `loadSession()` before first render and call `persist()` after every mutating handler (cells, preset, steps, line select/add/remove, waveform, cutoff, tempo, swing); verify `npm run check` passes
- [ ] 2.2 Browser test: toggle drum and synth notes, change waveform/cutoff, add a second line with its own note, change steps/tempo/swing, reload and verify the complete session is restored including selected line

## 3. Verification

- [ ] 3.1 Run headless browser tests for reload restore, corrupt-storage fallback and existing drum/synth/preview behaviours; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
