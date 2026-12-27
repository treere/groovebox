# Proposal

## Why

Storage parsing had happy-path tests but little coverage for corrupted/unsupported payloads
and non-finite numbers.

## What Changes

- Add `tests/unit/storage-compat.test.ts` covering malformed/null/unknown versions, wrong
  step counts, NaN/Infinity bpm/swing, invalid volume, clamp and serialized version stamp.

## Capabilities

### New Capabilities

- `storage-compat-tests`: storage parser hardening tests.

### Modified Capabilities

None.

## Impact

`tests/unit/storage-compat.test.ts`, CHANGELOG. Out of scope: migration fixtures per
version, grid/audio refactors.
