# share-payload-compression Specification

## Purpose

Make compressed share links smaller and pick the shortest link automatically for Share and QR, while keeping `#p=` decoding compatible.

## Requirements

### Requirement: Raw JSON compressed links

`buildCompressedShareUrl` SHALL compress the raw session JSON payload; decoding SHALL
restore the same session; `buildBestShareUrl` SHALL return normal link under 2500 chars
and shorter of normal/compressed above.

#### Scenario: Compressed round-trip

- **WHEN** a session is encoded with `#z=` and loaded
- **THEN** decoded session matches and compressed link is shorter than base64-compressed
