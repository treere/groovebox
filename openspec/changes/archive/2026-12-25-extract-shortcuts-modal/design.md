# Design

## Context

Inline overlay/button code in main. See proposal.md.

## Decisions

- Module owns overlay DOM and list; callback closes first; main calls toggle/close/isOpen.
- Tour created before modal so replay callback can call tour.start().
- Existing shortcuts/axe e2e pass.

## Risks / Trade-offs

- [Initialization order] → modal instantiated after tour; keydown handlers fire post-init.
