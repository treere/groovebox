# sw-network-first-update Specification

## Purpose

Ensure deployed updates reach returning users instead of stale cached HTML.

## Requirements

### Requirement: Network-first navigation

The service worker SHALL fetch navigation requests from the network first, cache the
fresh HTML under the page target, and fall back to cached HTML when offline.

#### Scenario: Online reload gets fresh HTML

- **WHEN** the app is reloaded online
- **THEN** the network response is used and cached

### Requirement: Auto-reload on update

Pages SHALL reload once when a new service worker takes control if a controller already
existed before registration.

#### Scenario: Phone updates after deploy

- **WHEN** a new sw.js is deployed and the page reloads
- **THEN** the new worker activates and the page reloads with the new HTML/assets
