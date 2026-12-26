# Design

## Context

`triggerVoice` received only velocity and pan; all drum timbres were hard-coded.
`triggerSynth` always created a lowpass filter. See proposal.md.

## Decisions

- Model: `Pattern.drumSound: Record<Voice, DrumSound>` with tune/decay/tone; defaults
  `{0, 1, 0.5}`; `SynthLine.filterType` default `lowpass`; clone/resize copy both;
  storage v13 parses/clamps; share `dso` arrays `[tune, decay, tonePercent]` and `ft`.
- Voices: `triggerVoice` computes `shape = { ratio: 2^(tune/12), decay, tone }` and passes
  it to kick/snare/clap/hat/tom/rim/cowbell; filters multiply by `(0.5 + tone)`, durations
  multiply by decay, oscillator frequencies multiply by ratio; kick adds click noise when
  tone > 0.5. `SynthParams.filterType` drives `filter.type`.
- `drum-presets.ts`: three kits (808, 909, Lo-fi) and `applyDrumKit`.
- UI: Sound `details.menu` with kit select, header row and per-voice rows (name, three
  ranges with outputs); sync on slot/session/restore; gesture-level undo. Filter select in
  Tone panel, synced per line.
- Calls in preview/live/render pass `drumSound[voice]`; synth presets preserve filterType.

## Risks / Trade-offs

- [Extra menu width] → panel min 470px, scrollable/max-height on mobile.
- [Changing default timbre] → defaults reproduce prior sound (ratio 1, decay 1, tone 0.5).
