# pwa-update-toast-rec-playback Specification

## Purpose

Avoid interrupting sessions on SW update and let users replay the latest recording in a loop while still downloading it.

## Requirements

### Requirement: Update toast

`registerServiceWorker` SHALL show a New version available toast with Reload button on
controllerchange when previously controlled instead of reloading automatically.

#### Scenario: Update toast appears

- **WHEN** a controlled page gets a new service worker
- **THEN** toast appears with Reload button and no reload happens until click

### Requirement: Recording playback

After recording stops, a Play recording button SHALL appear and toggle looping playback of
the recorded WebM; download still occurs.

#### Scenario: Record then play

- **WHEN** Record audio is stopped
- **THEN** WebM downloads and Play recording button is visible and loops the blob
