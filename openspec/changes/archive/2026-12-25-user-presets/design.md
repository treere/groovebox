# Design

## Context

Only built-in synth presets existed. See proposal.md.

## Decisions

- `main.ts`: `UserPreset {name, data: Partial<SynthLine>}`; capture sound fields excluding
  notes/velocity/performance; localStorage read/write with validation; render list in Line
  options; load uses recordHistory + Object.assign + syncSynthControls + persist.
- Delete removes by index and rerenders.
- E2E saves, reloads, verifies list and loads.

## Risks / Trade-offs

- [Duplicate names overwrite] → save filters existing same name.
- [Line options rebuilt on line switch] → list reads localStorage each render.
