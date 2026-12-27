# Proposal

## Why

Compressed `#z=` links compressed the base64 payload, wasting space; and Share always
copied `#p=` even for long sessions that fit better compressed.

## What Changes

- Split `encodeSessionPayload` (raw JSON) from base64 `encodeSession`; `#z=` compresses
  raw JSON; `decodeSessionCompressed` parses JSON directly into `decodeSessionData`.
- Add `buildBestShareUrl` (normal ≤2500 chars, otherwise shorter of normal/compressed) and
  use it for Share and QR.

## Capabilities

### New Capabilities

- `share-payload-compression`: raw-JSON `#z=` compression and auto best link.

### Modified Capabilities

None.

## Impact

`src/share.ts`, `src/main.ts`, tests, CHANGELOG. Out of scope: custom domain/URL shortener
backend.
