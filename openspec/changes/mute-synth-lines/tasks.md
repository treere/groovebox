# Tasks

## 1. Mute state in model and storage

- [ ] 1.1 Add `muted: boolean` to `SynthLine` (default false in `createSynthLine`, preserved by `resizePattern`) in `src/pattern.ts`; verify `npm run check` passes
- [ ] 1.2 Bump storage to version 2, save `muted`, accept version 1 payloads with lines unmuted, and reject non-boolean `muted`; verify `npm run check` passes

## 2. UI and playback

- [ ] 2.1 Add the Mute chip in the synth tab bar, muted tab styling and `toggleMute` wiring; verify `npm run check` passes and browser test shows the chip state follows the selected line
- [ ] 2.2 Skip muted lines in the scheduler callback while leaving previews audible; verify `npm run check` passes and browser test shows a muted line produces no oscillator during playback while the other line still plays

## 3. Verification

- [ ] 3.1 Browser tests: mute/unmute during playback, per-line isolation, preview works on muted line, mute survives reload, version 1 payload loads unmuted; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
