# Design

## Context

makeSession supports kits/overrides; makeLine lacked chord/LFO spec fields. See
proposal.md.

## Decisions

- LineSpec gains chord, lfoTarget, lfoSync, lfoRate, lfoDepth, applied after createSynthLine.
- Each new song uses 32 steps, tailored kit/sound/mix/echo/reverb; dubstep wobble uses
  lfoTarget cutoff with lfoSync 1/8 depth 0.65; house/jungle/afrobeat use minor chord stabs.
- Regenerate examples with temporary vitest writer; update landing quick links and README.

## Risks / Trade-offs

- [Bundle growth] → still under budget (~38 KB JS gzip).
- [Example sync] → unit test enforces JSON equals build output.
