# landing-page Specification

## Purpose

Give new visitors a clear About page with examples and a direct way to open the
Groovebox studio.

## Requirements

### Requirement: Landing page at root

The site root SHALL show a landing page with an About section, feature cards, four example
cards (Neon Drive, Boom Bap Lounge, Acid Warehouse, Trap Night) linking to
`./app.html#song=<id>` and `./examples/<id>.json`, a primary CTA to `./app.html`, and a
link to GitHub/README.

#### Scenario: Landing links open the studio

- **WHEN** the user clicks the Acid Warehouse "Open in Groovebox" card link
- **THEN** the browser opens `/app.html#song=acid-warehouse` with the Groovebox studio

### Requirement: Studio moved to app.html with redirect

The Groovebox studio SHALL be served at `app.html`; navigating to `/#song=<id>` or
`/?song=<id>` on the landing page SHALL redirect to `app.html` preserving the query/hash.

#### Scenario: Old direct link still works

- **WHEN** a user opens `/#song=trap-night`
- **THEN** they are redirected to `/app.html#song=trap-night` and Trap Night loads
