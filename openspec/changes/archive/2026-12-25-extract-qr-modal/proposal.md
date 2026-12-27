# Proposal

## Why

QR overlay DOM, QR generation and error fallback lived inline in main.ts.

## What Changes

- Add `src/qr-modal.ts` `createQrModal()` with open/close/isOpen; main passes name, meta,
  url and uses qrModal.close on Escape; qrcode-generator import moves to module.

## Capabilities

### New Capabilities

- `extract-qr-modal`: QR modal controller module.

### Modified Capabilities

None.

## Impact

`src/qr-modal.ts`, `src/main.ts`, CHANGELOG. Out of scope: grid render/audio engine.
