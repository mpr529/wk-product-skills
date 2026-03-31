---
name: sync-skills-to-user
description: >-
  Clones the Workiva product skills repo and copies every skill folder
  (including this one) into ~/.cursor/skills/ so they are available in any
  Cursor project. Use when the user asks to sync skills, install Workiva
  skills, update skills, or make product skills available everywhere.
---

# Sync Workiva product skills to user

## When to use

The user asks to sync, install, refresh, or update Workiva product skills so they are available in every Cursor project.

## How it works

This skill does **not** require the user to have the repo cloned or open. It pulls the latest skills from GitHub automatically.

## Constraints

- **Do not assume `rsync` is installed.** Only use `mkdir`, `rm`, `cp -R`, `git`, and a POSIX shell loop.
- **This skill copies itself** to `~/.cursor/skills/` so it is available in every project going forward.

## Steps

1. Set `STAGING="/tmp/wk-product-skills-sync"`.
2. Remove any previous staging directory: `rm -rf "$STAGING"`.
3. Shallow-clone the repo: `git clone --depth 1 git@github.com:Workiva/wk-product-skills.git "$STAGING"`.
4. Set `DEST="$HOME/.cursor/skills"` and run `mkdir -p "$DEST"`.
5. **Copy top-level skill folders.** For each immediate subdirectory of `$STAGING` that contains a `SKILL.md` file:
   ```
   rm -rf "$DEST/<name>"
   cp -R "$STAGING/<name>" "$DEST/"
   ```
6. **Copy `.cursor/skills/*` folders (including this one).** If `$STAGING/.cursor/skills/` exists, loop its immediate subdirectories the same way — copy every folder that contains a `SKILL.md`.
7. Clean up: `rm -rf "$STAGING"`.
8. List the skill folder names that were copied and confirm success.

## Reference script

The agent should execute equivalent logic. This script is provided as a reference:

```bash
STAGING="/tmp/wk-product-skills-sync"
DEST="$HOME/.cursor/skills"

rm -rf "$STAGING"
git clone --depth 1 git@github.com:Workiva/wk-product-skills.git "$STAGING"
mkdir -p "$DEST"

for dir in "$STAGING"/*/; do
  [ -d "$dir" ] || continue
  name="${dir%/}"
  name="${name##*/}"
  [ -f "$dir/SKILL.md" ] || continue
  rm -rf "$DEST/$name"
  cp -R "$STAGING/$name" "$DEST/"
done

if [ -d "$STAGING/.cursor/skills" ]; then
  for dir in "$STAGING/.cursor/skills"/*/; do
    [ -d "$dir" ] || continue
    name="${dir%/}"
    name="${name##*/}"
    [ -f "$dir/SKILL.md" ] || continue
    rm -rf "$DEST/$name"
    cp -R "$STAGING/.cursor/skills/$name" "$DEST/"
  done
fi

rm -rf "$STAGING"
```

## After syncing

Report each copied skill name. If the clone or any copy fails, report the error so the user can fix it (common issue: GitHub SSH keys not configured).
