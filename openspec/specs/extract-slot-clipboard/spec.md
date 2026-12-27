# extract-slot-clipboard Specification

## Purpose

Move copied-slot clipboard parsing/serialization out of main.ts into a pure tested module while keeping copy/paste behaviour unchanged.

## Requirements

### Requirement: Pure clipboard helpers

`parseCopiedSlot` SHALL reject missing/invalid payloads and return `{pattern, steps, bpm}`;
`serializeCopiedSlot` SHALL round-trip it via JSON.

#### Scenario: Clipboard round-trip

- **WHEN** a copied slot is serialized and parsed
- **THEN** pattern, steps and bpm match
