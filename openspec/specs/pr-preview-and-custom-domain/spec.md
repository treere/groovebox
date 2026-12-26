# pr-preview-and-custom-domain Specification

## Purpose

Give PRs a public preview path when credentials are available and document custom domain
setup.

## Requirements

### Requirement: PR preview workflow

On pull requests (and manual dispatch) the workflow SHALL run check and unit tests, upload
a `preview-dist-pr-<n>` artifact, deploy `dist` to Cloudflare Pages project
`groovebox-preview` on branch `pr-<n>` when Cloudflare secrets are configured, and comment
the preview URL (or artifact note) on the PR.

#### Scenario: PR with Cloudflare secrets

- **WHEN** a PR runs with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`
- **THEN** the workflow deploys and comments `https://pr-<n>.groovebox-preview.pages.dev`

### Requirement: Custom domain guide

The repository SHALL document DNS CNAME/A records, GitHub Pages custom domain/HTTPS
settings and optional `public/CNAME` in `docs/custom-domain.md`.

#### Scenario: Follow the guide

- **WHEN** a maintainer follows the guide
- **THEN** the Pages site is reachable on the custom domain without workflow changes
