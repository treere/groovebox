# quantize-metronome-accents Specification

## Purpose

Let users choose how recorded notes snap to the grid and how the metronome accents beats.

## Requirements

### Requirement: Configurable record quantize

The toolbar SHALL offer a Quantize select with 1/16 (1 step), 1/8 (2), 1/4 (4) and 1/2
(8); recorded MIDI and keyboard pad hits SHALL snap to the nearest multiple of the chosen
step count modulo pattern length. The choice SHALL persist in localStorage.

#### Scenario: Quantize 1/4 snaps to 4-step grid

- **WHEN** Quantize is 1/4 and a hit arrives at step 3
- **THEN** it is recorded at step 4

### Requirement: Metronome accent modes

The toolbar SHALL offer an Accent select: Bar (accent every 16 steps), Half-bar (every 8),
Every beat (every click) and Off; the metronome click SHALL use the selected accent mode
and persist the choice in localStorage.

#### Scenario: Half-bar accents

- **WHEN** Accent is Half-bar
- **THEN** clicks at steps 0 and 8 are accented while step 4 is not
