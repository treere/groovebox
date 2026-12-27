# Design

## Context

Inline overlay and qrcode usage in main. See proposal.md.

## Decisions

- Module owns DOM and qrcode import; `open({name, meta, url})` fills cover and code.
- Main computes URL/meta, opens modal, closes via Escape.
- E2E QR and session-name tests pass.

## Risks / Trade-offs

- [Overlay appended later in DOM] → same body position before offline pill; styling
  unaffected.
