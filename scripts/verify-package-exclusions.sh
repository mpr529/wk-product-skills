#!/bin/sh

set -eu

REPO_ROOT=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
cd "$REPO_ROOT"

DRY_RUN_LOG=$(mktemp)
TGZ=""
cleanup() {
  rm -f "$DRY_RUN_LOG"
  if [ -n "$TGZ" ] && [ -f "$TGZ" ]; then
    rm -f "$TGZ"
  fi
}
trap cleanup EXIT

echo "Checking publish tarball with pnpm pack --dry-run..."
pnpm pack --dry-run 2>&1 | tee "$DRY_RUN_LOG"

if grep -E '/(evals/|eval/)' "$DRY_RUN_LOG"; then
  echo 'ERROR: evaluation fixtures found in pnpm pack --dry-run output'
  exit 1
fi

echo "Creating tarball for inspection..."
pnpm pack >/dev/null 2>&1
TGZ=$(ls -1 workiva-wk-product-skills-*.tgz 2>/dev/null | head -1)
if [ -z "$TGZ" ]; then
  TGZ=$(ls -1 *.tgz 2>/dev/null | head -1)
fi
if [ -z "$TGZ" ] || [ ! -f "$TGZ" ]; then
  echo 'ERROR: pnpm pack did not produce a tarball'
  exit 1
fi

if tar tzf "$TGZ" | grep -E '/(evals/|eval/)'; then
  echo 'ERROR: evaluation fixtures found in packed tarball'
  exit 1
fi

if tar tzf "$TGZ" | grep -F 'ai-quality-workiva/evals/'; then
  echo 'ERROR: ai-quality-workiva/evals fixture directory found in packed tarball'
  exit 1
fi

echo 'Package exclusions verified: no evals/ or eval/ paths in publish artifact'
