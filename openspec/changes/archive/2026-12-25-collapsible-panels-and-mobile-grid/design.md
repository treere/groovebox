# Design

## Context

`makeParamPanel` returned a static div; drum grid used `84px repeat(steps, ...)` and
horizontal scroll. See proposal.md.

## Decisions

- `ui.ts`: title becomes a `<button class="param-title" aria-expanded>`; click toggles
  `.collapsed` on the panel; CSS hides `.param-grid` when collapsed and flips `▾/▸`.
- Main: `compactGrid` state loaded from `groovebox/compact-grid` or defaults true when
  `matchMedia('(max-width: 700px)')`; 8×2 button in Drums tools toggles/persists and calls
  `buildGrids`.
- `applyGridLayout`: compact drum grid uses `repeat(8, minmax(0, 1fr))`, minWidth 0 and
  `.compact` class; `appendStepHeader` renders 8 step numbers; CSS makes `.row-label`
  span all columns and cells 36 px high; `drumScrollHint.hidden = compactGrid`.
- Tests: mobile e2e checks default compact, toggle restores 40 px + hint; collapse e2e.

## Risks / Trade-offs

- [Compact cells smaller than 40 px] → 36 px height, full-width labels; wide mode remains
  available via toggle.
- [Collapse state not persisted] → per-session toggle; can be added later.
