# Design

## Context

Cells appended directly to attached grids. See proposal.md.

## Decisions

- Create `drumFragment`/`synthFragment` after headers; replace per-cell grid appends with
  fragment appends; append fragments after loops before syncAll.
- Existing visual regression and slot tests confirm rendering.

## Risks / Trade-offs

- [Ordering] → fragments append in loop order; verified snapshots.
