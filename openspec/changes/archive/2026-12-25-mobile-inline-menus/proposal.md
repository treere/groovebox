# Proposal

## Why

On phones, dropdown panels (Mix, Sound, Samples, Performance, Song, Session) were absolute
overlays wider than the viewport, so mixers went off-screen and hid content.

## What Changes

- On ≤700 px, non-session menu panels open inline in the page flow as full-width
  accordions under their trigger; only one menu opens at a time.
- Session panel stays a viewport-fitted panel below the header; remove backdrop-filter/mask
  from mobile top-row so fixed positioning is relative to the viewport.
- Compact mix/sound grid columns for narrow screens; e2e test checks every menu panel fits
  horizontally.

## Capabilities

### New Capabilities

- `mobile-inline-menus`: inline mobile menus and viewport-safe session panel.

### Modified Capabilities

None.

## Impact

`src/style.css`, `src/main.ts`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: desktop
dropdown behaviour.
