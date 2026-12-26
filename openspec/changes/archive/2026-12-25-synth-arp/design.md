# Design

## Context

Scheduler callback and WAV render each iterate lines and trigger every active note at the
step time. Lines have waveform/cutoff/octave/transpose/decay/attack/resonance/level/mute/
solo. Storage is version 6. See proposal.md.

## Decisions

**Model (`pattern.ts`).** `SYNTH_ARP_MODES = ['off', 'up', 'down'] as const`, type
`SynthArp`, default `'off'`; `SynthLine.arp: SynthArp`; `createSynthLine` sets `arp:
'off'`; `resizePattern`, `clonePattern`, `duplicateSynthLine` copy it. `isSynthArp` helper
if useful for storage validation.

**Playback helper (`src/synth-playback.ts`).** `triggerLineStep(ctx, output, line, step,
time, stepDuration)` collects active MIDI pitches for the step. If none, return. If arp is
`off` or there is a single pitch, trigger all at `time` (same as before). Else order
ascending (`up`) or descending (`down`), spacing `stepDuration / count`, and trigger each
at `time + index * spacing` with shifted MIDI and `synthParamsForLine(line)`. Main's
scheduler callback and `renderSessionWav` both call this helper, so live playback and WAV
export share arpeggio behaviour.

**Storage/share.** Version 7, supported 1–7. Missing `arp` defaults to `'off'`; present
must be one of the three strings (else payload rejected). Share compact line key `p`
carries arp; decode passes it through; raw version 7.

**UI.** Arp select (`aria-label="Synth arpeggiator"`, options from `SYNTH_ARP_MODES`) in a
`.control` group labelled `Arp` appended to synth controls; change sets
`currentLine().arp`, persists; `syncSynthControls` updates it per tab.

## Risks / Trade-offs

- [Dense chords with long decay overlap more notes] → spacing divides the step among the
  chord notes, same note budget as a chord.
- [Arp on 32 steps / fast BPM] → note count per step is bounded by 12 pitches.
