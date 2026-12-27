# Design

## Context

Inline tour globals and event listeners in main. See proposal.md.

## Decisions

- Module owns DOM nodes and listeners; returns start/finish/isOpen; storage handled inside
  module with try/catch.
- Main calls tour.start() in onboarding timeout and tour.finish() on Escape.
- Existing first-run tour e2e passes.

## Risks / Trade-offs

- [Overlay appended at createTour import/order] → created where previous block stood, same
  body end position before QR overlay.
