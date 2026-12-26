# Design

## Context

`SavedSession` is `{ steps, bpm, swing, volume, activeLine, pattern: { drums, lines } }`;
`parseSession` in `storage.ts` strictly validates that shape (versions 1–4) and clamps
ranges. Booleans arrays are verbose in JSON, so sharing compresses them to `0`/`1` strings.

## Goals / Non-Goals

**Goals:**

- Short-enough URL fragments (a 16-step 2-line session is roughly 300–500 chars of
  base64url) with strict validation on decode.
- Survive URL length limits for typical sessions (32 steps, a few lines).

**Non-Goals:**

- No server, no compression library, no backwards-compatible link format versioning beyond
  the fields carried (decoder rejects unknown shapes).

## Decisions

**Compact payload (`CompactSession`).** Keys: `s` steps, `b` bpm, `w` swing, `v` volume,
`a` activeLine; `d` = `{ kick, snare, clap, closedHat, openHat, tom }` strings of `0`/`1`
with length `s`; `l` = array of lines `{ w: waveform, c: cutoff, o: octave, d: decay,
m: 0|1 muted, so: 0|1 solo, n: string[] }` where `n` has one `0`/`1` string per synth
pitch row with length `s`. Encode: `JSON.stringify(compact)` -> UTF-8 bytes -> base64url
(`+`→`-`, `/`→`_`, strip `=`).

**`src/share.ts`.**
- `encodeSession(session: SavedSession): string`
- `decodeSession(encoded: string): SavedSession | null`: base64url decode with padding
  restore, JSON parse, structural checks (`s` integer, drums/notes row strings of exact
  length `s`, line count non-empty, waveform/numbers/flags carried through), then builds a
  raw `{ version: 4, ... }` object and validates it with `parseSession` from `storage.ts`
  — one validator for both storage and links.
- `buildShareUrl(baseUrl, session)`: strips any existing fragment from `baseUrl`, appends
  `#p=` + encoded.
- `sessionFromHash(hash)`: returns decoded session when the hash starts with `#p=`.

**Main integration.** Initial state uses `const shared = sessionFromHash(window.location.hash)
?? null; const saved = shared ?? loadSession();`. If `shared` exists, `saveSession(shared)`
immediately and `history.replaceState(null, '', location.pathname + location.search)` to
remove the hash; decoding errors simply yield null so the normal session loads.

**Share control.** Chip `Share` in `presetRow` after Export WAV. Click snapshots the
session (clone pattern), builds URL from `window.location.href`, awaits
`navigator.clipboard.writeText(url)`; success label `Copied!`, failure `Copy failed`; a
single timer restores the `Share` label after 1.5 s.

## Risks / Trade-offs

- [Long sessions exceed browser URL limits] → payload is compact bit-strings; limits are
  tens of KB in modern browsers, well above typical patterns.
- [Tampered hash could crash the app] → decode is fully guarded and delegates to
  `parseSession`; invalid returns null.
- [Clipboard denied in non-secure contexts] → handler catches rejection and reports `Copy
  failed` without throwing.
