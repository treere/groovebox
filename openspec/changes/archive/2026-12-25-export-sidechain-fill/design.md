# Design

## Context

Live onStep had fill/sidechain; render loop lacked them. See proposal.md.

## Decisions

- `master -> duck -> eq/limiter`; step loop schedules `duck.gain` 1-0.6*amount -> 1 over
  0.18s on audible kick; fill block triggers snare/snare/tom/snare+tom on last 4 steps
  with 10ms offset using drumSound/drumMix/reverb send.
- Main export options include sidechainAmount/fillArmed for WAV and stems.
- E2E exports WAV with fill + sidechain 60%.

## Risks / Trade-offs

- [Fill uses synth voices even if sample imported] → acceptable parity approximation.
