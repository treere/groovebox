# Proposal

## Why

Visual regression only covered the desktop dark slot bar; mobile grid and light theme had
no screenshot guard.

## What Changes

- Add Playwright screenshot baselines for the 390×844 compact drum grid and for the slot
  bar in light theme (tolerance 3%/2%).

## Capabilities

### New Capabilities

- `visual-regression-mobile-light`: mobile and light-theme visual baselines.

### Modified Capabilities

None.

## Impact

`tests/e2e/app.spec.ts`, new snapshot PNGs, CHANGELOG. Out of scope: full-page screenshots
and Web Worker export.
