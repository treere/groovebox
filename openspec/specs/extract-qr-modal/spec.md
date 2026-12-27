# extract-qr-modal Specification

## Purpose

Move QR share modal construction and QR rendering into a module while preserving cover, character note and fallback behaviour.

## Requirements

### Requirement: QR modal controller

`createQrModal` SHALL render overlay/card/cover/QR/note/close, close on button/backdrop,
and expose open/close/isOpen.

#### Scenario: QR opens with cover

- **WHEN** Show QR is triggered for a shared session
- **THEN** cover shows session name, QR renders, note shows URL length, backdrop closes
