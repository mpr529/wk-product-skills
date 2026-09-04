#!/bin/sh

set -eu

REPO_ROOT=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
cd "$REPO_ROOT"

PACK_DIR=$(mktemp -d)
TGZ=""
cleanup() {
  rm -rf "$PACK_DIR"
  if [ -n "$TGZ" ] && [ -f "$TGZ" ]; then
    rm -f "$TGZ"
  fi
}
trap cleanup EXIT

echo "Creating publish tarball with pnpm pack..."
if ! pnpm pack --pack-destination "$PACK_DIR"; then
  echo 'ERROR: pnpm pack failed'
  exit 1
fi

TGZ=$(ls -1 "$PACK_DIR"/*.tgz 2>/dev/null | head -1)

if [ ! -f "$TGZ" ]; then
  echo "ERROR: pnpm pack did not produce a tarball at $TGZ"
  exit 1
fi

echo "Inspecting tarball: $TGZ"
TAR_LIST=$(tar tzf "$TGZ")

if echo "$TAR_LIST" | grep -E '/(evals|eval)/'; then
  echo 'ERROR: evaluation fixtures found in packed tarball'
  exit 1
fi

if ! echo "$TAR_LIST" | grep -q 'ai-quality-workiva/SKILL.md'; then
  echo 'ERROR: expected skill file ai-quality-workiva/SKILL.md not found in packed tarball'
  exit 1
fi

echo 'Package exclusions verified: no evals/ or eval/ paths in publish artifact'
echo 'Positive check passed: ai-quality-workiva/SKILL.md is included'
