# offline-app Specification

## Purpose

Let Groovebox be installed like an app and reopened without a network connection.

## Requirements

### Requirement: Web app manifest and icons

The production build SHALL serve `manifest.webmanifest` with name, start URL, standalone
display, theme colors and 192/512 PNG icons, linked from `index.html` with theme-color and
apple-touch-icon.

#### Scenario: Manifest is linked and served

- **WHEN** the production page loads
- **THEN** `link[rel=manifest]` points to `./manifest.webmanifest` and the manifest and
  icons return 200

### Requirement: Offline service worker

A service worker SHALL be registered in production builds, precache the app shell and
hashed assets, serve cached responses offline and fall back to the cached index for
navigation.

#### Scenario: Offline reload works

- **WHEN** the app loads once in production, the service worker activates, and the browser
  goes offline and reloads
- **THEN** the Groovebox UI still renders from cache
