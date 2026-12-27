# mobile-curated-pass Specification

## Purpose

Make the landing preview legible on phones and keep the mobile synth section compact with a single open panel.

## Requirements

### Requirement: Mobile hero preview

At ≤560 px the landing hero SHALL serve `demo-mobile.png` via `<picture>`; the image SHALL
load eagerly.

#### Scenario: Phone landing preview

- **WHEN** the landing loads at 390×844
- **THEN** the hero img currentSrc contains `demo-mobile.png`

### Requirement: Mobile synth accordion

At ≤700 px opening a synth panel SHALL collapse the other panels and update their
`aria-expanded` to false.

#### Scenario: Open Tone on phone

- **WHEN** Tone is closed then reopened at 390×844
- **THEN** Shape and Mod are collapsed and Tone is expanded
