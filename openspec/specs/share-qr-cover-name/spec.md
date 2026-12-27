# share-qr-cover-name Specification

## Purpose

Let users name their session and show that name with tempo/step metadata as a small cover above the share QR code.

## Requirements

### Requirement: Session name and QR cover

Session menu SHALL include a Session name input persisted in localStorage; Show QR SHALL
render a cover with the name (or "Groovebox session") and current BPM/steps.

#### Scenario: Name on QR

- **WHEN** Session name is "Friday Sketch" and Show QR is opened
- **THEN** the QR cover contains the name and BPM; reload keeps the input value
