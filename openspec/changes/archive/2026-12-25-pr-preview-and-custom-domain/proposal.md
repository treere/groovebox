# Proposal

## Why

PRs only had a downloadable dist artifact; reviewers want a public preview URL, and users
need instructions for a custom domain.

## What Changes

- Add `PR Preview` workflow on pull_request/workflow_dispatch: build/check/unit, upload
  `preview-dist-pr-<n>`, optionally deploy to Cloudflare Pages (`groovebox-preview`
  project, branch `pr-<n>`) when `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` secrets
  exist, and comment the preview URL/artifact note on the PR.
- Add `docs/custom-domain.md` with DNS/Pages steps; document both in README.

## Capabilities

### New Capabilities

- `pr-preview-and-custom-domain`: PR preview workflow and custom domain guide.

### Modified Capabilities

None.

## Impact

`.github/workflows/preview.yml`, `docs/custom-domain.md`, README, CHANGELOG, backlog.
Out of scope: provisioning Cloudflare credentials, buying/configuring a domain.
