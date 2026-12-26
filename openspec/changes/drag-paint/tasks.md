# Tasks

## 1. Paint infrastructure

- [ ] 1.1 Add paint session state, window pointerup/pointercancel handlers, `beginPaint`, `continuePaint`, `setDrumCell` and `setSynthCell` in `src/main.ts`; verify `npm run check` passes
- [ ] 1.2 Replace per-cell click toggles with pointerdown/pointerenter/click handling in both grids, keeping keyboard activation and touch taps working; verify `npm run check` passes

## 2. Verification

- [ ] 2.1 Browser tests: mouse drag activates a run of drum and synth cells, drag from active cell deactivates cells, single Undo restores the whole stroke, normal clicks still toggle once, touch-type pointerdown does not paint, existing preview/undo/tap tests still pass; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
