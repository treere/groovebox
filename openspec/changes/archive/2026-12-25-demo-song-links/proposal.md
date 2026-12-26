# Proposal

## Why

Built-in demo songs can only be loaded from the dropdown; links cannot point straight at
an example. A URL route such as `#song=trap-night` makes an example immediately loadable
and shareable, while the Examples dropdown stays the in-app entry point.

## What Changes

- Support direct demo song links using `#song=<id>` (and `?song=<id>`), loading the
  built-in song on page open, saving it locally and keeping the route URL shareable.
- Handle `hashchange` to load a demo song when the hash changes in the same tab.
- Rename the toolbar Song label to Examples and document the link format in README.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `demo-songs`: direct URL loading of built-in example songs.

## Impact

`src/demo-songs.ts` (URL parser), `src/main.ts` (initial state, hashchange, label),
`README.md`. No storage version change. Out of scope: changing share-link `#p=` format.
