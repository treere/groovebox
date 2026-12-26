# Design

## Context

Cells are `<button>` elements built in `buildGrids()` with one click listener each that
records history, toggles the boolean, syncs class/aria-pressed, previews on activation and
persists. History snapshots exist (`recordHistory`). See proposal.md.

## Goals / Non-Goals

**Goals:**

- Standard desktop drag-paint with a single history entry per stroke.
- Touch scrolling never broken; no change to keyboard activation.

**Non-Goals:**

- No touch drag paint, no painting across synth tabs (grids rebuild on tab switch), no
  selection rectangles.

## Decisions

**Paint session.** Module state `paintSession: { mode: boolean; painted: Set<string> } |
null`; window `pointerup` / `pointercancel` clears it. `beginPaint(key, mode, apply)` calls
`recordHistory()`, creates the session with the starting key in `painted`, then applies
`mode` to the starting cell. `continuePaint(key, apply)` ignores cells already in
`painted` or when no session exists, records the key and applies `session.mode`.

**Pointer handling per cell (drum and synth).**
- `pointerdown`: ignore `event.pointerType === 'touch'` (touch falls through to the click
  handler) and non-primary buttons. Set `suppressNextClick = true`, compute the cell's
  current state and start a paint with `!state`.
- `pointerenter`: ignore touch or when `(event.buttons & 1) === 0`; call `continuePaint`.
- `click`: if `suppressNextClick` return (a pointer gesture already handled the toggle);
  otherwise this is a keyboard activation or touch tap: `recordHistory()` and set the cell
  to `!state`.
- On window `pointerup` the handler clears the session and resets `suppressNextClick` via
  `setTimeout(0)` so the compatibility click fired right after pointerup is swallowed but
  later keyboard clicks work.

**Cell setters.** `setDrumCell(voice, step, active)` and `setSynthCell(pitch, step, active)`
do the shared work: bail if unchanged, write the boolean, `sync*Cell`, preview when turning
on, `persist()`. `toggleDrumStep`/`toggleSynthStep` remain used elsewhere/tests but cells
now call the setters. `syncDrumCell`/`syncSynthCell` still drive class and `aria-pressed`.

**Touch.** `pointerdown` returns early for touch, so finger drags stay native scroll
gestures; the browser only fires `click` on a tap.

## Risks / Trade-offs

- [Mouse click toggles twice] → pointerdown toggles and sets `suppressNextClick`; click is
  ignored until after the event loop turn following pointerup.
- [Drag paints cells already in the desired state repeatedly] → `painted` set + setter
  no-op on unchanged state.
- [Existing tests using `.click()`] → Playwright mouse click still produces pointerdown +
  pointerup + click; pointerdown handles it and the click is suppressed, preserving
  single-toggle behaviour.
