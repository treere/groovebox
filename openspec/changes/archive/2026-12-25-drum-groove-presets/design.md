# Design

## Context

PRESETS in pattern.ts drives existing drumPresetSelect. See proposal.md.

## Decisions

- Add 16-char notation rows per voice; fitRow repeats/truncates to steps automatically.
- Unit test checks unique ids, 16-char rows, 32-step expansion and kick presence.
- No UI changes; existing select/persist/undo path applies presets.

## Risks / Trade-offs

- [Kit and groove selected separately] → user can mix any kit with any groove; intentional.
