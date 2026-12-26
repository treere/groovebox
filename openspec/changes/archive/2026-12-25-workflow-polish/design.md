# Design

## Context

Slots could only be duplicated to the next slot; sessions only exported/imported as JSON;
no shortcut help; dark theme only. See proposal.md.

## Decisions

- Clipboard: `copiedSlot` state + `groovebox/clipboard` localStorage; paste records
  history, clones pattern, updates slot maps/inputs/scheduler/echo and calls
  `applySlotChanges`.
- Library: `groovebox/library` array of `{name, data}` with serialized session; UI row in
  Session menu (name input, Save, select, Delete); load uses `parseSession` and
  `applySession` with history.
- Shortcuts: overlay appended to body with `hidden`; `?`/button toggles, Esc/backdrop/Close
  hide; keydown handler checks before pad/space handling.
- Theme: `html[data-theme="light"]` CSS variable overrides plus targeted overrides for
  panels/synth steps/ghost states/top row; persisted in `groovebox/theme`; applied before
  render.
- Tests: e2e covers copy/paste, library save/load, shortcuts overlay and theme reload.

## Risks / Trade-offs

- [localStorage quota] → sessions are small JSON; library entries may grow, user can delete.
- [Light theme hardcoded colors] → key surfaces overridden; remaining hardcoded accents
  still readable.
