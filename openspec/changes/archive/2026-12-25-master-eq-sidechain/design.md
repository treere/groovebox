# Design

## Context

Master chain was `master -> compressor -> destination`; no EQ/duck. See proposal.md.

## Decisions

- `synth-bus.ts`: `createMasterEq(ctx, input, {lowDb, midDb, highDb})` with lowshelf/
  peaking/highshelf; main chain `master -> duck -> masterEq -> limiter`.
- `updateMasterAudio` updates filter gains live; `duck.gain` scheduled in scheduler onStep
  when kick row has a step and sidechain > 0.
- `render.ts` adds eqLow/Mid/High options and inserts EQ before limiter.
- localStorage `groovebox/master-fx` stores `{eqLow, eqMid, eqHigh, sidechain}`.
- FX panel adds four range controls; `syncEchoControls` syncs them.

## Risks / Trade-offs

- [Sidechain live only] → exported WAV currently includes EQ but not ducking; documented.
- [Duck affects kick] → brief global pump; acceptable for simple sidechain.
