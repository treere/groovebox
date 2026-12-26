# Spec Delta

## ADDED Requirements

### Requirement: Arp mode persists

The saved session SHALL store each synth line's arpeggiator mode with the other line
settings; older versions SHALL load it as `off`.

#### Scenario: Arp mode survives reload

- **WHEN** a line's arp mode is set to `down` and the page reloads
- **THEN** the Arp selector shows `down` and playback arpeggiates descending

#### Scenario: Version 6 save still loads

- **WHEN** local storage holds a version 6 session without arp fields
- **THEN** every synth line loads with arp `off`
