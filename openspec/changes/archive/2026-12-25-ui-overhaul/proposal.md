# Proposal

## Why

Every control had the same pill visual weight in one long wrapping row: preset buttons,
session actions, line actions and ten synth parameters looked like one blob of buttons, so
users could not tell transport from sound design, or pattern tools from file actions.

## What Changes

- Header becomes a clear top row (title, transport Play/Undo/Redo/Click, Session menu)
  plus a recessed toolbar grouping Tempo, Swing, Volume and Steps.
- Drums section gets its own toolbar with a Drum preset dropdown (replacing four preset
  buttons), Random and Clear.
- Session actions (WAV loops, Export WAV/JSON, Import, Share) live in a collapsible
  `Session` menu that closes after an action.
- Synth line tabs stay visible with Add/Mute/Solo; Duplicate and Remove move into a
  collapsible `Line` menu. Synth parameters split into labelled **Tone** and **Shape**
  panels.
- Drums and Synth sections get distinct accent dots and aligned section toolbars.

## Capabilities

### New Capabilities

- `workspace-layout`: structure, grouping and disclosure of controls across header,
  Drums and Synth sections.

### Modified Capabilities

None.

## Impact

`src/main.ts` (DOM structure, preset select, session/line menus, Tone/Shape panels),
`src/style.css` (top row, toolbar, menus, parameter panels, section accents). No storage,
audio or playback behaviour change. Out of scope: theming, drag-and-drop layout, keyboard
navigation redesign.
