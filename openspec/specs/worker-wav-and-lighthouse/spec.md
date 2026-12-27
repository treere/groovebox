# worker-wav-and-lighthouse Specification

## Purpose

Move WAV buffer encoding off the main thread where supported and run Lighthouse reports against the live site without blocking CI.

## Requirements

### Requirement: Worker WAV encoding

`renderSessionWav` SHALL use a Web Worker to encode PCM when `Worker` is available and
fall back to synchronous `encodeWav` otherwise; output RIFF stays valid.

#### Scenario: WAV export still valid

- **WHEN** WAV is exported in Chromium
- **THEN** parsed RIFF is stereo, non-silent and respects pan

### Requirement: Lighthouse workflow

A non-blocking Lighthouse workflow SHALL run on push to main and manual dispatch for the
landing and app URLs.

#### Scenario: Lighthouse scheduled

- **WHEN** main is pushed
- **THEN** Lighthouse job runs with continue-on-error
