# midi-input Specification

## Purpose

Let musicians play and record the Groovebox from a MIDI controller, with clear note and
velocity mapping.

## Requirements

### Requirement: Web MIDI input

The transport SHALL provide a MIDI toggle that requests Web MIDI access and listens to
note-on messages. GM drum notes SHALL trigger drum previews (36 kick, 37 rim, 38 snare,
39 clap, 42 closed hat, 45 tom, 46 open hat, 56 cowbell); other notes SHALL trigger the
active synth line when within its 12-pitch range after octave/transpose. MIDI velocity
SHALL map to normal (46–99), accent (100+) and ghost (1–45).

#### Scenario: MIDI note triggers a drum

- **WHEN** MIDI input is enabled and note 36 arrives with velocity 120
- **THEN** the kick preview plays with accent velocity

### Requirement: Live record into the pattern

The transport SHALL provide a Rec button that arms recording and starts playback if
stopped. While playing and armed, incoming MIDI notes SHALL be quantized to the current
scheduler step and written into the active pattern (drum row or active synth line) with
the mapped velocity level, as an undoable edit; stopping playback SHALL disarm recording.

#### Scenario: Record a kick hit

- **WHEN** recording is armed during playback and note 36 arrives at step 4
- **THEN** the kick cell at step 4 is activated with the mapped velocity level and can be
  undone in one step
