# Design

## Context

No session naming; QR modal minimal. See proposal.md.

## Decisions

- `main.ts`: `sessionName` from localStorage; input in session panel; qrCover DOM before
  qrCode; click handler fills name/meta.
- `style.css`: `.qr-cover` gradient card.
- E2E fills name, opens QR, checks cover and reload persistence.

## Risks / Trade-offs

- [Name not in shared URL] → visual cover only; optional future query param.
