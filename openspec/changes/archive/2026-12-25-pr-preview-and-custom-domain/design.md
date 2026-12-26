# Design

## Context

CI uploads `preview-dist`; no PR comment or public URL. GitHub Pages preview deployments
are alpha/not public, so Cloudflare Pages is used optionally. See proposal.md.

## Decisions

- `preview.yml`: permissions contents read + pull-requests write; concurrency per PR;
  steps checkout/setup-node/npm ci/check/unit/upload-artifact; Cloudflare step gated on
  `env.CF_TOKEN`/`env.CF_ACCOUNT` from secrets; `wrangler pages deploy dist
  --project-name=groovebox-preview --branch=pr-<n>`; github-script comments URL or
  artifact note.
- `docs/custom-domain.md`: DNS CNAME to `treere.github.io`, Pages custom domain + HTTPS,
  optional `public/CNAME`; README links.
- Manual `workflow_dispatch` allows testing the workflow without a PR.

## Risks / Trade-offs

- [Secrets absent] → workflow still uploads artifact and comments instructions; no public
  URL until secrets are configured.
- [Cloudflare project must exist] → wrangler creates/uses `groovebox-preview`; first deploy
  may require project creation in Cloudflare dashboard.
