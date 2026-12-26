# midi-clock-sync Specification

## Purpose

Let Groovebox follow an external MIDI clock and remember learned CC mappings.

## Requirements

### Requirement: MIDI clock input sync

When Sync is enabled, incoming MIDI Start (0xFA) SHALL start playback, Stop (0xFC) SHALL
stop playback, and Clock (0xF8) pulses SHALL be measured over up to 24 intervals to derive
BPM (clamped 40–240) and update the tempo controls, scheduler and echo timing. MIDI clock
output SHALL be suppressed while sync input is active. The toggle SHALL persist in
localStorage.

#### Scenario: Clock pulses set tempo

- **WHEN** Sync is enabled and clock pulses arrive every ~20.83 ms
- **THEN** the displayed BPM converges to 120 and playback follows that tempo

### Requirement: Persisted CC map

Learned MIDI CC mappings SHALL be saved to localStorage and restored on load with
validation; invalid entries SHALL be ignored and an empty/invalid map SHALL fall back to
defaults (CC 7 volume, CC 71 resonance, CC 74 cutoff).

#### Scenario: Learned CC survives reload

- **WHEN** CC 20 is learned for cutoff and the page reloads
- **THEN** CC 20 still controls cutoff
