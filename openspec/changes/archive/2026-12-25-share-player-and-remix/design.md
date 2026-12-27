# Design

## Context

Share URLs open app.html; no lightweight player; demos open full editor. See proposal.md.

## Decisions

- Vite adds `player` entry; player.ts uses `sessionFromHash` + `renderSessionWav` with
  repeats 2 and all session globals, creates `<audio loop>` blob URL, toggles Play/Pause.
- `main.ts` sets `simpleMode = true` when query `simple=1`.
- Landing cards add Remix link before JSON.
- E2E checks Simple mode via query and player no-session message.

## Risks / Trade-offs

- [Offline render time before play] → button shows Rendering… until blob ready.
- [Sample imports not in link] → player uses synthesis fallback like editor share.
