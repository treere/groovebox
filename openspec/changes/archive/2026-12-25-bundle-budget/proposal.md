# Proposal

## Why

The bundle has grown with effects/MIDI/presets; a CI size budget prevents silent bloat,
and step-count selection used the action pink instead of the selection violet.

## What Changes

- Add `scripts/check-bundle.mjs` gzip budgets (JS 100 KB, CSS 20 KB) and `npm run size`
  step in CI after build; align step-count active with violet selection tokens.

## Capabilities

### New Capabilities

- `bundle-budget`: CI bundle size budget and selection color consistency.

### Modified Capabilities

None.

## Impact

`scripts/check-bundle.mjs`, `package.json`, `.github/workflows/ci.yml`, `src/style.css`,
CHANGELOG. Out of scope: Lighthouse CI, visual regression for mobile/light theme.
