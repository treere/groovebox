# Design

## Context

Duplicate logic in landing.ts/main.ts. See proposal.md.

## Decisions

- Pure helpers accept Storage-like/root/meta for testability; app/landing pass globals.
- Keep inline pre-render script in index.html unchanged for first paint.
- Unit tests fake storage/root/meta; existing landing theme e2e passes.

## Risks / Trade-offs

- [Storage unavailable] → helpers catch; same fallback dark.
