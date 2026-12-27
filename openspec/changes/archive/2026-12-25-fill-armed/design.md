# Design

## Context

No fill performance existed; full per-slot fill patterns would require storage v21.
See proposal.md.

## Decisions

- `main.ts`: `fillArmed` from localStorage; button after Simple; active class; in onStep
  callback before synth loop trigger `triggerVoice` extra hits for `step >= steps - 4`
  with 10 ms * fillStep offset and existing drum sound/pan/reverb send.
- E2E checks aria-pressed toggle and persistence.

## Risks / Trade-offs

- [Not exported] → fill is live performance only; out of scope stated.
- [Steps < 4] → threshold max? steps min 8, so last 4 valid.
