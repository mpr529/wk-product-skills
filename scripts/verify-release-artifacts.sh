#!/bin/sh
# Verify development-only paths are excluded from published packages.
#
# Materializes the release payload (same filtering .artifactignore defines),
# then asserts eval assets are absent and distributable skill content is present.
# Also checks .artifactignore and .npmignore stay in sync for PTAI-106 npm pack.
#
# Usage: sh scripts/verify-release-artifacts.sh

set -eu

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
ARTIFACT_IGNORE="$REPO_ROOT/.artifactignore"
NPM_IGNORE="$REPO_ROOT/.npmignore"
MATERIALIZE="$SCRIPT_DIR/materialize-release-payload.sh"

cleanup() {
  [ -n "${FIXTURE_ROOT:-}" ] && rm -rf "$FIXTURE_ROOT"
  [ -n "${RELEASE_DIR:-}" ] && rm -rf "$RELEASE_DIR"
  [ -n "${FIXTURE_RELEASE_DIR:-}" ] && rm -rf "$FIXTURE_RELEASE_DIR"
  [ -n "${TGZ:-}" ] && [ -f "$TGZ" ] && rm -f "$TGZ"
}
trap cleanup EXIT

extract_ignore_patterns() {
  file="$1"
  grep -v '^#' "$file" | sed '/^[[:space:]]*$/d' | sort
}

assert_ignore_files_in_sync() {
  artifact_patterns=$(mktemp)
  npm_patterns=$(mktemp)

  extract_ignore_patterns "$ARTIFACT_IGNORE" > "$artifact_patterns"
  extract_ignore_patterns "$NPM_IGNORE" > "$npm_patterns"

  if ! diff -u "$artifact_patterns" "$npm_patterns" >/dev/null 2>&1; then
    echo ".artifactignore and .npmignore pattern sets differ:" >&2
    diff -u "$artifact_patterns" "$npm_patterns" >&2 || true
    rm -f "$artifact_patterns" "$npm_patterns"
    exit 1
  fi

  rm -f "$artifact_patterns" "$npm_patterns"
}

list_release_files() {
  root="$1"
  find "$root" -type f ! -path '*/.git/*' | sed "s|^$root/||" | sort
}

assert_no_eval_assets() {
  root="$1"
  label="$2"
  violations=0

  while IFS= read -r relative_path; do
    [ -n "$relative_path" ] || continue
    case "$relative_path" in
      */evals/*|*/evals|evals/*|evals|*/EVAL.md|EVAL.md)
        echo "$label contains excluded eval asset: $relative_path" >&2
        violations=$((violations + 1))
        ;;
    esac
  done <<EOF
$(list_release_files "$root")
EOF

  if [ "$violations" -gt 0 ]; then
    exit 1
  fi
}

assert_skill_files_present() {
  root="$1"
  label="$2"
  failures=0

  while IFS= read -r skill_file; do
    [ -n "$skill_file" ] || continue
    if [ ! -f "$root/$skill_file" ]; then
      echo "$label missing distributable skill file: $skill_file" >&2
      failures=$((failures + 1))
    fi
  done <<EOF
$(git -C "$REPO_ROOT" ls-files '*/SKILL.md')
EOF

  if [ "$failures" -gt 0 ]; then
    exit 1
  fi
}

assert_fixture_exclusions() {
  root="$1"
  failures=0

  for excluded in \
    'fixture-skill/evals/scenarios/sample.json' \
    'fixture-skill/EVAL.md' \
    '.github/scripts/skill-scanner/scan_skill.py' \
    'skill-scan-report.md'
  do
    if [ -f "$root/$excluded" ]; then
      echo "Fixture eval asset should be excluded but is present: $excluded" >&2
      failures=$((failures + 1))
    fi
  done

  if [ ! -f "$root/fixture-skill/SKILL.md" ]; then
    echo 'Fixture skill file should be included but is missing: fixture-skill/SKILL.md' >&2
    failures=$((failures + 1))
  fi

  if [ "$failures" -gt 0 ]; then
    exit 1
  fi
}

[ -f "$ARTIFACT_IGNORE" ] || {
  echo "Missing .artifactignore at repository root" >&2
  exit 1
}

[ -f "$NPM_IGNORE" ] || {
  echo "Missing .npmignore at repository root" >&2
  exit 1
}

[ -x "$MATERIALIZE" ] || chmod +x "$MATERIALIZE"

assert_ignore_files_in_sync

RELEASE_DIR=$(mktemp -d)
sh "$MATERIALIZE" --output "$RELEASE_DIR" >/dev/null

TGZ=$(mktemp --suffix=.tgz)
sh "$MATERIALIZE" --output "$(mktemp -d)" --tar "$TGZ" >/dev/null

TAR_LIST=$(tar tzf "$TGZ" | sed 's|^\./||' | sort)

assert_no_eval_assets "$RELEASE_DIR" "Materialized release payload"
assert_skill_files_present "$RELEASE_DIR" "Materialized release payload"

if echo "$TAR_LIST" | grep -E '(^|/)(evals/|EVAL\.md$)' >/dev/null 2>&1; then
  echo "Release tarball contains excluded eval assets" >&2
  exit 1
fi

FIXTURE_ROOT=$(mktemp -d)
mkdir -p \
  "$FIXTURE_ROOT/fixture-skill/evals/scenarios" \
  "$FIXTURE_ROOT/.github/scripts/skill-scanner"

printf '%s\n' '{}' > "$FIXTURE_ROOT/fixture-skill/evals/scenarios/sample.json"
printf '%s\n' '# fixture eval doc' > "$FIXTURE_ROOT/fixture-skill/EVAL.md"
printf '%s\n' '# fixture skill' > "$FIXTURE_ROOT/fixture-skill/SKILL.md"
printf '%s\n' '# fixture scanner' > "$FIXTURE_ROOT/.github/scripts/skill-scanner/scan_skill.py"
printf '%s\n' 'fixture scan output' > "$FIXTURE_ROOT/skill-scan-report.md"

FIXTURE_RELEASE_DIR=$(mktemp -d)
sh "$MATERIALIZE" --source "$FIXTURE_ROOT" --output "$FIXTURE_RELEASE_DIR" --all-files >/dev/null
assert_fixture_exclusions "$FIXTURE_RELEASE_DIR"

echo "Release artifact exclusions verified (materialized payload + .artifactignore/.npmignore sync)"
