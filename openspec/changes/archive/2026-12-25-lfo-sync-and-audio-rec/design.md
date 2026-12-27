# Design

## Context

LFO rate only Hz; no live capture node. See proposal.md.

## Decisions

- `pattern.ts`: `LfoSync` type, `LFO_SYNC_OPTIONS`, optional `lfoSync`; copied in
  clone/resize/duplicate.
- `storage.ts`/`share.ts`: parse/encode optional `lfoSync` (`lfs`), default off.
- `synth-playback.ts`: `lfoRateForSync(sync, bpm, fallback)` exported, applied to params.
- `main.ts`: Mod select, disable rate while synced; AudioState `streamDest` from limiter
  (after EQ/limiter); Rec audio button uses MediaRecorder.
- Tests: unit mapping; e2e sync persistence + download.

## Risks / Trade-offs

- [WebM support varies by browser] → button disables with message if MediaRecorder missing.
- [Recording includes nothing when silent] → user arms Play; recording captures master.
