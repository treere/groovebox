# extract-theme-module Specification

## Purpose

Share one tested theme implementation between landing and studio, preserving localStorage sync and meta theme-color updates.

## Requirements

### Requirement: Shared theme helpers

`themeFromStorage`/`saveTheme` SHALL persist light/dark under `groovebox/theme`;
`applyThemeToDocument` SHALL set/unset `data-theme` and theme-color meta; `nextTheme` SHALL
toggle.

#### Scenario: Toggle persists and syncs

- **WHEN** theme is toggled on landing
- **THEN** aria-pressed, meta theme-color and localStorage update, and app syncs
