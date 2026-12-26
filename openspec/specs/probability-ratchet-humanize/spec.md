# probability-ratchet-humanize Specification

## Purpose

Let each active step vary in probability, number of hits and timing/velocity humanization.

## Requirements

### Requirement: Per-step performance values

Each drum voice and synth pitch step SHALL store probability (0–100%, default 100),
ratchet (1–4 hits, default 1) and humanize (0–100%, default 0). The Perf menu SHALL set
brush values applied when a cell is activated; deactivating resets defaults. Values SHALL
persist in storage v16 and share links.

#### Scenario: Brush values persist

- **WHEN** Perf probability 50, ratchet 3, humanize 25 are set and Kick step 0 is clicked
- **THEN** the stored session has those values for Kick step 0 and they survive reload

### Requirement: Playback and export modifiers

Active steps SHALL fire only when probability passes, SHALL trigger `ratchet` evenly
spaced hits within the step, and SHALL offset timing by ±20 ms scaled by humanize in live
playback, WAV/stems export and synth playback.

#### Scenario: Probability 0 never fires

- **WHEN** a step has probability 0%
- **THEN** it never triggers in playback or export
