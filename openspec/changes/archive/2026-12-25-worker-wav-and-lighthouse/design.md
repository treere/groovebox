# Design

## Context

encodeWav synchronous; no Lighthouse workflow. See proposal.md.

## Decisions

- Worker receives `{channels, sampleRate}` with transferables; builds WAV bytes; replies
  ArrayBuffer. `encodeWavAsync` wraps Blob and terminates worker; catch falls back.
- Existing node unit tests use sync fallback; e2e verifies browser worker path output.
- Lighthouse uses treosh/lighthouse-ci-action@v12, uploadArtifacts, temporary storage,
  continue-on-error true.

## Risks / Trade-offs

- [Worker unavailable] → fallback preserves behaviour.
- [Lighthouse external action] → job non-blocking so CI stays green.
