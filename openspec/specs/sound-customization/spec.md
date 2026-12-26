# sound-customization Specification

## Purpose

Let users shape each drum voice and choose the filter character of every synth line.

## Requirements

### Requirement: Per-voice drum shaping

Each drum voice SHALL have tune (−12…+12 st, default 0), decay multiplier (0.25×–2.5×,
default 1×) and tone (0–100%, default 50%) applied to its synthesis in preview, live
playback and export. Tone higher than 50% on kick adds a click transient; filters and
durations scale with tone/chape.

#### Scenario: Tune and decay Kick

- **WHEN** Kick tune is set to −4 and decay to 1.6×
- **THEN** Kick pitch and all durations scale accordingly in playback and export

### Requirement: Drum Sound menu and kits

The Drums section SHALL provide a Sound menu with per-voice Tune/Decay/Tone sliders and
outputs, plus Kit presets 808, 909 and Lo-fi that set all eight voices as one undoable
edit. Values SHALL persist in storage v13 and share links; older sessions default to
neutral values.

#### Scenario: Reload keeps drum sound

- **WHEN** Kick tune −4, decay 160%, tone 75% are set and the page reloads
- **THEN** the Sound menu shows the same values

### Requirement: Synth filter type

Each synth line SHALL have a filter type select (lowpass, bandpass, highpass, default
lowpass) used by its synthesis; it SHALL persist in sessions/share links.

#### Scenario: Highpass persists

- **WHEN** the user selects Highpass and reloads
- **THEN** the Filter select still shows Highpass
