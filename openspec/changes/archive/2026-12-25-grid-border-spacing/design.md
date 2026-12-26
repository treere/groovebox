# Design

## Context

Mobile override set `.grid.compact { gap: 2px; }`; with 1 px borders and rounded corners
the borders appeared to touch/overlap. See proposal.md.

## Decisions

- Change mobile `.grid.compact` gap to 4 px; keep 44 px height; width becomes ~41 px,
  still ≥36 px and no overflow.

## Risks / Trade-offs

- [Slightly narrower cells] → width ~41 px, height 44 px; touch target height preserved.
