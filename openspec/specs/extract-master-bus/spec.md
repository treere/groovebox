# extract-master-bus Specification

## Purpose

Centralize master chain construction so live playback and offline export always share the same gain/duck/EQ/limiter routing.

## Requirements

### Requirement: Shared master bus

`createMasterBus` SHALL build master -> duck -> EQ -> limiter, optionally connect a
MediaStream destination, and be used by both live audio and render.

#### Scenario: Export still non-silent stereo

- **WHEN** WAV export and live record/MIDI tests run
- **THEN** audio output remains valid and master chain behaviour unchanged
