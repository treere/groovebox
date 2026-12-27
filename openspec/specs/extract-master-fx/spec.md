# extract-master-fx Specification

## Purpose

Move master FX localStorage parsing/clamping/serialization into a pure tested module while keeping EQ/sidechain behavior unchanged.

## Requirements

### Requirement: Master FX helpers

`parseMasterFx` SHALL default invalid/missing values and clamp EQ to ±12 dB and sidechain
to 0–1; `serializeMasterFx` SHALL clamp and round-trip.

#### Scenario: Clamp and round-trip

- **WHEN** out-of-range EQ/sidechain values are parsed
- **THEN** they clamp and serialize/parse identically
