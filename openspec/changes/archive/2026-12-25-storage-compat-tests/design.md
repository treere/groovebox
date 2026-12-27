# Design

## Context

Existing storage.test covers round-trips; see proposal.md.

## Decisions

- New test file loops a list of bad payloads asserting no throw/null; tests volume clamp
  and serialize version.
- No production code change required; 23 unit files / 60 tests pass.

## Risks / Trade-offs

- [Per-version fixtures] → not covered; future migration tests can extend this file.
