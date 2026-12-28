# Design

## Context

DRUM_KITS currently has 3 machine kits; select lists all DRUM_KITS automatically. See
proposal.md.

## Decisions

- New kits defined via base() overrides: kick/snare/clap/hats/tom/rim/cowbell tuned per
  style within existing UI ranges (tune -6..4, decay .45..2.4, tone .2..0.9).
- No new UI: existing Drum kit select exposes them; persistence/undo already bound.
- Unit tests enforce unique ids, apply success and bounds.

## Risks / Trade-offs

- [Synthetic engine limits realism] → stylized timbres, not sampled acoustic kits.
- [Groove not included] → kits change sound only; style patterns remain manual/demo songs.
