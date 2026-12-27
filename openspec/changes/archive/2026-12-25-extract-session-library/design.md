# Design

## Context

Inline readLibrary/writeLibrary and interface in main. See proposal.md.

## Decisions

- Pure module with LIBRARY_KEY and parse/serialize/upsert/remove.
- Main readLibrary catches storage errors and delegates parse; writeLibrary delegates
  serialize.
- Unit tests cover parsing, filtering, upsert/remove and round-trip.

## Risks / Trade-offs

- [Storage access errors] → main keeps try/catch wrapper.
