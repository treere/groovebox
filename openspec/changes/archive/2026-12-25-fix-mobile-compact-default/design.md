# Design

## Context

readFlag fallback false lost viewport default. See proposal.md.

## Decisions

- Read raw localStorage; null → innerWidth <= 700; else readFlag; fallback viewport rule.
- Verified three mobile e2e tests.

## Risks / Trade-offs

- [None].
