# share-link Specification

## Purpose

Makes a session portable as a URL: a Share control encodes the current pattern and
settings into the link fragment and opening such a link restores it locally.

## Requirements

### Requirement: Copy share link

The interface SHALL provide a Share control that encodes the editable session into the URL
fragment `#p=<base64url>` and copies the resulting full URL to the clipboard. On success
the control SHALL show `Copied!` briefly; when the clipboard is unavailable it SHALL show
`Copy failed`; both SHALL return to `Share` without errors.

#### Scenario: Copy a link with the session

- **WHEN** the user has edited the pattern and presses Share
- **THEN** the clipboard receives the page URL with a `#p=` fragment encoding steps,
  tempo, swing, volume, selected line, drums and every synth line, and the button briefly
  shows `Copied!`

#### Scenario: Clipboard failure is reported

- **WHEN** the clipboard write rejects and the user presses Share
- **THEN** the button shows `Copy failed`, returns to `Share` and no error interrupts the
  app

### Requirement: Load session from share link

When the page opens with a valid `#p=` fragment, the app SHALL restore the encoded session
as the current editable state, persist it to local storage and remove the fragment from
the address bar. A missing or invalid fragment SHALL be ignored and the normal saved or
default session SHALL load without errors.

#### Scenario: Open a shared link

- **WHEN** the app is opened with a link produced by Share
- **THEN** the step count, tempo, swing, volume, selected line, drum and synth notes and
  all line settings match the shared session and the hash is cleared from the URL

#### Scenario: Shared session survives reload

- **WHEN** a shared link has been opened and the page is reloaded later
- **THEN** the same session loads from local storage even without the hash

#### Scenario: Invalid hash falls back

- **WHEN** the URL has a malformed or tampered `#p=` fragment
- **THEN** the app loads the normal saved or default session without console errors
