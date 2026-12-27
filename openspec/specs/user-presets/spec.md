# user-presets Specification

## Purpose

Let users save, reload and delete their own named synth sound presets across sessions.

## Requirements

### Requirement: User preset save/load

Line options SHALL provide a name input, Save preset button, and a persisted list of user
presets with Load and Delete; loading SHALL apply saved synth sound fields undoably.

#### Scenario: Save reload load

- **WHEN** a preset "My Bright" is saved, page reloads and the preset is loaded
- **THEN** it appears in the list and `groovebox/user-presets` contains its name
