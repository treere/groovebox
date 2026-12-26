# Tasks

## 1. Repeatable export

- [x] 1.1 Add `repeats` to `renderSessionWav` with nested loop scheduling and duration scaling; verify `npm run check` passes
- [x] 1.2 Add the repetitions selector and pass its value from `exportWav`; verify `npm run check` passes
- [x] 1.3 Browser test: default 1x duration unchanged, 4x duration ~4 loops + tail, file valid with non-zero samples; verify zero app console errors and `npm run check` green
