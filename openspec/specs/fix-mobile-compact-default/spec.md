# fix-mobile-compact-default Specification

## Purpose

Keep the compact 8x2 drum grid enabled by default on narrow viewports when the user has not saved a compact-grid preference.

## Requirements

### Requirement: Mobile compact default

When no compact-grid preference is stored, compactGrid SHALL be true on viewports ≤700px
and false otherwise; stored '1'/'0' SHALL win.

#### Scenario: Fresh mobile load

- **WHEN** app loads at 390×844 with empty localStorage
- **THEN** compact grid is active and mobile layout e2e tests pass
