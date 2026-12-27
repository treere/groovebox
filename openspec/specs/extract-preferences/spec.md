# extract-preferences Specification

## Purpose

Centralize boolean localStorage preference reads/writes with safe fallbacks and preserve existing keys/behaviour.

## Requirements

### Requirement: Preference flag helpers

`readFlag` SHALL return fallback on missing/error and `value === '1'` otherwise; `writeFlag`
SHALL store '1'/'0' and swallow storage errors.

#### Scenario: Round-trip flag

- **WHEN** a flag is written true/false
- **THEN** reading returns matching boolean independent of fallback
