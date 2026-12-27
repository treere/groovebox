# Proposal

## Why

WAV encoding ran on the main thread and there was no automated Lighthouse report for the
live landing/app.

## What Changes

- Add `src/wav-worker.ts`; `encodeWavAsync` copies channel data to a module Worker, gets
  back the RIFF buffer, and falls back to `encodeWav` when Worker is unavailable.
- Add non-blocking Lighthouse workflow on push/workflow_dispatch for landing and app.

## Capabilities

### New Capabilities

- `worker-wav-and-lighthouse`: worker WAV encoding and Lighthouse reporting.

### Modified Capabilities

None.

## Impact

`src/wav-worker.ts`, `src/render.ts`, `.github/workflows/lighthouse.yml`, CHANGELOG. Out
of scope: rendering audio itself in a worker (OfflineAudioContext unavailable there).
