# Tasks

## 1. Shared playback toggle and keydown listener

- [ ] 1.1 Extract `togglePlayback()` in `src/main.ts`, bind the Play button and add the window keydown listener with Space handling, repeat guard and form-field exclusions; verify `npm run check` passes
- [ ] 1.2 Add the Play button tooltip and `aria-keyshortcuts="Space"`; verify `npm run check` passes and browser test confirms the attributes

## 2. Verification

- [ ] 2.1 Browser test: Space starts and stops playback (audio unlocks on keyboard), Space does not scroll, focused cell button is not toggled, Space inside a slider/select changes nothing, held-key repeat toggles once; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
