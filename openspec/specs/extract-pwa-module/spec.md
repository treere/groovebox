# extract-pwa-module Specification

## Purpose

Move offline indicator and service-worker registration/update handling out of main.ts while preserving offline and auto-update behaviour.

## Requirements

### Requirement: PWA setup helpers

`setupOfflinePill` SHALL show pill when offline and toggle on offline/online events;
`registerServiceWorker` SHALL register ./sw.js in production, reload on controllerchange
when previously controlled, and check updates.

#### Scenario: Offline and SW still work

- **WHEN** app is loaded in production and goes offline
- **THEN** manifest/SW are served and app works offline after SW install
