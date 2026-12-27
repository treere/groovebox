# storage-compat-tests Specification

## Purpose

Ensure parseSession rejects invalid payloads without throwing and clamps/retains defaults for valid sessions.

## Requirements

### Requirement: Safe parsing of bad storage

`parseSession` SHALL return null (never throw) for malformed, unsupported-version, invalid
step, non-finite bpm/swing or invalid volume payloads; serialized sessions SHALL include
current STORAGE_VERSION.

#### Scenario: Corrupt storage payload

- **WHEN** parseSession receives garbage or bad numbers
- **THEN** it returns null without throwing
