---
name: sync-skills-to-user
description: >-
  Copies every skill folder from this repository into ~/.cursor/skills/ so
  Workiva product skills are available in any Cursor project. Excludes this
  skill's folder to avoid a self-copy loop. Use when the user asks to sync
  skills to their global Cursor skills, install repo skills locally, or make
  wk-product-skills available everywhere.
---

# Sync skills to user (`~/.cursor/skills/`)

## When to use

The user asks to sync, install, or copy Workiva skills so they are available in every Cursor project.

## Constraints

- **Do not assume `rsync` is installed.** Only use `mkdir`, `rm`, `cp -R`, `test`/`[`, and a POSIX shell loop.
- This skill itself must **not** be copied to the destination.

## Steps

1. Set `REPO_ROOT` to the **workspace root** (the directory open in Cursor that contains this repo).
2. Set `DEST` to `$HOME/.cursor/skills`.
3. Run `mkdir -p "$DEST"`.
4. **Copy top-level skill folders.** For each immediate subdirectory of `$REPO_ROOT` that contains a `SKILL.md` file, remove the old copy and replace it:
   ```
   rm -rf "$DEST/<name>"
   cp -R "$REPO_ROOT/<name>" "$DEST/"
   ```
5. **Copy `.cursor/skills/*` folders (except this one).** If `$REPO_ROOT/.cursor/skills/` exists, loop its immediate subdirectories the same way but **skip `sync-skills-to-user`**.
6. List the skill folder names that were copied and confirm success.

## Reference script

The agent should execute equivalent logic. This script is provided as a reference:

```bash
REPO_ROOT="/path/to/wk-product-skills"
DEST="$HOME/.cursor/skills"
mkdir -p "$DEST"

for dir in "$REPO_ROOT"/*/; do
  [ -d "$dir" ] || continue
  name="${dir%/}"
  name="${name##*/}"
  [ -f "$dir/SKILL.md" ] || continue
  rm -rf "$DEST/$name"
  cp -R "$REPO_ROOT/$name" "$DEST/"
done

if [ -d "$REPO_ROOT/.cursor/skills" ]; then
  for dir in "$REPO_ROOT/.cursor/skills"/*/; do
    [ -d "$dir" ] || continue
    name="${dir%/}"
    name="${name##*/}"
    [ "$name" = "sync-skills-to-user" ] && continue
    [ -f "$dir/SKILL.md" ] || continue
    rm -rf "$DEST/$name"
    cp -R "$REPO_ROOT/.cursor/skills/$name" "$DEST/"
  done
fi
```

## After syncing

Report each copied skill name. If any copy fails (permissions, missing directory), report the error and path so the user can fix it.
