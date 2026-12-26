# Design

## Context

Chain is a string parsed by scheduler/render/MIDI; slots already carry per-slot steps/BPM.
See proposal.md.

## Decisions

- Model: `SongSection {slot, repeats}`; `SavedSession.song`; storage v15 validates array
  length/slot/repeats; share encodes `sg: [[slot, repeats], ...]`; default [].
- Main state `song`, `songSectionIndex`, `songRepeatIndex`; `songToChain` expands sections
  to letters; `effectiveChain()` returns expanded song or chain; export WAV/MIDI/stems use
  it; snapshot/restore/applySession include song and reset playback position.
- Scheduler callback: at step 0, if song non-empty advance repeat/section and switch slot
  via `switchSlotForChain`; else existing chain logic. Stop/start reset indices.
- UI: `details.song-menu` in toolbar with hint, section rows (slot select, repeats number,
  up/down/remove), add row (slot, repeats, Add section) and Clear; `renderSongSections`
  updates summary `Song (N)` and is called on init/applySlotChanges/edits.
- Tests: storage/share round-trip and defaults; e2e add/reorder/reload persistence.

## Risks / Trade-offs

- [Song overrides chain silently] → hint text in menu and summary count; clearing song
  restores chain.
- [Long songs in export] → repeats expand to chain string; render/MIDI already iterate
  arbitrary chain length.
