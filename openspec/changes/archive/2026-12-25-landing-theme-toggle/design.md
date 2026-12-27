# Design

## Context

Landing CSS only had dark variables; app already persisted `groovebox/theme`. See
proposal.md.

## Decisions

- `index.html`: inline head script applies stored theme pre-paint; Theme button in nav.
- `landing.ts`: toggle writes data-theme/localStorage/aria-pressed/meta theme-color;
  `storage` listener syncs other tabs.
- `landing.css`: `.theme-toggle`, `:root[data-theme="light"]` variables and overrides for
  cards/CTA/preview/demo pressed state.
- Tests: e2e persistence/sync with app; axe light landing scan.

## Risks / Trade-offs

- [Flash on first paint] → inline head script applies theme before CSS paint.
