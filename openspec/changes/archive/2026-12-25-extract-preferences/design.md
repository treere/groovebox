# Design

## Context

Repeated localStorage try/catch blocks. See proposal.md.

## Decisions

- Helpers accept Storage-like objects for unit testing; keys in PREFERENCE_KEYS.
- Main uses readFlag at init and writeFlag in setters.
- Unit tests fake storage.

## Risks / Trade-offs

- [Corrupt stored value] → treated as false (value === '1').
