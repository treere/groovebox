# Proposal

## Why

The first-run tour overlay, positioning and step navigation occupied ~200 lines inside
main.ts.

## What Changes

- Add `src/tour.ts` exporting TOUR_STORAGE_KEY, TourController and createTour(); main uses
  controller start/finish/isOpen; remove inline tour DOM/logic.

## Capabilities

### New Capabilities

- `extract-tour-module`: tour controller module.

### Modified Capabilities

None.

## Impact

`src/tour.ts`, `src/main.ts`, CHANGELOG. Out of scope: tour step content changes, grid
render/audio engine.
