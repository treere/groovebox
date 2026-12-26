# Design

## Context

Simple mode hides advanced UI; long sessions can exceed QR L capacity (2953 bytes). See
proposal.md.

## Decisions

- `main.ts`: `simpleMode` from `groovebox/simple-mode`; button in transport group; shell
  class `simple-mode`; CSS hides advanced controls; panel classes `panel-tone/shape/mod/fx`.
- `share.ts`: add `lz-string`; `buildCompressedShareUrl` compresses base64 payload;
  `decodeSessionCompressed`; `sessionFromHash` handles `#z=` and `#p=`.
- QR modal: if normal URL > 2900 chars and compressed shorter, use compressed.
- CSS: mobile `.top-row` mask-image fade at right edge.
- Tests: unit compressed round-trip; e2e Simple toggle/persistence.

## Risks / Trade-offs

- [Compressed link compatibility] → only QR uses `#z=`; normal Share stays `#p=`.
- [Simple mode hides features] → toggle persists and is reversible; title explains.
