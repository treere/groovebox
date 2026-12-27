# extract-user-presets Specification

## Purpose

Move user preset parsing, serialization, capture and application out of main.ts into a tested pure module while keeping UI behaviour unchanged.

## Requirements

### Requirement: Pure user preset helpers

`parseUserPresets` SHALL filter invalid entries and handle bad JSON; `captureLinePreset`
SHALL return only synth sound fields; `applyUserPreset` SHALL copy data onto a line.

#### Scenario: Preset round-trip

- **WHEN** presets are serialized and parsed
- **THEN** valid presets round-trip and invalid entries are dropped
