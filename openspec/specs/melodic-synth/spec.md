# melodic-synth Specification

## Purpose

A built-in melodic synth with its own note grid, played by the same transport and
length as the drum sequencer so a bassline or riff can sit alongside the drums.

## Requirements

### Requirement: Synth note grid

The interface SHALL show a synth grid of 12 chromatic pitches (C4 to B4) by the
configured number of steps, where clicking or tapping a cell toggles a note and several
notes may sound on the same step.

#### Scenario: Toggle a synth note

- **WHEN** the user clicks an inactive synth cell
- **THEN** that pitch becomes active on that step and visually distinct, without changing
  other cells

#### Scenario: Polyphonic step

- **WHEN** two or more pitches are active on the same step
- **THEN** all of them sound together when that step plays

#### Scenario: Grid follows step count

- **WHEN** the user changes the step count
- **THEN** the synth grid shows the new number of step columns, keeping notes inside the
  new range


### Requirement: Synth voice controls

The synth SHALL expose waveform, lowpass cutoff, resonance, attack, decay, level, octave
and transpose controls for the selected line: waveform selector (sine, triangle, sawtooth,
square), cutoff 200–8000 Hz, resonance 0.1–12, attack 0.001–0.5 s, decay 0.05–1.2 s, level
0–100%, octave −2…+2 and transpose −12…+12, with defaults sawtooth, 1200 Hz, 0.7, 0.005 s,
0.25 s, 100%, 0 and 0.

#### Scenario: Waveform change

- **WHEN** the user selects a different waveform
- **THEN** notes triggered afterwards from that line use the new oscillator waveform while
  other lines keep their own

#### Scenario: Cutoff change

- **WHEN** the user moves the cutoff slider
- **THEN** notes triggered afterwards from that line use the new lowpass cutoff frequency

#### Scenario: Controls follow the selected line

- **WHEN** the user switches line tabs
- **THEN** the waveform, cutoff, resonance, attack, decay, level, octave and transpose
  controls show the selected line's values


### Requirement: Synth playback

Active synth notes from every audible line (unmuted when no solo is active, soloed when
any solo is active) SHALL sound on their step at the scheduled time through a polyphonic
synth voice with that line's waveform, cutoff, octave and decay, alongside the drum
voices, and the playhead SHALL also highlight the playing synth column of the selected
line.

#### Scenario: Synth plays with drums

- **WHEN** playback reaches a step with active synth notes
- **THEN** each active note from every audible line triggers the synth voice at that
  step's time while active drum steps sound as before

#### Scenario: Playhead covers synth grid

- **WHEN** playback is running
- **THEN** the synth cells in the sounding column of the selected line are highlighted and
  cleared on Stop

#### Scenario: Lines stay independent while playing

- **WHEN** the user edits notes on one line while playback is running
- **THEN** only that line changes and the other lines keep sounding as before


### Requirement: Multiple synth lines

The synth SHALL support multiple independently editable lines. The interface SHALL show
tabs to select one visible line, an Add control to create a line with empty steps and
default synth settings, and a Remove control for the selected line that is unavailable
when only one line remains. Switching tabs SHALL show that line's notes, waveform and
cutoff in the single visible grid, while all lines keep playing together.

#### Scenario: Add a synth line

- **WHEN** the user presses Add with steps configured
- **THEN** a new empty line is created with default waveform and cutoff, becomes the
  selected line, and all existing lines keep their notes

#### Scenario: Switch between lines

- **WHEN** the user selects another line tab
- **THEN** the grid and the waveform and cutoff controls show that line, and toggling a
  note edits only that line

#### Scenario: Remove a synth line

- **WHEN** more than one line exists and the user presses Remove
- **THEN** the selected line is deleted, another line becomes selected, and Remove is no
  longer available if one line remains

#### Scenario: All lines play together

- **WHEN** playback reaches a step with active notes in several lines
- **THEN** all active notes from every line sound together at that step's time using each
  line's waveform and cutoff


### Requirement: Mute synth lines

Each synth line SHALL have a mute state toggled from a Mute control that applies to the
selected line. A muted line SHALL keep its notes and settings visible and editable and
SHALL produce no sound during playback, while previews triggered from its cells or pitch
labels still sound. Mute SHALL be independent per line.

#### Scenario: Mute the selected line

- **WHEN** the user presses Mute on the selected line during playback
- **THEN** that line stops contributing notes at the next scheduled step while other
  lines keep playing and the line's notes stay unchanged

#### Scenario: Unmute restores playback

- **WHEN** the user presses Mute again on the same line while playback is running
- **THEN** its active notes sound again from the next scheduled step

#### Scenario: Mute is per line

- **WHEN** one line is muted and the user selects another line
- **THEN** the Mute control reflects the other line's own state and toggling it does not
  change the first line

#### Scenario: Preview still works when muted

- **WHEN** the selected line is muted and the user activates a cell or clicks a pitch
  label
- **THEN** the preview sound is heard even though the line is muted during playback


### Requirement: Synth line octave range

Each synth line SHALL have an octave shift from −2 to +2, default 0. The shift SHALL move
the pitch labels of the grid, the previews from cells and pitch labels, and the
playback notes for that line by that many octaves (12 semitones each), independently per
line.

#### Scenario: Shift a line down an octave

- **WHEN** the user sets the selected line's octave to −1
- **THEN** the pitch labels change from C4…B4 to C3…B3 and its stored notes sound one
  octave lower in playback and preview

#### Scenario: Octave is per line

- **WHEN** one line is at octave −2 and the user selects another line
- **THEN** the octave control shows that line's own value and changing it does not affect
  the first line

#### Scenario: Default octave

- **WHEN** a new synth line is added or a session without octave data is loaded
- **THEN** the line uses octave 0 and the grid labels are C4…B4


### Requirement: Synth envelope decay

Each synth line SHALL have a decay control from 0.05 to 1.2 seconds, default 0.25 s. Notes
triggered afterwards from that line SHALL decay to silence over the configured decay
time.

#### Scenario: Longer decay

- **WHEN** the user raises the decay slider on the selected line
- **THEN** notes triggered afterwards ring for the new decay time while other lines keep
  their own decay

#### Scenario: Decay control follows the selected line

- **WHEN** the user switches line tabs
- **THEN** the decay slider and its readout show the selected line's value


### Requirement: Solo synth lines

Each synth line SHALL have a solo state toggled from a Solo control that applies to the
selected line. When at least one line is soloed, only soloed lines SHALL produce sound
during playback (their mute state is ignored); when no line is soloed, unmuted lines
sound. Soloed line tabs SHALL be visually highlighted, previews SHALL still sound, and
solo SHALL be independent per line.

#### Scenario: Solo silences other lines

- **WHEN** the user solos one line while playback is running
- **THEN** only that line's active notes sound from the next scheduled step while the
  other lines stay silent without losing notes

#### Scenario: Solo overrides mute on the soloed line

- **WHEN** a line is muted and the user solos it
- **THEN** its notes sound while solo is active

#### Scenario: Un-solo restores normal mixing

- **WHEN** the last soloed line is un-soloed
- **THEN** every unmuted line sounds again and muted lines stay silent

#### Scenario: Solo is per line and persisted

- **WHEN** one line is soloed, the user selects another line and reloads
- **THEN** the Solo control reflects the selected line's own state and the soloed line is
  restored after reload


### Requirement: Duplicate synth line

The interface SHALL provide a Duplicate control that copies the selected synth line's
notes and sound settings (waveform, cutoff, octave, decay) into a new line inserted after
it. The new line SHALL be selected, unmuted and not soloed, and the action SHALL be one
undo entry.

#### Scenario: Duplicate a line with notes

- **WHEN** the user presses Duplicate on a line with notes and custom settings
- **THEN** a new tab appears next to it with identical notes and settings, selected,
  unmuted and not soloed

#### Scenario: Undo a duplicate

- **WHEN** the user undoes after pressing Duplicate
- **THEN** the copied line is removed and the original line is selected again

#### Scenario: Duplicate respects the step count

- **WHEN** the step count is 8 or 32 and a line is duplicated
- **THEN** the copy has the same number of steps and matches the current grid length


### Requirement: Synth envelope attack

Each synth line SHALL have an attack control from 0.001 to 0.5 seconds (default 0.005 s)
setting the linear rise from silence to peak before the decay; notes triggered afterwards
SHALL use that attack time independently per line.

#### Scenario: Longer attack

- **WHEN** the user raises the attack slider and previews a note
- **THEN** the gain rises over the new attack time before decaying and other lines keep
  their attack

#### Scenario: Attack follows the selected line

- **WHEN** the user switches synth line tabs
- **THEN** the attack slider and readout show the selected line's value


### Requirement: Synth filter resonance and level

Each synth line SHALL have a resonance control from 0.1 to 12 (default 0.7) applied to its
lowpass filter Q and a level control from 0% to 100% (default 100%) scaling its note peak
gain independently per line.

#### Scenario: Resonance changes the filter

- **WHEN** the user sets resonance on a line and previews a note
- **THEN** the filter Q uses the configured value while other lines keep theirs

#### Scenario: Level scales the line

- **WHEN** the user lowers the level slider on a line
- **THEN** notes of that line play proportionally quieter and a zero level produces
  silence without errors


### Requirement: Synth semitone transpose

Each synth line SHALL have a transpose control from −12 to +12 semitones (default 0) that
shifts the grid's pitch labels, previews, playback and export in addition to the octave
shift, independently per line.

#### Scenario: Transpose shifts labels and sound

- **WHEN** the user sets transpose to +3 on a C4 line
- **THEN** the bottom label becomes D#3 at octave −1 or D#4 at octave 0 and notes sound
  three semitones higher

#### Scenario: Transpose is per line

- **WHEN** two lines have different transpose values
- **THEN** each line's labels and notes use its own transpose


### Requirement: Synth sound presets

The Synth controls SHALL provide a Sound selector with named presets (at least Bass, Lead,
Pluck, Pad, Acid, Bell) that applies the preset's waveform, cutoff, octave, transpose,
decay, attack, resonance and level to the selected line only. Applying a preset SHALL NOT
change notes, mute/solo state, step count or other lines, SHALL be one undo entry and
SHALL reset the selector to its placeholder.

#### Scenario: Apply a bass preset

- **WHEN** the user picks Bass for a line with notes
- **THEN** the line's waveform, cutoff, octave, decay, attack, resonance and level match
  the preset, its notes are unchanged and the selector resets

#### Scenario: Preset applies to the selected line only

- **WHEN** two lines exist and a preset is applied to the first
- **THEN** the second line keeps its settings and notes untouched

#### Scenario: Undo a preset

- **WHEN** the user undoes after applying a preset
- **THEN** all line settings return to their previous values and storage agrees


### Requirement: Synth arpeggiator

Each synth line SHALL have an arpeggiator mode selector with `off`, `up` and `down`
(default `off`). With `up` or `down`, when a step has several active notes they SHALL play
sequentially, evenly spaced within that step, in ascending or descending pitch order;
single-note steps and previews SHALL be unchanged. The mode SHALL be independent per line
and used by playback and WAV export.

#### Scenario: Up arpeggio on a chord step

- **WHEN** a step has two notes and the line's arp is `up`
- **THEN** the lower note starts first and the higher note starts half a step later

#### Scenario: Down arpeggio on a chord step

- **WHEN** the same step plays with arp `down`
- **THEN** the higher note starts first and the lower note starts half a step later

#### Scenario: Single notes are unaffected

- **WHEN** a step has one active note and arp is `up`
- **THEN** the note sounds once at the step time with no extra delay

#### Scenario: Arp is per line

- **WHEN** one line uses `up` and another uses `off`
- **THEN** each line's chord steps follow its own mode

