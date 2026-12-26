# Design

## Context

`makeSession` accepted drums, velocity, echo and reverb only; lines had no filterType or
delaySend in LineSpec. See proposal.md.

## Decisions

- `LineSpec` gains `filterType` and `delaySend`; `makeLine` forwards them to
  `createSynthLine`.
- `makeSession` gains `kit` (looked up in `DRUM_KITS`) and `drumOverrides` merged per voice
  after the kit; each song call appends kit/overrides.
- Per-song choices: Neon Drive 909 + kick/snare/hat shaping, bandpass arp lead with delay
  0.85, pad delay 0.4; Boom Bap Lo-fi + bandpass keys delay 0.55; Acid 909 + highpass
  stabs delay 0.7; Trap Night 808 + bandpass bell with vibrato/filterEnvelope delay 0.9
  and dry sub bass delay 0.
- Unit test asserts kick differs from neutral, a non-lowpass line and delaySend != 1 for
  every song; examples regenerated with test-songs.

## Risks / Trade-offs

- [Existing users' imported old examples] → old JSON v13 without dso/ft still parse with
  neutral defaults.
