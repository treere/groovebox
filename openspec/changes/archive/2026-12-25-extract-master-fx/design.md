# Design

## Context

Inline JSON parse with manual typeof checks. See proposal.md.

## Decisions

- Module with default/clamp helpers; main initializes eq/sidechain from parseMasterFx and
  saves via serializeMasterFx.
- Unit tests missing/invalid and clamp round-trip.

## Risks / Trade-offs

- [Previous saved keys] → same key and JSON shape retained.
