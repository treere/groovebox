# simple-mode-and-share-compression Specification

## Purpose

Reduce visual density for casual use and keep long sessions shareable via QR.

## Requirements

### Requirement: Simple mode

A Simple toggle in the header SHALL hide advanced controls (`.midi-button`,
`.midi-learn-button`, `.midi-sync-button`, `.perf-menu`, `.samples-menu`, `.song-menu`,
`.recording-group`, `.panel-mod`, `.panel-fx`) and persist in localStorage.

#### Scenario: Toggle Simple mode

- **WHEN** Simple is clicked
- **THEN** MIDI and Mod panel are hidden; reload keeps Simple active

### Requirement: Compressed share links

`buildCompressedShareUrl` SHALL produce `#z=` links using LZ-string; `sessionFromHash`
SHALL decode both `#p=` and `#z=`; the QR modal SHALL use the compressed URL when the
normal URL exceeds ~2900 chars and compression shortens it.

#### Scenario: Compressed round-trip

- **WHEN** a session is encoded with `#z=` and loaded
- **THEN** the decoded session matches the original
