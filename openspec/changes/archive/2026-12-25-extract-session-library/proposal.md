# Proposal

## Why

Session library parsing/serialization lived inline in main.ts without unit tests.

## What Changes

- Extract `src/session-library.ts`: LIBRARY_KEY, LibraryEntry, parseLibrary,
  serializeLibrary, upsertLibraryEntry, removeLibraryEntry; main uses parse/serialize;
  add unit tests.

## Capabilities

### New Capabilities

- `extract-session-library`: second refactor module from main.ts.

### Modified Capabilities

None.

## Impact

`src/session-library.ts`, `src/main.ts`, `tests/unit/session-library.test.ts`, CHANGELOG.
Out of scope: grid/audio/toolbar module extraction.
