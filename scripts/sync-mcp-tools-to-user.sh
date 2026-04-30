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

cleanup() {
  status=$?

  if [ -n "${STAGING:-}" ]; then
    safe_rm_dir "$STAGING" "$TMP_PARENT"
  fi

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

TMP_PARENT="${TMPDIR:-/tmp}"
TMP_PARENT="${TMP_PARENT%/}"
STAGING="$(mktemp -d "$TMP_PARENT/mcp-tools-sync.XXXXXX")"
DEST="$HOME/.cursor/mcp_tools"
SKILLS_DEST="$HOME/.cursor/skills"

trap cleanup EXIT

git clone --depth 1 git@github.com:Workiva/mcp_tools.git "$STAGING"
mkdir -p "$HOME/.cursor"

safe_rm_dir "$DEST" "$HOME/.cursor"
cp -R "$STAGING" "$DEST"
echo "Synced MCP tools to $DEST"

if [ -d "$STAGING/.cursor/skills" ]; then
  mkdir -p "$SKILLS_DEST"
  for dir in "$STAGING/.cursor/skills"/*/; do
    [ -d "$dir" ] || continue
    copy_skill "$dir" "$SKILLS_DEST"
  done
fi
