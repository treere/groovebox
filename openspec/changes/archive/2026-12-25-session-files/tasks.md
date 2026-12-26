# Tasks

## 1. Serialization and UI

- [x] 1.1 Add `serializeSession` in `src/storage.ts` and reuse it in `saveSession`; verify `npm run check` passes
- [x] 1.2 Add Export JSON chip, hidden file input, Import chip with feedback, `applySession`, in `src/main.ts`; verify `npm run check` passes
- [x] 1.3 Browser tests: export downloads valid JSON file; import in a fresh context restores full session, disables undo/redo, shows `Imported!`; invalid files show `Import failed` and keep state; v3 file migrates; verify zero app console errors and `npm run check` green
