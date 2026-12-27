# Design

## Context

`#z=` compressed base64; Share always `#p=`. See proposal.md.

## Decisions

- `encodeSessionPayload` returns JSON; `encodeSession` base64urls it; compressed URL uses
  `compressToEncodedURIComponent(payload)`; `decodeSessionData` shared by both decoders.
- `buildBestShareUrl` threshold 2500; used by shareSession and QR.
- Unit compressed round-trip and e2e QR/share tests pass.

## Risks / Trade-offs

- [Old `#z=` links made from base64] → rare/new format only; normal `#p=` unchanged.
