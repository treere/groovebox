# Proposal

## Why

Patterns are trapped on one device: to move a groove from phone to desktop you would have
to rebuild it. A Share control that copies a self-contained link makes sessions portable
with zero backend, and opening the link restores the whole session.

## What Changes

- A `Share` chip next to Export WAV encodes the current session (steps, tempo, swing,
  volume, selected line, drums and every synth line with notes/settings/mute/solo) into a
  compact URL hash (`#p=<base64url>`) and copies the full link to the clipboard, showing
  `Copied!` briefly (or `Copy failed` when the clipboard is unavailable).
- Opening a link with a valid `#p=` hash restores that session, overrides and saves it
  locally, then removes the hash from the address bar; an invalid hash is ignored without
  errors.
- New `src/share.ts` handles compact encoding/decoding and reuses the existing strict
  session validator.

## Capabilities

### New Capabilities

- `share-link`: copy and open links that carry a complete session.

### Modified Capabilities

None.

## Impact

New `src/share.ts`; `src/main.ts` (Share chip, initial state from hash, hash cleanup).
No storage format change (decoded payload is validated through `parseSession`). Out of
scope: server-side short links, passphrase protection, QR codes, merge with local session.
