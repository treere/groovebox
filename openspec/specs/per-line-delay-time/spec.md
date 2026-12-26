# per-line-delay-time Specification

## Purpose

Let each synth line choose its own tempo-synced echo time while sharing global echo
mix/feedback.

## Requirements

### Requirement: Per-line delay time

Each synth line SHALL have a delay time setting: Global (default, uses the global echo
time) or 1/16, 1/8, 3/16, 1/4. The line's notes SHALL be routed through a dedicated delay
chain with that time, global echo mix and feedback, in live playback and export. The
setting SHALL persist in storage v17 and share links (`dt`).

#### Scenario: Delay time persists

- **WHEN** the user selects 1/8 for the active line and reloads
- **THEN** the Delay time select still shows 1/8 and the line's echo uses 2 steps

### Requirement: Global fallback

When a line's delay time is Global, its delay SHALL use the global echo time setting;
changing the global echo time SHALL update all Global lines.

#### Scenario: Global time updates lines

- **WHEN** a line is set to Global and the global echo time changes from 3/16 to 1/4
- **THEN** that line's delay time follows 4 steps
