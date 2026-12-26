# Proposal

## Why

Share links are long and hard to move to a phone; a QR code makes opening a session on
another device immediate. Share payloads also encoded default arrays and empty slots,
inflating URLs.

## What Changes

- Add a Show QR button in the Session menu opening a modal with an SVG QR code of the
  current share URL (qrcode-generator, error correction L); if the URL exceeds QR capacity
  show a clear message.
- Optimize share encoding: omit default drum velocity/mix/sound/perf arrays, default line
  fields/arrays, empty slots and empty otherPattern; decode already defaults missing
  fields.
- Add e2e QR modal test.

## Capabilities

### New Capabilities

- `share-qr-code`: QR modal for share links and leaner share encoding.

### Modified Capabilities

None.

## Impact

`src/share.ts`, `src/main.ts`, `src/style.css`, `package.json`, `package-lock.json`,
tests/e2e, README, CHANGELOG, backlog. Out of scope: URL shortener backend, QR styling
options.
