# Design

## Context

No onboarding existed; shortcuts overlay at `?` is the natural replay entry point. See
proposal.md.

## Decisions

- `main.ts`: `TOUR_STEPS` selectors/titles/text; fixed `.tour-ring` spotlight with large
  box-shadow dim and fixed `.tour-card` dialog; `positionTourRing` on scroll/resize;
  `finishTour` persists key; auto-start only when key !== '1'; replay button in shortcuts
  actions.
- `style.css`: overlay pointer-events none, ring z-index 70, card 71; mobile bottom card.
- Tests: `test.beforeEach` sets tour-done except the dedicated tour test which removes it
  in a later init script.

## Risks / Trade-offs

- [Tour overlay blocks initial clicks] → pointer-events none except card; 350 ms delay
  and persisted dismissal; tests skip by default.
- [Replay while shortcuts open] → closes shortcuts first.
