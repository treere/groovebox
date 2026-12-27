# Design

## Context

`addSynthRange` input called `options.apply` (often persisting) and then `persist()`, and
some apply closures also persisted. See proposal.md.

## Decisions

- `persistTimer` + `schedulePersist` (leading guard, setTimeout 120) and `flushPersist`;
  addSynthRange input calls schedulePersist; change resets gesture and flushes.
- Flush listeners on pagehide and document visibilitychange hidden.
- Existing immediate persist remains for clicks/selects; tests verify reload persistence.

## Risks / Trade-offs

- [Crash before debounce] → 120 ms window; change/pagehide flush covers normal flows.
