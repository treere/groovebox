# share-qr-code Specification

## Purpose

Let users scan a share link from another device and keep share URLs compact.

## Requirements

### Requirement: Share QR modal

The Session menu SHALL offer Show QR, opening a modal with an SVG QR code for the current
share URL and a note with the URL length; the modal SHALL close via Close, backdrop click
or Escape. If the URL cannot fit in a QR code, the modal SHALL show an explanatory message
instead of failing.

#### Scenario: Default session QR renders

- **WHEN** the user clicks Show QR on a default session
- **THEN** the modal shows an SVG QR code and a note with the character count

### Requirement: Lean share encoding

Share encoding SHALL omit default drum velocity/mix/sound/performance arrays, default
line fields/arrays, empty slots and empty otherPattern; decoding SHALL restore defaults
for missing fields.

#### Scenario: Empty session link is short

- **WHEN** a default empty session is shared
- **THEN** the URL fits in a QR code (under ~2953 characters) and decodes to the same
  session
