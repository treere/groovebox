# Design

## Context

Initial state comes from `sessionFromHash(#p=…)` or `loadSession()`; the Examples/Song
dropdown applies `buildDemoSession(song)` through `applySession(..., false)` after
`recordHistory()`, and the share feature encodes sessions in `#p=`. See proposal.md.

## Decisions

- `src/demo-songs.ts`: `demoSongFromUrl(hash, search = '')` parses `#song=<id>` or
  `?song=<id>` (case-insensitive id) and returns the matching `DemoSong` or null.
- `src/main.ts` initial load: if there is no `#p=` share session, check
  `demoSongFromUrl(window.location.hash, window.location.search)`; when found use
  `buildDemoSession(song)` as the initial session and `saveSession` it, keeping the URL
  route intact. Otherwise keep the existing share/saved/default order.
- `window.addEventListener('hashchange', ...)`: if the new hash is a valid song route,
  `recordHistory()` then `applySession(buildDemoSession(song), false)`; other hashes are
  ignored (share links remain load-time only).
- Dropdown label text changes from `Song` to `Examples`; `aria-label="Demo song"` and
  placeholder behavior stay unchanged.
- README documents `#song=<id>` with the four ids and an example link.

## Risks / Trade-offs

- [Hash route vs share link] → `#p=` is checked first and demo routing only applies when
  there is no share payload, so existing share links keep working.
- [Local storage overwritten by opening a demo link] → opening a demo link saves that
  song as current session, matching share-link behaviour; URL stays for resharing.
