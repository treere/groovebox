# Design

## Context

Swing offset was linear; no micro-timing existed. See proposal.md.

## Decisions

- Deterministic pattern `((step*37+13)%11 - 5)/5` times `stepDuration * 0.04 * swing/100`.
- Add to `stepTime`, Scheduler next time, and render.ts step offset.
- Unit tests for zero, determinism, magnitude and stepTime integration.

## Risks / Trade-offs

- [Slight timing looseness] → max ±4% step at swing 100; zero at swing 0.
