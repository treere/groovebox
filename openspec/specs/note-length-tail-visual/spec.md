# note-length-tail-visual Specification

## Purpose

Make synth note duration readable at a glance with a duration bar and sustained tail cells instead of tiny numbers.

## Requirements

### Requirement: Duration bar and tail cells

Active synth cells SHALL show a bottom bar (50% width for ½ step, full for ≥1); cells covered
by a preceding longer note SHALL get `note-tail`, with the last covered cell
`note-tail-last`; data-note-length and aria labels SHALL remain.

#### Scenario: Four-step note spans four cells

- **WHEN** a 4-step note starts at step 1
- **THEN** steps 2–4 have note-tail, step 4 is note-tail-last, step 5 is not, and no
  numeric badge text is displayed
