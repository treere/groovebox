# Tasks

- [ ] 1.1 Add note-length constants, type, normalization, model rows and copy/resize/clear behavior in `src/pattern.ts`; verify `npm run check` passes
- [ ] 1.2 Implement gate/sustain envelope in `src/voices.ts` and apply per-cell length in `src/synth-playback.ts`; add unit coverage for default vs sustained gate; verify `npm run check` passes
- [ ] 1.3 Bump storage to v20, parse/serialize `noteLength`, encode/decode share `ln`, scale MIDI note-off, and regenerate `public/examples/*.json`; verify `npm run test:unit` and `npm run check` pass
- [ ] 1.4 Add selected-synth tracking, Performance panel `Note length` selector, sustained/short cell markers and CSS in `src/main.ts`/`src/style.css`; add e2e tests for setting, persistence, undo and markers; verify `PLAYWRIGHT_BROWSERS_PATH=/opt/data/cache/pw-browsers npm run test:e2e` passes
- [ ] 1.5 Update README/CHANGELOG, run full checks, archive the change and run `openspec validate --all --strict`
