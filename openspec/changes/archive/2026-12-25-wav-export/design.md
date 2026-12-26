# Design

## Context

Voices are one-shot factories scheduled at explicit times on any `BaseAudioContext`, so
they already work with an `OfflineAudioContext`. `stepDuration` and `swingOffset` are pure
helpers in `scheduler.ts`. See proposal.md.

## Goals / Non-Goals

**Goals:**

- Reuse `triggerVoice`/`triggerSynth` unchanged; no duplicate synthesis recipes.
- Deterministic file format with a hand-written PCM encoder.

**Non-Goals:**

- No MP3/OGG, no multi-loop export, no progress bar, no server upload.

## Decisions

**`src/render.ts`.**
- `renderSessionWav({ steps, bpm, swing, pattern }): Promise<Blob>`
- Constants: `SAMPLE_RATE = 44100`, `START_DELAY = 0.05`, `TAIL = 1.5`.
- Duration `START_DELAY + steps * stepDuration(bpm) + TAIL`; render buffer length
  `Math.ceil(duration * SAMPLE_RATE)` on `new OfflineAudioContext(2, length, SAMPLE_RATE)`.
- Master gain 0.8 → destination. For each step `i` (0..steps-1): time =
  `START_DELAY + i * stepDuration(bpm) + (i % 2 === 1 ? swingOffset(bpm, swing) : 0)`;
  trigger active drum voices and active notes of each unmuted line with its parameters and
  `midi + 12 * octave`.
- `await ctx.startRendering()` then `encodeWav(buffer)`.
- `encodeWav`: standard 44-byte RIFF/WAVE header (PCM format 1, channels, sample rate,
  byte rate, block align, 16-bit), then interleaved int16 little-endian samples clamped to
  [-1, 1] scaled by 0x8000 (negative) / 0x7fff (positive). Returns `Blob` with type
  `audio/wav`.

**UI.** `Export WAV` chip appended to `presetRow` after Clear (`.preset.export-wav`,
`title="Download the current loop as a WAV file"`). Click handler:
- guards against concurrent renders (`rendering` flag), disables the chip and shows
  `Rendering…` while working;
- snapshots the parameters and `clonePattern(pattern)` when starting;
- creates an object URL, clicks a temporary `<a download="drum-machine-loop.wav">`, removes
  it and revokes the URL after a short delay;
- restores label/enabled in `finally`.

Offline rendering touches no live context or scheduler, so playback continues unaffected.

## Risks / Trade-offs

- [Long loops at 32 steps and 40 BPM take a moment to render] → offline render is much
  faster than real time and the chip shows `Rendering…` while busy.
- [Blob URL leak on Safari] → revoke after 1 s; the click already started the download.
- [Clipping] → master gain 0.8 and per-voice peaks (synth 0.25) keep summed levels mostly
  in range; the encoder clamps anything above ±1.
