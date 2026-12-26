# drum-sequencer Specification

## Purpose

A browser drum machine: a 16-step grid where the user toggles synthesized drum hits and
plays them back in a loop with adjustable tempo and swing.

## Requirements

### Requirement: Loop playback with playhead

Pressing Play SHALL start a continuous loop over the configured number of steps,
sounding every active step on its voice at the scheduled time and highlighting the column
currently sounding. Pressing Stop SHALL halt playback and clear the playhead highlight.

#### Scenario: Play highlights the playing column

- **WHEN** playback is running
- **THEN** the column whose step is sounding is highlighted and advances through the
  configured steps

#### Scenario: Edits apply while playing

- **WHEN** the user toggles a step while playback is running
- **THEN** the change is heard from the next time that step is reached

#### Scenario: Stop halts playback

- **WHEN** the user presses Stop
- **THEN** no further steps sound and the playhead highlight disappears

#### Scenario: Length change applies while playing

- **WHEN** the user changes the step count while playback is running
- **THEN** subsequent steps loop over the new length without stopping playback


### Requirement: Tempo control

The interface SHALL expose a tempo control from 40 to 240 BPM, starting at 120 BPM, where
one step is a sixteenth note whose duration is derived from the current BPM.

#### Scenario: Change tempo while playing

- **WHEN** playback is running and the user changes the tempo
- **THEN** subsequent steps are spaced according to the new BPM


### Requirement: Swing control

The interface SHALL expose a swing control from 0% to 100%, starting at 0%, that delays
every odd-indexed step (the second sixteenth of each eighth-note pair) by a fraction of
the step duration.

#### Scenario: Swing 0% is straight

- **WHEN** swing is 0%
- **THEN** every step is spaced by the same step duration

#### Scenario: Swing delays odd steps

- **WHEN** swing is above 0%
- **THEN** each odd-indexed step sounds later than its straight position by half the
  swing percentage of one step duration, while even-indexed steps stay on the grid


### Requirement: Preset patterns

The interface SHALL offer at least two preset patterns; choosing a preset SHALL replace
the active drum steps with that preset's 16-step pattern adapted to the configured step
count by truncating or repeating it.

#### Scenario: Load a preset

- **WHEN** the user chooses a preset
- **THEN** every drum row's active steps match that preset adapted to the current step
  count, replacing previous edits

#### Scenario: Preset on a non-16 step count

- **WHEN** the step count is 8 or 32 and the user chooses a preset
- **THEN** the first 8 steps are used or the 16-step pattern is repeated twice


### Requirement: Audio unlocked by user gesture

The app SHALL NOT attempt to produce sound before a user gesture; the first click or tap
on a playback control or on a preview trigger (step cell activation, row label) SHALL
create or resume the audio context.

#### Scenario: First Play starts audio

- **WHEN** the user presses Play for the first time
- **THEN** the audio context is running and the first step sounds without a reload

#### Scenario: First preview starts audio

- **WHEN** the user clicks an inactive step or a row label before ever pressing Play
- **THEN** the audio context is created and running and the preview sound is heard
  without a reload


### Requirement: Configurable step count

The interface SHALL let the user choose the number of steps between 8, 16 and 32,
starting at 16, and SHALL apply the chosen length to both drum and synth grids.

#### Scenario: Change step count

- **WHEN** the user chooses a different step count
- **THEN** both grids show that many step columns and the transport loops over that
  length

#### Scenario: Resize preserves existing steps

- **WHEN** the length changes
- **THEN** active steps inside the new range keep their state and newly exposed steps
  start inactive


### Requirement: Step grid editing

Each voice row SHALL present the configured number of step cells, and clicking or
tapping a cell SHALL toggle that step between active and inactive for that voice only.

#### Scenario: Toggle a step on

- **WHEN** the user clicks an inactive cell
- **THEN** the cell becomes active and visually distinct

#### Scenario: Toggle a step off

- **WHEN** the user clicks an active cell
- **THEN** the cell becomes inactive

#### Scenario: Rows are independent

- **WHEN** the user toggles a step in one row
- **THEN** no step in any other row changes


### Requirement: Row labels stay visible while scrolling

In both the drum grid and the synth grid, row labels SHALL remain visible at the left
edge of the grid scroll container while the step columns scroll horizontally.

#### Scenario: Scroll to later steps

- **WHEN** the grid overflows horizontally and the user scrolls to later steps
- **THEN** the row labels stay in view at the left edge with their text readable

#### Scenario: Labels cover scrolled cells

- **WHEN** steps scroll underneath the label column
- **THEN** cells do not show through the label text


### Requirement: Clear all notes

The interface SHALL provide a Clear control that turns every active step off in all drum
voices and all synth lines while keeping the step count, synth lines and their settings,
the selected line, tempo and swing. Clearing SHALL be recorded as one undoable history
entry.

#### Scenario: Clear an active pattern

- **WHEN** the user presses Clear with active drum and synth notes
- **THEN** every drum and synth cell becomes inactive, the grid and storage show no
  active steps, and all settings stay as they were

#### Scenario: Undo a clear

- **WHEN** the user undoes after pressing Clear
- **THEN** all previously active notes on every line return and are persisted


### Requirement: Tap tempo

The tempo control SHALL include a Tap button. Taps spaced at most 2 seconds apart SHALL
be averaged over the last up to 5 taps, and the resulting tempo (60000 / average interval
in ms), rounded and clamped to 40–240 BPM, SHALL update the tempo control, the scheduler
and the persisted session. A gap longer than 2 seconds SHALL restart the measurement;
a single tap SHALL NOT change the tempo.

#### Scenario: Tap at a steady pulse

- **WHEN** the user taps twice 500 ms apart
- **THEN** the tempo becomes 120 BPM in the slider, the readout and saved storage

#### Scenario: Average over several taps

- **WHEN** the user taps at steady 400 ms intervals
- **THEN** after the third tap the tempo settles at 150 BPM

#### Scenario: Clamp extreme taps

- **WHEN** the user taps faster than the maximum tempo allows
- **THEN** the tempo is clamped to 240 BPM and a very slow pulse clamps to 40 BPM

#### Scenario: Pause restarts measurement

- **WHEN** more than 2 seconds pass after the last tap
- **THEN** the next tap starts a new measurement and does not use the old interval


### Requirement: Drag paint steps

With a mouse or pen, pressing on a grid cell SHALL set it to the opposite of its current
state, and dragging across further cells while pressed SHALL set each entered cell to that
same state, in both drum and synth grids. Preview SHALL sound for cells turned on. The
whole gesture SHALL be one undo entry. Touch taps SHALL keep toggling a single cell and
touch dragging SHALL scroll the grid without painting.

#### Scenario: Paint a run of steps on

- **WHEN** the user presses an inactive cell with the mouse and drags across two more
  inactive cells
- **THEN** all entered cells become active, previews play for each and the grid matches

#### Scenario: Paint steps off

- **WHEN** the user presses an active cell with the mouse and drags across other cells
- **THEN** every entered cell becomes inactive

#### Scenario: One undo restores the whole stroke

- **WHEN** the user undoes after a paint drag across several cells
- **THEN** all cells of the stroke return to their states before the drag with a single
  Undo press

#### Scenario: Touch does not paint during scroll

- **WHEN** the user touches a cell and moves the finger horizontally to scroll on a touch
  screen
- **THEN** no cell is toggled by the scroll; a single tap still toggles that cell


### Requirement: Master volume

The interface SHALL provide a master volume control from 0% to 100%, starting at 80%,
that adjusts the output gain immediately for live playback and previews and is used as the
gain of the exported WAV. The value SHALL be persisted with the session.

#### Scenario: Volume changes output gain

- **WHEN** the user moves the volume slider while playback or previews are active
- **THEN** the master gain follows the selected percentage immediately and the readout
  shows it

#### Scenario: Zero volume silences export

- **WHEN** volume is set to 0% and the user exports a WAV with an active pattern
- **THEN** the downloaded file has the correct duration and header but all samples are zero

#### Scenario: Volume survives reload

- **WHEN** the user sets volume to a non-default value and reloads the page
- **THEN** the slider and readout show that value again and the master gain uses it


### Requirement: Eight synthesized drum voices

The system SHALL provide eight drum voices — kick, snare, clap, closed hat, open hat, tom,
rim and cowbell — generated live with the Web Audio API and no sample files; older saved
sessions without the new rows SHALL load with rim and cowbell silent.

#### Scenario: Grid shows all voices

- **WHEN** the app finishes loading
- **THEN** the step grid shows one labeled row for each of the eight voices including Rim
  and Cowbell

#### Scenario: New voices preview and play

- **WHEN** the user activates a rim or cowbell step or clicks its row label
- **THEN** the corresponding synthesized sound is heard and saved with the pattern

#### Scenario: Older saves migrate silently

- **WHEN** a version 4 session without rim and cowbell rows is loaded
- **THEN** the session opens with all eight rows present and the two new rows inactive

#### Scenario: Preset library includes new grooves

- **WHEN** the app loads
- **THEN** the preset list includes Trap and Techno in addition to the existing presets


### Requirement: Numeric tempo input

The tempo control SHALL include a numeric input from 40 to 240 BPM synced with the tempo
slider, readout, Tap tempo and saved session. Valid typed values SHALL update the tempo
immediately; out-of-range values SHALL clamp on commit; empty input SHALL keep the last
tempo.

#### Scenario: Type a valid tempo

- **WHEN** the user enters 87 in the numeric field
- **THEN** the slider, readout and saved tempo become 87 BPM

#### Scenario: Clamp out-of-range input

- **WHEN** the user enters 999 and commits
- **THEN** the field, slider and readout show 240 BPM

#### Scenario: Other controls update the field

- **WHEN** the user moves the slider or taps a tempo
- **THEN** the numeric field shows the new BPM value


### Requirement: Metronome click

The transport SHALL include a Click toggle. While it is on, playback SHALL emit a short
metronome beep on every beat (steps 0, 4, 8, 12 …) with a higher accent on step 0 of the
loop, through the shared audio clock. The toggle SHALL NOT alter the pattern, history or
persisted session, and exported WAV files SHALL NOT contain the click.

#### Scenario: Click on an empty pattern

- **WHEN** playback runs with Click on and no active notes
- **THEN** a beep is heard at each beat, accented on the first beat of the loop

#### Scenario: Turning the click off

- **WHEN** the user toggles Click off during playback
- **THEN** subsequent beats produce no click while pattern sounds continue

#### Scenario: Export excludes the click

- **WHEN** a WAV is exported while Click is on
- **THEN** the file is byte-identical to the same export with Click off

