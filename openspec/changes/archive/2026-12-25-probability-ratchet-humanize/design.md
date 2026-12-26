# Design

## Context

Steps were boolean + velocity; playback/render triggered once per active step. See
proposal.md.

## Decisions

- Model: drum arrays per voice and line arrays per pitch; defaults 100/1/0; resize/clone/
  duplicate copy; storage v16 parses/clamps; share encodes `dp/dr/dh` and `lp/lr/lh`.
- `performance.ts`: `stepTriggers(probability)`, `ratchetOffsets(ratchet, stepDuration)`
  (evenly spaced), `humanizeOffset(humanize)` (±20 ms scaled).
- Playback: live/render drum loops check probability, loop ratchet offsets and add
  humanize offset; `triggerLineStep` applies probability/ratchet/humanize per pitch hit
  (arp spacing preserved).
- UI: Perf `details.menu` in Drums tools with three ranges and outputs; `perfBrush` state
  applied in `setDrumCell`/`setSynthCell` on activation, reset on deactivation.
- Tests: unit performance helpers, storage/share round-trip/defaults, e2e brush persistence.

## Risks / Trade-offs

- [Randomness in export] → probability/humanize use Math.random; deterministic when
  probability 100/humanize 0 (defaults).
- [Storage/share size] → arrays add size; share still compact JSON/base64.
