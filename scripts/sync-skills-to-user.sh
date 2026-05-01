#!/bin/sh

set -eu

safe_rm_dir() {
  target="$1"
  allowed_parent="${2%/}"

  [ -n "$target" ] || { echo "Refusing empty path"; exit 1; }
  [ "$target" != "/" ] || { echo "Refusing /"; exit 1; }
  [ -n "$allowed_parent" ] || { echo "Refusing empty allowed parent"; exit 1; }
  [ "$allowed_parent" != "/" ] || { echo "Refusing root allowed parent"; exit 1; }

  target="${target%/}"

  case "$target" in
    "$allowed_parent"/*) ;;
    *) echo "Refusing path outside $allowed_parent: $target"; exit 1 ;;
  esac

  rm -rf -- "$target"
}

cleanup_bootstrap() {
  status=$?

  if [ -n "${WK_PRODUCT_SKILLS_BOOTSTRAP_DIR:-}" ]; then
    safe_rm_dir "$WK_PRODUCT_SKILLS_BOOTSTRAP_DIR" "${WK_PRODUCT_SKILLS_BOOTSTRAP_PARENT:-${TMPDIR:-/tmp}}"
  fi

  return "$status"
}

copy_skill() {
  source_dir="${1%/}"
  dest_dir="$2"
  name="${source_dir##*/}"

  case "$name" in
    *[!A-Za-z0-9._-]*|"") echo "Invalid skill name: $name"; exit 1 ;;
  esac

  [ -f "$source_dir/SKILL.md" ] || return 0
  safe_rm_dir "$dest_dir/$name" "$dest_dir"
  cp -R "$source_dir" "$dest_dir/"
  echo "Copied skill: $name"
}

trap cleanup_bootstrap EXIT

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
DEST="$HOME/.cursor/skills"

mkdir -p "$DEST"

for dir in "$REPO_ROOT"/*/; do
  [ -d "$dir" ] || continue
  copy_skill "$dir" "$DEST"
done

if [ -d "$REPO_ROOT/.cursor/skills" ]; then
  for dir in "$REPO_ROOT/.cursor/skills"/*/; do
    [ -d "$dir" ] || continue
    copy_skill "$dir" "$DEST"
  done
fi

echo "Skills synced to $DEST"
