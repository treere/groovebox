# mobile-inline-menus Specification

## Purpose

Keep every menu and mixer usable inside a phone viewport without overlay cropping.

## Requirements

### Requirement: Inline mobile menus

At ≤700 px all `details.menu` except `.session-menu` SHALL open with `position: static`
panels, full width in the page flow; opening one menu SHALL close the others. Session panel
SHALL remain within the viewport (x ≥ 0, right ≤ 390 at 390 px).

#### Scenario: Open Mix on phone

- **WHEN** Mix is opened at 390×844
- **THEN** its panel is inline full-width and inside the viewport; opening Sound closes Mix
