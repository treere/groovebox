# Tasks

## 1. Offline render and WAV encoder

- [ ] 1.1 Add `src/render.ts` with `renderSessionWav` (OfflineAudioContext, loops drum and unmuted synth lines with octave/decay, tail) and `encodeWav` (16-bit stereo PCM RIFF/WAVE); verify `npm run check` passes

## 2. UI wiring

- [ ] 2.1 Add the Export WAV chip and download handler in `src/main.ts` with busy state and pattern snapshot; verify `npm run check` passes

## 3. Verification

- [ ] 3.1 Browser tests with download capture: file named `drum-machine-loop.wav` with valid RIFF/WAVE header, 44.1 kHz stereo 16-bit, non-zero samples; duration follows step count and tempo; muted synth line does not change the rendered audio; export during playback keeps transport running; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
