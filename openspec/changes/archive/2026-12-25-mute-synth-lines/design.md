# Design

## Context

`SynthLine` currently holds `waveform`, `cutoff` and `notes`; playback loops every line
in the scheduler callback; storage validates a version 1 payload with those fields. See
proposal.md.

## Goals / Non-Goals

**Goals:**

- Minimal data addition (`muted: boolean`) with backward-compatible load.
- Mute control visible next to the existing line actions without a second row.

**Non-Goals:**

- No drum mute, solo or per-line volume.

## Decisions

**Model.** `SynthLine` gains `muted: boolean`. `createSynthLine` sets `muted: false`;
`resizePattern` copies `waveform`, `cutoff`, `muted` while resizing `notes`.

**Playback and preview.** The scheduler callback skips lines where `muted` is true before
iterating notes. `previewSynth` ignores `muted` so auditioning works on a muted line.

**UI.** `renderLineTabs` adds a `Mute` chip (`.synth-tab.synth-mute`) after `+ Add` and
before `Remove`; it carries `aria-pressed` and an `active` class equal to the selected
line's `muted`. Muted line tabs get a `muted` class (dimmed, struck-through text) so the
state is visible from any selected line. Clicking Mute flips `currentLine().muted` and
calls `refreshSynthLineUi()`, which re-renders tabs, syncs controls, rebuilds grids and
persists. The chip stays visible even with one line, so the synth can be silenced while
drums keep playing.

**Storage.** `STORAGE_VERSION` becomes 2. `saveSession` writes `version: 2` including
`muted`. `parseSession` accepts version 1 or 2: for version 1, a missing `muted` on a
line defaults to `false`; when `muted` is present it must be a boolean (otherwise the
payload is rejected and defaults are loaded). The returned session is version-agnostic
(the app state object only), so the rest of the app is unchanged.

## Risks / Trade-offs

- [Existing users lose their saved session on schema bump] → version 1 payloads are
  accepted and migrated on read; the next change writes version 2.
- [Muted line looks editable but silent] → tab is visibly dimmed/struck and Mute chip is
  active; previews stay audible by design.
