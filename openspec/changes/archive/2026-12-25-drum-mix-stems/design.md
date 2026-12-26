# Design

## Context

Pattern holds drums, drumVelocity and lines; playback/render iterate VOICES; Session menu
has WAV/MIDI/JSON export. See proposal.md.

## Decisions

- Model: `Pattern.drumMix: Record<Voice, {muted, solo, volume}>`; `emptyDrumMix()`,
  `isVoiceAudible(pattern, voice)` (any solo -> solo only, else not muted). Copied by
  clone/resize; presets preserve mix; clear/randomize keep mix.
- Storage v9: parse `drumMix` per voice with defaults; share compact `dm` per voice
  `{m,s,v}` (v percent); legacy payloads default.
- Audio: live scheduler, previewDrum and renderSessionWav multiply velocity gain by
  `drumMix[voice].volume` and skip inaudible voices.
- UI: `details.menu.drum-mix-menu` in Drums tools with 8 rows (name, M, S, range, readout);
  handlers record history, mutate mix, sync controls and persist; `syncDrumMixControls`
  called on init, slot switch, restore and applySession.
- Stems: `renderStems(options)` filters a clone per track (only target drum voice or synth
  line audible, others muted), calls `renderSessionWav` with repeats 1, returns named WAV
  blobs; `src/zip.ts` writes a store-only ZIP (CRC32, local headers, central directory,
  EOCD); Session menu button downloads `groovebox-stems.zip`.

## Risks / Trade-offs

- [Stems render time] → 8 + N offline renders; button shows Rendering… and disables.
- [ZIP size] → store-only (no compression) is simple and WAVs are large anyway.
