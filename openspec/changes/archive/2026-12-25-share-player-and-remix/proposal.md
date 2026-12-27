# Proposal

## Why

Shared links opened the full editor, and demo songs had no one-tap remix entry.

## What Changes

- Add `player.html` + `src/player.ts`: decode `#p=`/`#z=` session, render loops with
  `renderSessionWav` (2 repeats, same chain/slots/effects), one Play/Pause button, link to
  editor; friendly message when no session.
- Add `?simple=1` query handling in app to force Simple mode; landing example cards add
  **Remix** links.
- Add Vite player input and e2e test.

## Capabilities

### New Capabilities

- `share-player-and-remix`: lightweight shared loop player and remix entry links.

### Modified Capabilities

None.

## Impact

`player.html`, `src/player.ts`, `vite.config.ts`, `src/main.ts`, `index.html`, tests,
README, CHANGELOG. Out of scope: streaming live synth player, QR cover image/session name.
