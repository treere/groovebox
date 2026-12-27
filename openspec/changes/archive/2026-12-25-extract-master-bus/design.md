# Design

## Context

Duplicate code in main ensureAudio and render. See proposal.md.

## Decisions

- `MasterBusOptions` eq/sidechain-agnostic; exact-optional fields allow undefined from
  render options; MediaStream cast to AudioContext only when requested.
- Live destructures master/duck/masterEq/streamDest; render takes master/duck only.
- E2E WAV pan/RMS and record/MIDI tests pass.

## Risks / Trade-offs

- [OfflineAudioContext streamDest] → only created when mediaStream true; live only.
