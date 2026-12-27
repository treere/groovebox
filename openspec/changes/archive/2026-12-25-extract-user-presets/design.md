# Design

## Context

Inline closures in renderLineTabs handled localStorage and field mapping. See
proposal.md.

## Decisions

- Module exports USER_PRESET_KEY, parseUserPresets(raw), serializeUserPresets,
  captureLinePreset (including lfoSync default 'off'), applyUserPreset.
- Main keeps UI/list rendering, delegates parse/serialize/capture/apply.
- Unit tests cover parse/filter/capture/apply; e2e preset test unchanged.

## Risks / Trade-offs

- [LocalStorage unavailable] → main catches read errors; write still same as before.
