# Tasks

## 1. Demo songs and examples

- [x] 1.1 Add `src/demo-songs.ts` with four songs and `buildDemoSession`; verify `npm run check` passes
- [x] 1.2 Add Song dropdown in toolbar and `applySession(session, resetHistory)` support for undoable song loads; verify `npm run check` passes
- [x] 1.3 Generate `examples/<id>.json` per song from the loaded session; verify each file imports via Session → Import
- [x] 1.4 Browser tests: load Neon Drive (32 steps, 3 lines, undo restores), load other songs, dropdown resets, examples import; verify zero app console errors and `npm run check` green

## 2. Documentation

- [x] 2.1 Write `README.md` covering features, quick start, interface guide, shortcuts, synth controls, demo songs, session/share formats, architecture and OpenSpec workflow; verify links/paths
