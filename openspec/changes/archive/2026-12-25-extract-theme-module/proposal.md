# Proposal

## Why

Theme toggling/storage/apply logic was duplicated between landing.ts and main.ts.

## What Changes

- Add `src/theme.ts`: THEME_KEY, Theme, nextTheme, themeFromStorage, saveTheme,
  applyThemeToDocument; landing and app use it; unit tests.

## Capabilities

### New Capabilities

- `extract-theme-module`: shared theme helpers.

### Modified Capabilities

None.

## Impact

`src/theme.ts`, `src/landing.ts`, `src/main.ts`, `tests/unit/theme.test.ts`, CHANGELOG. Out
of scope: grid render/audio engine modules.
