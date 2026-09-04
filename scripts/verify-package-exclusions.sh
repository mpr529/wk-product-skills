#!/bin/sh

set -eu

REPO_ROOT=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
cd "$REPO_ROOT"

CANARY_FIXTURE='ai-quality-workiva/evals/evals.json'
KNOWN_SKILL='jtbd-workiva/SKILL.md'
MIN_TARBALL_ENTRIES=40

DRY_RUN_LOG=$(mktemp)
PACK_LOG=$(mktemp)
MANIFEST=$(mktemp)
TGZ=""
cleanup() {
  rm -f "$DRY_RUN_LOG" "$PACK_LOG" "$MANIFEST"
  if [ -n "$TGZ" ] && [ -f "$TGZ" ]; then
    rm -f "$TGZ"
  fi
}
trap cleanup EXIT

print_tarball_manifest() {
  if [ -n "$TGZ" ] && [ -f "$TGZ" ]; then
    echo 'Tarball manifest:'
    tar tzf "$TGZ"
  fi
}

fail_with_manifest() {
  echo "$1"
  print_tarball_manifest
  exit 1
}

check_skill_directory_naming() {
  echo 'Checking top-level skill directories match package files naming patterns...'
  for dir in */; do
    case "$dir" in
      .cursor/|.claude/|context/|scripts/) continue ;;
    esac
    if [ -f "${dir}SKILL.md" ]; then
      dirname=${dir%/}
      case "$dirname" in
        *-workiva|wk-*)
          ;;
        *)
          echo "ERROR: top-level skill directory '$dirname' does not match *-workiva or wk-*; rename it or extend package.json files"
          exit 1
          ;;
      esac
    fi
  done
}

check_skill_directory_naming

if [ ! -f "$CANARY_FIXTURE" ]; then
  echo "ERROR: canary fixture missing from working tree: $CANARY_FIXTURE"
  exit 1
fi

echo "Checking publish tarball with pnpm pack --dry-run..."
if ! pnpm pack --dry-run >"$DRY_RUN_LOG" 2>&1; then
  echo 'ERROR: pnpm pack --dry-run failed'
  cat "$DRY_RUN_LOG"
  exit 1
fi

if grep -E '/(evals/|eval/)' "$DRY_RUN_LOG"; then
  echo 'ERROR: evaluation fixtures found in pnpm pack --dry-run output'
  exit 1
fi

echo "Creating tarball for inspection..."
if ! pnpm pack >"$PACK_LOG" 2>&1; then
  echo 'ERROR: pnpm pack failed'
  cat "$PACK_LOG"
  exit 1
fi

TGZ=$(ls -1 workiva-wk-product-skills-*.tgz 2>/dev/null | head -1)
if [ -z "$TGZ" ]; then
  TGZ=$(ls -1 *.tgz 2>/dev/null | head -1)
fi
if [ -z "$TGZ" ] || [ ! -f "$TGZ" ]; then
  echo 'ERROR: pnpm pack did not produce a tarball'
  cat "$PACK_LOG"
  exit 1
fi

tar tzf "$TGZ" >"$MANIFEST"

if grep -E '/(evals/|eval/)' "$MANIFEST"; then
  fail_with_manifest 'ERROR: evaluation fixtures found in packed tarball'
fi

if grep -F 'ai-quality-workiva/evals/' "$MANIFEST"; then
  fail_with_manifest 'ERROR: ai-quality-workiva/evals fixture directory found in packed tarball'
fi

if ! grep -F "$KNOWN_SKILL" "$MANIFEST" >/dev/null; then
  fail_with_manifest "ERROR: expected shipped file missing from tarball: $KNOWN_SKILL"
fi

ENTRY_COUNT=$(wc -l <"$MANIFEST" | tr -d ' ')
if [ "$ENTRY_COUNT" -lt "$MIN_TARBALL_ENTRIES" ]; then
  fail_with_manifest "ERROR: tarball contains only $ENTRY_COUNT entries (minimum $MIN_TARBALL_ENTRIES)"
fi

echo 'Package exclusions verified: no evals/ or eval/ paths in publish artifact'
