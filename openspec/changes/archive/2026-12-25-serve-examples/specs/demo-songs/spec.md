# Spec Delta

## ADDED Requirements

### Requirement: Example JSON files served by the frontend

The four example session JSON files SHALL be served at `./examples/<name>.json` in the
production build and SHALL parse as the current storage version.

#### Scenario: Trap Night JSON is downloadable

- **WHEN** the frontend requests `/examples/trap-night.json`
- **THEN** it returns HTTP 200 with a valid session JSON
