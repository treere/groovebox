# Design

## Context

Performance note-length row edits selected note; no brush. See proposal.md.

## Decisions

- `noteLengthBrush` initialized from localStorage normalized; `synthLengthSelect` appended
  to synthSection after settings; sync helper.
- `setSynthCell` uses brush when activating from inactive; clearing resets default.
- Selection sync no longer overwrites brush; Performance select edits selected note only.
- E2E covers direct writing, short/long, persistence.

## Risks / Trade-offs

- [Brush differs from selected note value] → selector shows brush; selected note shown in
  Performance panel.
