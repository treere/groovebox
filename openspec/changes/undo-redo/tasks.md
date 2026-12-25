# Tasks

## 1. Snapshot and history core

- [ ] 1.1 Add `clonePattern` to `src/pattern.ts`; verify `npm run check` passes
- [ ] 1.2 Add undo/redo stacks, `recordHistory`, `undo`, `redo`, `restoreSnapshot` in `src/main.ts` and record before every note-level edit; verify `npm run check` passes

## 2. Controls and shortcuts

- [ ] 2.1 Add Undo/Redo buttons with disabled state and chip styling; verify `npm run check` passes and browser test shows enable/disable transitions
- [ ] 2.2 Add Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y handling outside form fields; verify `npm run check` passes and browser test covers keyboard undo/redo and form-field exclusion

## 3. Verification

- [ ] 3.1 Browser tests: undo/redo cell toggle, step count change, preset load, line add/remove, mute toggle, persistence after undo, redo stack cleared by new edit, history limit 50; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync delta specs into `openspec/specs/` and archive the change.
