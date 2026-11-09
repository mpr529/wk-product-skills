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
  echo "Copied skill: $name -> $dest_dir"
}

copy_skill_maybe() {
  dest_dir="$1"
  source_dir="${2%/}"

  skill_name="${source_dir%/}"
  skill_name="${skill_name##*/}"

  case "$skill_name" in
    *[!A-Za-z0-9._-]*|"") echo "Invalid skill name: $skill_name"; exit 1 ;;
  esac

  [ -f "$source_dir/SKILL.md" ] || return 0

  case ":$WK_SKILL_SYNC_SEEN:" in *":${skill_name}:"*) return 0 ;;
  esac

  copy_skill "$source_dir" "$dest_dir"
  WK_SKILL_SYNC_SEEN="$WK_SKILL_SYNC_SEEN${skill_name}:"
}

remove_retired_skill_dirs() {
  dest_dir="$1"

  # Previous product-skill directory names. Sync replaces a folder only when
  # the name matches, so these leftovers would keep the old identifiers installed.
  for name in \
    ai-quality-workiva \
    data-classification-workiva \
    framing-slide-workiva \
    jtbd-workiva \
    local-prototyping-workspace-workiva \
    opportunity-proposal-workiva \
    product-adoption-workiva \
    product-brief-workiva \
    product-discovery-workiva \
    prototype-usability-evaluation \
    prototype-usability-evaluation-workiva \
    set-up-dev-server-workiva \
    wcag-accessibility-review-workiva \
    wk-amplitude-analysis \
    wk-amplitude-planning \
    wk-framing-slide \
    wk-local-prototyping-workspace \
    wk-opportunity-proposal \
    wk-product-brief \
    wk-prototype-usability-evaluation \
    wk-set-up-dev-server \
    wk-wcag-accessibility-review
  do
    if [ -d "$dest_dir/$name" ]; then
      safe_rm_dir "$dest_dir/$name" "$dest_dir"
      echo "Removed retired skill: $name from $dest_dir"
    fi
  done
}

sync_repo_skills_to() {
  WK_SKILL_SYNC_SEEN=":"
  dest="$1"

  mkdir -p "$dest"

  for dir in "$REPO_ROOT/skills"/*/; do
    [ -d "$dir" ] || continue
    copy_skill_maybe "$dest" "$dir"
  done

  if [ -d "$REPO_ROOT/.cursor/skills" ]; then
    for dir in "$REPO_ROOT/.cursor/skills"/*/; do
      [ -d "$dir" ] || continue
      copy_skill_maybe "$dest" "$dir"
    done
  fi

  if [ -d "$REPO_ROOT/.claude/skills" ]; then
    for dir in "$REPO_ROOT/.claude/skills"/*/; do
      [ -d "$dir" ] || continue
      copy_skill_maybe "$dest" "$dir"
    done
  fi

  remove_retired_skill_dirs "$dest"
}

trap cleanup_bootstrap EXIT

SCRIPT_DIR=$(CDPATH= cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd "$SCRIPT_DIR/.." && pwd)
CURSOR_DEST="$HOME/.cursor/skills"
CLAUDE_DEST="$HOME/.claude/skills"

sync_repo_skills_to "$CURSOR_DEST"
sync_repo_skills_to "$CLAUDE_DEST"

echo "Skills synced to $CURSOR_DEST and $CLAUDE_DEST"
