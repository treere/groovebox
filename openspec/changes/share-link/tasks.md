# Tasks

## 1. Share codec

- [ ] 1.1 Add `src/share.ts` with compact base64url encode/decode, URL helpers and validation via `parseSession`; verify `npm run check` passes

## 2. UI and initial load

- [ ] 2.1 Add the Share chip with clipboard copy, Copied!/Copy failed feedback and timer reset in `src/main.ts`; verify `npm run check` passes
- [ ] 2.2 Load initial state from a valid `#p=` hash, persist it and clear the hash; ignore invalid hashes; verify `npm run check` passes

## 3. Verification

- [ ] 3.1 Browser tests: Share captures clipboard URL with `#p=` encoding the edited session and short feedback label; opening that URL in a fresh context restores full session, clears the hash and persists across reload; invalid/tampered hashes fall back to defaults/saved without errors; verify zero app console errors and `npm run check` green

## Workflow follow-up

- Sync the delta spec into `openspec/specs/` and archive the change.
