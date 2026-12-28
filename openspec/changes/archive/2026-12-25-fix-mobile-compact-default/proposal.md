# Proposal

## Why

After preference extraction, compactGrid defaulted to false without a stored preference,
breaking the mobile default compact grid and three mobile e2e tests.

## What Changes

- Restore default compactGrid = window.innerWidth <= 700 when no stored pref exists
  (readFlag only for stored '1'/'0'), with try/catch fallback.

## Capabilities

### New Capabilities

- `fix-mobile-compact-default`: restore mobile compact grid default.

### Modified Capabilities

None.

## Impact

`src/main.ts`, CHANGELOG. Out of scope: other preferences.
