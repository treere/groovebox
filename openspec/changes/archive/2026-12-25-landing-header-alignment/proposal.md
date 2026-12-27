# Proposal

## Why

Adding the Theme button made the landing header nav links look misaligned and clipped on
mobile; the hero also had three competing CTAs and cramped example links.

## What Changes

- Center-align nav items/Theme button on a shared row; make Theme a compact ghost control.
- Wrap header/nav on ≤560 px, keep 40 px tap targets, no horizontal overflow.
- Simplify hero to two CTAs (Open Groovebox, Play demo) and move examples to a spaced
  "Jump in" line with Browse examples; prevent link wrapping mid-name.
- Soften light-theme preview shadow; add mobile header alignment/overflow e2e test.

## Capabilities

### New Capabilities

- `landing-header-alignment`: aligned responsive landing header and cleaner hero CTA row.

### Modified Capabilities

None.

## Impact

`index.html`, `src/landing.css`, `tests/e2e/app.spec.ts`, CHANGELOG. Out of scope: hero
copy rewrite and mobile-specific preview image.
