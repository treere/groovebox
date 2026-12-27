# extract-session-library Specification

## Purpose

Move saved-session library parsing, serialization and list operations out of main.ts into a pure tested module.

## Requirements

### Requirement: Pure library helpers

`parseLibrary` SHALL return only valid `{name, data}` entries and handle invalid JSON;
upsert SHALL replace same-name entries; remove SHALL drop by name.

#### Scenario: Round-trip and filter

- **WHEN** library entries are serialized and parsed
- **THEN** valid entries round-trip and malformed items are dropped
