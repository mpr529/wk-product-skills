#!/bin/sh
# Verify development-only paths are excluded from published packages.
#
# Uses the repository's .artifactignore (gitignore syntax) as the single source
# of truth — the same file Workiva/gha-store-artifacts reads when storing
# release artifacts.
#
# Usage: sh scripts/verify-release-artifacts.sh

set -eu

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
ARTIFACT_IGNORE="$REPO_ROOT/.artifactignore"

require_pattern() {
  pattern="$1"
  if ! grep -qF "$pattern" "$ARTIFACT_IGNORE"; then
    echo "Missing required .artifactignore pattern: $pattern" >&2
    exit 1
  fi
}

is_release_excluded() {
  path="$1"
  git -C "$REPO_ROOT" -c "core.excludesFile=$ARTIFACT_IGNORE" \
    check-ignore -q --no-index "$path"
}

[ -f "$ARTIFACT_IGNORE" ] || {
  echo "Missing .artifactignore at repository root" >&2
  exit 1
}

require_pattern 'evals/'
require_pattern '**/evals/**'
require_pattern 'EVAL.md'
require_pattern '**/EVAL.md'

failures=0

while IFS= read -r tracked; do
  [ -n "$tracked" ] || continue
  case "$tracked" in
    */evals/*|*/evals|evals/*|evals|*/EVAL.md|EVAL.md)
      if ! is_release_excluded "$tracked"; then
        echo "Tracked eval asset is not excluded from release artifacts: $tracked" >&2
        failures=$((failures + 1))
      fi
      ;;
  esac
done <<EOF
$(git -C "$REPO_ROOT" ls-files)
EOF

for fixture in \
  'skills/example/evals/scenarios/sample.json' \
  'product-brief-workiva/EVAL.md' \
  '.github/scripts/skill-scanner/scan_skill.py' \
  'skill-scan-report.md'
do
  if ! is_release_excluded "$fixture"; then
    echo "Fixture should be excluded but is not: $fixture" >&2
    failures=$((failures + 1))
  fi
done

for fixture in \
  'product-brief-workiva/SKILL.md' \
  'scripts/sync-skills-to-user.sh' \
  '.github/workflows/ci.yml'
do
  if is_release_excluded "$fixture"; then
    echo "Fixture should be included but is excluded: $fixture" >&2
    failures=$((failures + 1))
  fi
done

if [ "$failures" -gt 0 ]; then
  echo "Release artifact verification failed ($failures issue(s))" >&2
  exit 1
fi

echo "Release artifact exclusions verified (.artifactignore)"
