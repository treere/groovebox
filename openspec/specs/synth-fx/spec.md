# synth-fx Specification

## Purpose

Add a simple tempo-synced echo to the synth path so melodic lines have depth while drums
remain dry, with consistent live and exported sound.

## Requirements

### Requirement: Tempo-synced synth echo

The synth path SHALL include a feedback delay with mix 0–100% (default 0), feedback
0–80% (default 35%) and time in steps 1/16, 1/8, 3/16 or 1/4 (default 3/16, i.e. three
steps at the current BPM). Drums SHALL remain dry and synth previews, live playback and WAV
export SHALL use the same echo settings.

#### Scenario: Echo off by default

- **WHEN** mix is 0%
- **THEN** synth notes are dry and export matches a dry render while drums stay unchanged

#### Scenario: Echo repeats follow tempo

- **WHEN** mix is above 0% and time is 3/16
- **THEN** delayed copies appear after three step durations at the current BPM and feed
  back according to the feedback percentage

#### Scenario: Preview and export use echo

- **WHEN** echo mix is raised and a synth note is previewed or exported
- **THEN** both routes pass through the synth echo bus and produce wet repeats

### Requirement: Echo controls and persistence

The Synth section SHALL show an FX panel with Echo, Feedback and Time controls. Echo
settings SHALL be stored in the session, share link and import/export; older sessions
SHALL load with echo off (mix 0%, feedback 35%, time 3/16).

#### Scenario: Reload keeps echo settings

- **WHEN** echo mix is 40%, feedback is 50% and time is 1/4, then the page reloads
- **THEN** the controls and audio effect keep those values

#### Scenario: Version 7 session loads echo off

- **WHEN** an older session without echo fields is loaded
- **THEN** echo mix is 0%, feedback 35% and time 3/16
