#!/usr/bin/env bash
# Verify the npm pack tarball excludes development-only evaluation assets.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

VERSION="$(node -pe "require('./package.json').version")"
TARBALL="workiva-wk-product-skills-${VERSION}.tgz"
rm -f "$TARBALL"

pack() {
  if command -v pnpm >/dev/null 2>&1; then
    if pnpm pack >/dev/null 2>/dev/null; then
      return 0
    fi
  fi

  npm pack >/dev/null
}

pack
trap 'rm -f "$TARBALL"' EXIT

if [[ ! -f "$TARBALL" ]]; then
  echo "error: expected tarball $TARBALL after pack" >&2
  exit 1
fi

mapfile -t ENTRIES < <(tar tzf "$TARBALL" | sed 's|^package/||')

fail=0

contains_excluded_path() {
  local path="$1"
  case "$path" in
    evals/*|*/evals/*|*/evals)
      return 0
      ;;
    test-files/*|*/test-files/*|*/test-files)
      return 0
      ;;
    */eval-fixtures/*|eval-fixtures/*)
      return 0
      ;;
    *.eval.json|*.eval.yaml|*.eval.yml|*/*.eval.json|*/*/*.eval.json|*/*/*/*.eval.json)
      return 0
      ;;
  esac
  return 1
}

for entry in "${ENTRIES[@]}"; do
  [[ -z "$entry" ]] && continue
  if contains_excluded_path "$entry"; then
    echo "error: excluded development asset found in package: $entry" >&2
    fail=1
  fi
done

skill_count="$(printf '%s\n' "${ENTRIES[@]}" | rg -c '^skills/.+/SKILL\.md$' || true)"
if [[ "$skill_count" -lt 1 ]]; then
  echo "error: package must include at least one skill under skills/" >&2
  fail=1
fi

if [[ "$fail" -ne 0 ]]; then
  exit 1
fi

echo "package contents verified: ${#ENTRIES[@]} paths, ${skill_count} skills, no eval assets"
