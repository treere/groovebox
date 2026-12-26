# Design

## Context

`main.ts` built a flat header where all controls (tempo/swing/volume/steps, preset
buttons, random/clear, WAV loops, export/share/import) were appended to one `.controls`
flex row, and synth headers mixed line tabs, duplicate/mute/solo/remove and ten controls.
See proposal.md.

## Decisions

**Header.** Create `.top-row` containing `h1`, `.transport-group` (Play, Undo, Redo,
Click) and `details.menu.session-menu`; replace header content with top row plus `.toolbar`
(keeping class `controls` for styling/compat) holding two `.toolbar-group`s: tempo/swing/
volume and steps.

**Drums.** Replace preset buttons with `<select aria-label="Drum preset">` (placeholder
`Preset…`, options from `PRESETS`), resetting to placeholder after apply. Place select,
Random and Clear in `.section-tools` appended to the Drums section header.

**Menus.** Generic `details.menu` + `summary.menu-toggle` + `.menu-panel`; absolute panel
aligned right (session) or left (line). Session menu holds a labelled WAV loops select
plus Export WAV/Share/Export JSON/Import; their click handlers set `sessionMenu.open =
false` before running. Line menu is rebuilt by `renderLineTabs` with `preset synth-duplicate`
and `preset synth-remove` buttons; it therefore closes after an action.

**Synth panels.** `.synth-settings.synth-controls` contains two `.param-panel`s with
`.param-title` and `.param-grid`: Tone (Sound, Waveform, Cutoff, Resonance, Level) and
Shape (Octave, Transpose, Decay/Attack/Arp plus transpose; exact order Octave, Transpose,
Decay, Attack, Arp). Grid 5 columns desktop, 3 columns ≤560 px.

**CSS.** `.toolbar` recessed panel; `.section-head h2::before` colored dots; `.menu`
dropdown panel styling; `.param-panel` cards. Removed `.synth-tools` / old
`.synth-controls` grid rules (`.synth-controls` kept as compatibility hook on the settings
wrapper).

## Risks / Trade-offs

- [Hidden menu items need two taps] → only low-frequency/file and destructive line actions
  are hidden; Mute/Solo/Add stay visible.
- [Dropdown menus overlay the grid] → action handlers close the menu; panel uses z-index
  30 and shadows.
- [Old tests querying removed `.controls`/`.synth-controls`] → toolbar keeps `controls`
  class and settings wrapper keeps `synth-controls` class.
