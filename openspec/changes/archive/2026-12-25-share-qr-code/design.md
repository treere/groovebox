# Design

## Context

Share URL for a default session was ~36 KB due to encoded default arrays and all four
slots; QR capacity at error correction L is 2953 bytes. See proposal.md.

## Decisions

- `share.ts`: encodePattern conditionally includes `dv`, `dm`, `dp`, `dr`, `dh`, `dso`
  and per-line optional fields only when non-default; `encodeSession` omits slots with no
  active drums/notes (`patternHasContent`) and empty otherPattern; decode defaults missing
  fields (line muted/solo optional).
- QR: add `qrcode-generator` runtime dependency; Show QR builds share URL with
  `buildShareUrl`, creates `qrcode(0,'L')`, `addData`, `make`, renders `createSvgTag`
  into `.qr-code`; catches capacity errors and shows a message; modal closes via button,
  backdrop or Escape.
- CSS for `.qr-overlay/.qr-card/.qr-code`; e2e checks SVG visible and note text.

## Risks / Trade-offs

- [QR capacity] → long sessions may still exceed 2953 chars; message points to Copy link.
- [Runtime dependency] → qrcode-generator is small (~20 KB) and MIT; bundle grows ~25 KB.
