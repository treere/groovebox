# Proposal

## Why

The studio had light/dark theme switching but the landing page was dark-only, so the
choice was inconsistent when moving between pages.

## What Changes

- Add a Theme button in the landing header; apply stored `groovebox/theme` before paint
  via a small head script; toggle updates `data-theme`, localStorage, aria-pressed and
  meta theme-color; sync across tabs via `storage`.
- Add light-theme landing CSS (variables, cards, CTA, preview shadows).
- Add e2e tests for persistence/sync and light-theme axe scan.

## Capabilities

### New Capabilities

- `landing-theme-toggle`: shared light/dark theme on the landing page.

### Modified Capabilities

None.

## Impact

`index.html`, `src/landing.ts`, `src/landing.css`, tests, README, CHANGELOG. Out of scope:
system-preference auto theme.
