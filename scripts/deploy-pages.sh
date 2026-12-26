#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npm run build

TMP="$(mktemp -d)"
cleanup() {
  cd "$ROOT"
  git worktree remove --force "$TMP" >/dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT

git worktree add --detach "$TMP" >/dev/null
cd "$TMP"
git checkout --orphan gh-pages >/dev/null 2>&1
git rm -rf . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R "$ROOT/dist/." .
touch .nojekyll
git add -A
git commit -q -m "deploy: publish Groovebox to GitHub Pages"
git push --force origin gh-pages
