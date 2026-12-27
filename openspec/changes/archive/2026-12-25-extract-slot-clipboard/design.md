# Design

## Context

Inline JSON parsing/stringify for `groovebox/clipboard`. See proposal.md.

## Decisions

- Module with CLIPBOARD_KEY and parse/serialize functions; main keeps try/catch around
  localStorage read.
- Unit tests reject invalid payloads and round-trip a slot.

## Risks / Trade-offs

- [Legacy clipboard payload] → same JSON shape retained.
