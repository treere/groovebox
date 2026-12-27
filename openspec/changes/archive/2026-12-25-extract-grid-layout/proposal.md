# Proposal

## Why

Grid layout math and header/label helpers lived in main.ts and were untested.

## What Changes

- Extract `src/grid-layout.ts`: GridLayoutOptions, stepLabel, applyGridLayout,
  appendStepHeader, noteLengthText; main wraps with current steps/compactGrid; unit tests
  without extra DOM dependency.

## Capabilities

### New Capabilities

- `extract-grid-layout`: grid layout helper module.

### Modified Capabilities

None.

## Impact

`src/grid-layout.ts`, `src/main.ts`, `tests/unit/grid-layout.test.ts`, CHANGELOG. Out of
scope: full grid rendering/event module.
