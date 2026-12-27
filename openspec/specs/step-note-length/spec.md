# step-note-length Specification

## Purpose

Let each active synth step choose how long its note is held (gate/sustain), from half a
step to four steps, without changing the sound of existing default-length sessions.

## Requirements

### Requirement: Per-step synth note length

Each synth pitch and step SHALL store a note length in steps with allowed values 0.5, 1,
2 and 4 and default 1. Activating a synth cell SHALL use the default length 1; changing
its length SHALL apply to the selected active cell only. Note lengths SHALL persist in
storage v20 and in share links.

#### Scenario: Set note length on a selected synth step

- **WHEN** the user activates a synth cell and selects `2` in the Performance panel's
  `Note length` selector
- **THEN** that cell stores note length 2 and shows a sustained marker, while other
  active synth cells keep length 1

#### Scenario: Note length round-trips

- **WHEN** a session with a length-2 synth step is saved, reloaded, exported to a share
  link and opened again
- **THEN** the same cell still has note length 2 and the other cells default to 1

#### Scenario: Legacy sessions default to 1

- **WHEN** a v19 or older session/share payload without note lengths is parsed
- **THEN** every synth step has note length 1 and playback sounds as before

### Requirement: Note length playback and export

Active synth notes SHALL be held for `length × step duration` in live playback and
offline WAV/stems export, using the line's tempo and the swing-adjusted scheduled step
time; length 1 SHALL keep the existing synth envelope unchanged. MIDI export SHALL end
each synth note after `length` steps.

#### Scenario: Sustained note holds beyond one step

- **WHEN** playback or offline render reaches an active synth step with note length 4
- **THEN** its note is held for four step durations instead of the default short envelope

#### Scenario: Half-step note is shorter

- **WHEN** an active synth step has note length 0.5
- **THEN** its note ends around half a step duration

#### Scenario: Default length stays identical

- **WHEN** a synth step has the default length 1
- **THEN** its envelope, timing and export match the pre-change behavior

#### Scenario: Tempo change scales length

- **WHEN** the tempo changes from 120 to 60 BPM
- **THEN** a length-2 note is held for twice as many seconds and stays aligned to the
  slower step grid
