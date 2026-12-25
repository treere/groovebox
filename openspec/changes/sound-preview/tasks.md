# Tasks

## 1. Preview helper and cell activation

- [ ] 1.1 Add `previewDrum`/`previewSynth` helpers in `src/main.ts` reusing `ensureAudio`, `triggerVoice` and `triggerSynth` at `currentTime + 0.01`; verify `npm run check` passes
- [ ] 1.2 Hook cell activation in both grids: activating previews, deactivating is silent, playing transport unaffected; verify `npm run check` passes and browser test shows one-shot nodes only on activation

## 2. Row label previews

- [ ] 2.1 Make drum row labels and synth pitch labels preview buttons with matching hover affordance; verify `npm run check` passes and browser test shows label clicks produce the expected voice/pitch without changing steps

## 3. Verification

- [ ] 3.1 Run the headless browser suite: preview before first Play unlocks audio, drum and synth activation previews, deactivation silent, pitch label preview uses B4 frequency and selected line waveform/cutoff, preview during playback keeps transport running; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
