# ux-clarity-pass Specification

## Purpose

Make the studio easier to scan and operate on desktop and mobile, and let demo sessions
share via QR.

## Requirements

### Requirement: Clear labels and legend

Ambiguous controls SHALL use clearer labels (Song mode, Performance, Line options, Load
example…, Preset, CC Learn, Bar (16), Half-bar (8)) with tooltips where useful; the drum
section SHALL show a legend for Active step, Ghost velocity and Beat marker.

#### Scenario: Legend visible

- **WHEN** the studio loads
- **THEN** `.grid-legend` lists Active step, Ghost velocity and Beat marker

### Requirement: LFO disabled when Off

When LFO target is Off, LFO rate and depth inputs SHALL be disabled; selecting Cutoff or
Level SHALL enable them.

#### Scenario: Toggle LFO target

- **WHEN** LFO target is Off then changed to Cutoff
- **THEN** rate/depth go from disabled to enabled

### Requirement: Mobile 44 px targets

At ≤700 px compact grid cells and toolbar buttons/selects SHALL be at least 44 px high
with no horizontal page overflow.

#### Scenario: Mobile compact grid

- **WHEN** the studio loads at 390×844
- **THEN** compact cells are 44 px high and page overflow is 0

### Requirement: Demo QR fit

Share encoding SHALL omit the active-slot pattern when it is already encoded in `sl` and
decoding SHALL fall back to `sl[activeSlot].p`; demo songs SHALL fit in a QR code.

#### Scenario: Trap Night QR

- **WHEN** Show QR is opened on Trap Night
- **THEN** an SVG QR renders with a character-count note
