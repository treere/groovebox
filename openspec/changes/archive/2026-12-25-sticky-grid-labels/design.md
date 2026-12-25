# Design

## Context

Each grid is a CSS grid inside `.grid-scroll` (`overflow-x: auto`). Row labels are the
first item of every row; `.row-label.row-preview` is a reset `<button>` from the preview
feature.

## Goals / Non-Goals

**Goals:**

- Zero JavaScript: sticky positioning on the label cell.

**Non-Goals:**

- No sticky header row, no horizontal scroll hint, no changes to the grid template.

## Decisions

`position: sticky; left: 0; z-index: 2; background: var(--panel);` on `.row-label`
(and the same sticky/background on `.corner`) inside `.grid`. The panel background is the
same color as the surrounding card, so scrolled cells disappear cleanly beneath the label
column; a small `padding-right` keeps the text off the first visible cell. Because the
label is inside the same grid container as the cells and `.grid` has a `min-width` wider
than the viewport, sticky resolves against the scrollport of `.grid-scroll`.

## Risks / Trade-offs

- [Sticky grid items can behave inconsistently in older engines] → evergreen browsers
  support grid-item sticky; verified in headless Chromium by scrolling and measuring the
  label's bounding box relative to the scroll container.
- [Label background could hide focus outlines] → preview labels keep hover color; add
  `background: var(--panel)` only, no clipping of focus ring.
