# workspace-layout Specification

## Purpose

Keep the drum machine orientable on desktop and phone by grouping controls by purpose:
transport, global timing, pattern tools, session files, synth line management and sound
design each get a distinct place and visual treatment instead of a single wall of buttons.

## Requirements

### Requirement: Header hierarchy

The header SHALL present a top row with the app title, the transport buttons (Play, Undo,
Redo, Click) in a transport group and a Session menu, followed by a recessed toolbar
grouping Tempo, Swing, Volume and Steps controls.

#### Scenario: Transport separated from timing controls

- **WHEN** the page loads
- **THEN** Play, Undo, Redo and Click are in the top row beside the title while Tempo,
  Swing, Volume and Steps are inside the toolbar panel below

#### Scenario: Session menu placed at the right of the top row

- **WHEN** the page loads
- **THEN** the Session menu summary is visible at the right end of the top row

### Requirement: Drum section toolbar

The Drums section SHALL show its own toolbar with a single Drum preset select (placeholder
`Preset…`, options for each preset), a Random button and a Clear button; choosing a preset
SHALL apply its drum pattern, be undoable and reset the select to the placeholder.

#### Scenario: Preset applied from the dropdown

- **WHEN** the user picks Trap from the Drum preset select
- **THEN** the drum grid shows the Trap pattern, the select resets to the placeholder and
  Undo restores the previous drums

#### Scenario: Pattern tools live in the Drums section

- **WHEN** the page loads
- **THEN** the Drum preset select, Random and Clear appear in the Drums section header,
  not in the global toolbar

### Requirement: Session menu

Session actions SHALL live in a collapsible menu labelled `Session` containing WAV loop
repetitions, Export WAV, Share, Export JSON and Import; activating Export WAV, Share,
Export JSON or Import SHALL close the menu.

#### Scenario: Actions hidden until opened

- **WHEN** the Session menu is closed
- **THEN** Export WAV, Share, Export JSON and Import are not visible, and the menu panel
  shows them after opening the summary

#### Scenario: Action closes the menu

- **WHEN** the user opens Session and clicks Export WAV or Share
- **THEN** the action runs and the Session menu closes

### Requirement: Synth line actions menu

The Synth section header SHALL show line tabs, `+ Add`, Mute and Solo as visible controls
and SHALL place Duplicate and Remove inside a collapsible `Line` menu.

#### Scenario: Duplicate and Remove in Line menu

- **WHEN** the user opens the Line menu and clicks Duplicate
- **THEN** a copy of the selected line is created and the rebuilt header shows the Line
  menu closed again

#### Scenario: Mute and Solo remain one click away

- **WHEN** the page loads
- **THEN** Mute and Solo buttons are visible in the Synth header without opening a menu

### Requirement: Synth parameter panels

Synth parameters SHALL be split into two labelled panels: **Tone** containing Sound,
Waveform, Cutoff, Resonance and Level, and **Shape** containing Octave, Transpose, Decay,
Attack and Arp. Panels SHALL use a five-column grid on desktop and three columns on phones.

#### Scenario: Parameters grouped by purpose

- **WHEN** the page loads
- **THEN** Tone lists Sound, Waveform, Cutoff, Resonance and Level, and Shape lists
  Octave, Transpose, Decay, Attack and Arp, each under its panel title

#### Scenario: Phone layout stays compact

- **WHEN** the viewport is 390 px wide
- **THEN** each panel lays its controls in three columns without horizontal overflow

### Requirement: Section differentiation

Drums and Synth section headings SHALL carry distinct colored accent dots (pink for
Drums, violet for Synth) and their toolbars SHALL align to the right of the heading.

#### Scenario: Visually distinct sections

- **WHEN** the page loads
- **THEN** the Drums heading shows a pink dot and the Synth heading shows a violet dot
