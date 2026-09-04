#!/bin/sh
# Materialize the release payload by copying repository files while applying
# .artifactignore exclusions (gitignore syntax).
#
# Usage:
#   sh scripts/materialize-release-payload.sh [--output DIR] [--tar PATH] [--source DIR] [--all-files]
#
# By default copies tracked git files from the repository root. With --all-files,
# copies every file under --source (except .git/), which is useful for fixture
# trees in verification.

set -eu

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
ARTIFACT_IGNORE="$REPO_ROOT/.artifactignore"

OUTPUT_DIR=""
TAR_PATH=""
SOURCE_ROOT="$REPO_ROOT"
ALL_FILES=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --output)
      OUTPUT_DIR="$2"
      shift 2
      ;;
    --tar)
      TAR_PATH="$2"
      shift 2
      ;;
    --source)
      SOURCE_ROOT="$2"
      shift 2
      ;;
    --all-files)
      ALL_FILES=1
      shift
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

if [ -z "$OUTPUT_DIR" ]; then
  OUTPUT_DIR=$(mktemp -d)
fi

[ -f "$ARTIFACT_IGNORE" ] || {
  echo "Missing .artifactignore at repository root" >&2
  exit 1
}

is_release_excluded() {
  path="$1"
  git -C "$REPO_ROOT" -c "core.excludesFile=$ARTIFACT_IGNORE" \
    check-ignore -q --no-index "$path"
}

copy_file() {
  relative_path="$1"
  if is_release_excluded "$relative_path"; then
    return 0
  fi

  source_file="$SOURCE_ROOT/$relative_path"
  dest_file="$OUTPUT_DIR/$relative_path"

  [ -f "$source_file" ] || return 0

  mkdir -p "$(dirname "$dest_file")"
  cp "$source_file" "$dest_file"
}

mkdir -p "$OUTPUT_DIR"

if [ "$ALL_FILES" = 1 ]; then
  find "$SOURCE_ROOT" -type f ! -path '*/.git/*' | while IFS= read -r absolute_path; do
    relative_path="${absolute_path#"$SOURCE_ROOT"/}"
    copy_file "$relative_path"
  done
else
  while IFS= read -r tracked; do
    [ -n "$tracked" ] || continue
    copy_file "$tracked"
  done <<EOF
$(git -C "$SOURCE_ROOT" ls-files)
EOF
fi

if [ -n "$TAR_PATH" ]; then
  mkdir -p "$(dirname "$TAR_PATH")"
  tar czf "$TAR_PATH" -C "$OUTPUT_DIR" .
  printf '%s\n' "$TAR_PATH"
else
  printf '%s\n' "$OUTPUT_DIR"
fi
