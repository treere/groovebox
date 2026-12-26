# Design

## Context

Cells are booleans (`drums[voice][step]`, `line.notes[pitch][step]`); drum hits connect to
master, synth notes go through `triggerSynth` envelope peak `0.25 * level`. See proposal.md.

## Decisions

- Model (`pattern.ts`): `VELOCITY_LEVELS = [1, 1.4, 0.45]`, helpers `velocityGain(level)`,
  `velocityName(level)`. `Pattern.drumVelocity: Record<Voice, number[]>` and
  `SynthLine.velocity: number[][]` store integer levels 0/1/2 alongside booleans. Empty
  patterns, `resizePattern`, `clonePattern`, `duplicateSynthLine`, `clearNotes`,
  `randomizeGroove`, presets and demo songs initialise/zero/reset velocities; clones copy.
- Audio: `triggerVoice(ctx, output, voice, time, velocity = 1)` inserts a scaled gain node
  with `velocity`; `triggerSynth(..., velocity = 1)` multiplies peak gain. `triggerLineStep`
  reads each pitch/step level and passes `velocityGain(level)`. Preview functions accept a
  level so placing accent/ghost previews its loudness. Render uses stored levels.
- Main: `velocityBrush: VelocityLevel = 0`, toolbar select `aria-label="Velocity brush"`
  (`normal|accent|ghost`). `applyCell` helpers take active + level; click resolves target
  (same level -> off, else on at brush level) and records undo; paint sets on at brush level
  or off. Cells get classes `accent` / `ghost` when active and matching level, plus
  `data-velocity`. CSS highlights accents (stronger color/ring) and dims ghosts.
- Storage/share: version 8 includes `drumVelocity` and line `velocity`; absent values
  default to zeros. Share compact encodes velocity rows as digit strings (`0/1/2`), keys
  `dv` for drums and `z` for lines; legacy share payloads default to zeros.

## Risks / Trade-offs

- [Extra brush mode adds a control] → compact select in toolbar; Normal preserves all
  existing click/paint behaviour.
- [Gain >1 may clip with many accents] → master gain unchanged; Web Audio soft-clips at
  destination; 1.4× accent moderate.
