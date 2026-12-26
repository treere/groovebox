# quality-gates Specification

## Purpose

Keep the app verified by versioned tests that run locally and in CI before deployment.

## Requirements

### Requirement: Versioned test suite

The repository SHALL include Vitest unit tests for the pattern model, storage migration,
share links and demo songs, plus Playwright e2e tests against the production build
covering direct song links, slots/chain/velocity/echo persistence, keyboard navigation,
MIDI/WAV export and PWA assets. `npm test` SHALL run both suites.

#### Scenario: Unit tests pass

- **WHEN** `npm run test:unit` runs
- **THEN** pattern, storage, share and demo-song tests pass

#### Scenario: E2E tests pass

- **WHEN** `npm run test:e2e` runs against the built app
- **THEN** all browser tests pass including offline reload after service worker install

### Requirement: CI runs tests before deploy

The GitHub Pages workflow SHALL run `npm run check`, unit tests and Playwright e2e tests
before uploading and deploying the Pages artifact.

#### Scenario: Push to main

- **WHEN** a commit is pushed to `main`
- **THEN** the workflow runs check, unit tests, installs Chromium, runs e2e tests and only
  then deploys
