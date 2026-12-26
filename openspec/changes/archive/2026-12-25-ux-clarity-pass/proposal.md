# Proposal

## Why

Dogfooding showed a feature-rich app whose UX is held back by ambiguous labels, dense
toolbar controls, tiny mobile targets, unclear grid colors and QR failures on demo songs.

## What Changes

- Rename ambiguous labels (Song mode, Performance, Line options, Load example…, Preset,
  CC Learn, Bar (16)/Half-bar (8)) and add tooltips; add a grid legend for active/ghost/beat.
- Disable LFO rate/depth controls when LFO target is Off.
- Raise mobile touch targets to 44 px (compact cells, buttons, selects) and tighten mobile
  padding/gaps.
- Add direct demo links (Trap Night, Neon Drive, Acid Warehouse) to the landing hero.
- Deduplicate active-slot payload in share encoding so demo songs fit in QR codes.

## Capabilities

### New Capabilities

- `ux-clarity-pass`: clearer labels, legend, disabled states, mobile targets and QR fit.

### Modified Capabilities

None.

## Impact

`src/main.ts`, `src/recording.ts`, `src/share.ts`, `src/style.css`, `index.html`, tests,
README, CHANGELOG. Out of scope: Simple/Advanced mode, URL shortener backend.
