# Tasks

## 1. Clear notes

- [ ] 1.1 Add `clearNotes(pattern)` to `src/pattern.ts` and the Clear chip next to presets in `src/main.ts` wired with `recordHistory`, `syncAll` and `persist`; verify `npm run check` passes
- [ ] 1.2 Browser test: set drum and synth notes on two lines, press Clear, verify zero active cells (both lines and drums), settings/step count unchanged, storage empty, Undo restores all notes, Redo clears again; verify zero app console errors

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
