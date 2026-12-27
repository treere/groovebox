# landing-theme-toggle Specification

## Purpose

Provide a shared light/dark theme toggle on the landing page so the choice stays consistent with the Groovebox studio.

## Requirements

### Requirement: Landing theme toggle

The landing header SHALL provide a Theme button with aria-pressed; clicking toggles
`data-theme="light"` and localStorage `groovebox/theme`; stored preference SHALL be applied
on load and synced across tabs. The studio Theme button SHALL use the same key.

#### Scenario: Toggle and reload

- **WHEN** Theme is clicked on the landing and the page reloads
- **THEN** the light theme remains active; opening the studio also shows light theme

### Requirement: Light theme accessibility

The landing light theme SHALL pass an axe scan with no serious or critical violations.

#### Scenario: Light axe scan

- **WHEN** axe analyzes the light landing
- **THEN** no serious/critical violations are reported
