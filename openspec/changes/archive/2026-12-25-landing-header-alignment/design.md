# Design

## Context

`.landing-nav` stretched links to button height with default stretch alignment; text
baselines diverged and the nav overflowed 390 px; three CTAs stacked awkwardly. See
proposal.md.

## Decisions

- `.landing-nav { align-items: center }`; links and Theme button inline-flex centered with
  min-height 32 px (40 px mobile); Theme becomes transparent ghost with border on
  hover/pressed.
- Header/nav wrap on ≤560 px; `.hero-demos` margin 16 px, links `white-space: nowrap`,
  Browse examples link separated.
- Remove third CTA button; light preview shadow reduced.
- E2E checks overflow and nav center spread ≤2 px at 390 px.

## Risks / Trade-offs

- [Header wraps on very narrow phones] → intentional; avoids clipping.
- [Example line longer] → wraps only between links thanks to nowrap.
