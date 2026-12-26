# Contributing

## Setup

```bash
npm ci
npm run dev
```

## Checks

Every change must pass:

```bash
npm run check      # typecheck + Biome + build
npm run test:unit  # Vitest unit tests
npm run test:e2e   # Playwright against the production build
```

`CHROMIUM_PATH=/path/to/chromium npm run test:e2e` uses a local browser instead of
downloading one. E2E port 4173 must be free (or use `reuseExistingServer` outside CI).

## Conventions

- Code and identifiers in English; conversation/docs may be Italian.
- Keep synthesis in `src/voices.ts`, playback in `src/synth-playback.ts`, export in
  `src/render.ts`/`src/midi.ts`, persistence in `src/storage.ts`/`src/share.ts`.
- Each feature goes through an OpenSpec change (`openspec/`), with spec validation
  (`openspec validate --all --strict`) before archiving.
- Add a unit test for pure logic and an e2e test for user-visible behavior.
- Run `npm run lint:fix` before committing; do not lint `openspec/` or `.agents/`.

## Releases

Push a tag `vX.Y.Z` and update `CHANGELOG.md`; the Pages workflow deploys `main`.
