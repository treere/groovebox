# Design

## Context

Text-only header; Simple mode already covers hiding advanced controls. See proposal.md.

## Decisions

- Add `undo-button`/`redo-button` classes; CSS `::before` glyphs per class.
- Verify mobile layout, record/MIDI and axe tests.

## Risks / Trade-offs

- [Pseudo content announced by screen readers] → short symbols; labels remain text.
