# Tasks

## 1. Tap tempo control

- [ ] 1.1 Add the Tap button to the Tempo group and tap timestamp logic in `src/main.ts` with averaging, clamp, scheduler update and persist; verify `npm run check` passes
- [ ] 1.2 Style the Tap chip in `src/style.css`; verify `npm run check` passes

## 2. Verification

- [ ] 2.1 Browser test with controlled clock: single tap leaves tempo unchanged, two taps 500 ms apart give 120 BPM, 400 ms intervals give 150 BPM, fast taps clamp to 240 BPM, pause >2 s restarts measurement, tempo persists after reload; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
