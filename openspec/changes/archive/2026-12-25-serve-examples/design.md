# Design

## Context

Vite serves only `public/` at the site root; repo-root `examples/` was not copied to `dist`.
See proposal.md.

## Decisions

- Move the four files with `git mv` into `public/examples/`; Vite copies them to
  `dist/examples/`.
- Update README links and add Playwright request test checking status 200 and version 13.

## Risks / Trade-offs

- [Duplicate location concept] → `public/examples/` is now the single canonical location.
