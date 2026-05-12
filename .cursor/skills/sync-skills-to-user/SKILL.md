---
name: sync-skills-to-user
description: >-
  Clones the Workiva product skills repo and copies every skill folder
  (including this one) into ~/.cursor/skills/ and ~/.claude/skills/ so they
  are available in any Cursor project and in Claude Code. Use when the user
  asks to sync skills, install Workiva skills, update skills, or make product
  skills available everywhere.
---

# Sync Workiva product skills to user

## When to use

The user asks to sync, install, refresh, or update Workiva product skills so they are available in every Cursor project and in Claude Code (personal skills).

## How it works

This skill does **not** require the user to have the repo cloned or open. It pulls the latest skills from GitHub automatically.

## Constraints

- **Do not assume `rsync` is installed.** The checked-in sync script owns its copy and cleanup behavior.
- **Run the checked-in script instead of reimplementing its logic.** Do not inline, simplify, or replace the script's guarded deletion checks.
- **This skill copies itself** to `~/.cursor/skills/` and `~/.claude/skills/` so it is available in every project going forward.

## Steps

1. Look for `scripts/sync-skills-to-user.sh` in the current Git repo root, only if that repo also contains this skill under `.cursor/skills/sync-skills-to-user/` or `.claude/skills/sync-skills-to-user/`.
2. If the script is not present there, shallow-clone `git@github.com:Workiva/wk-product-skills.git` into a `mktemp -d` directory.
3. Set `SCRIPT` to the checked-in script path from the verified repo or temporary clone.
4. Run `sh "$SCRIPT"` with the working directory set to the repo that contains the script.
5. Report each copied skill line from the script output and confirm both destinations succeeded.

## Reference script

The agent should execute this bootstrap exactly. The guarded copy and cleanup logic lives in `scripts/sync-skills-to-user.sh`; do not reimplement it in the skill.

```bash
set -e

SCRIPT_REL="scripts/sync-skills-to-user.sh"
SKILL_CURSOR_REL=".cursor/skills/sync-skills-to-user/SKILL.md"
SKILL_CLAUDE_REL=".claude/skills/sync-skills-to-user/SKILL.md"

if REPO_DIR="$(git rev-parse --show-toplevel 2>/dev/null)" \
  && [ -f "$REPO_DIR/$SCRIPT_REL" ] \
  && { [ -f "$REPO_DIR/$SKILL_CURSOR_REL" ] || [ -f "$REPO_DIR/$SKILL_CLAUDE_REL" ]; }; then
  :
else
  TMP_PARENT="${TMPDIR:-/tmp}"
  TMP_PARENT="${TMP_PARENT%/}"
  REPO_DIR="$(mktemp -d "$TMP_PARENT/wk-product-skills-bootstrap.XXXXXX")"
  git clone --depth 1 git@github.com:Workiva/wk-product-skills.git "$REPO_DIR"
fi

SCRIPT="$REPO_DIR/$SCRIPT_REL"
[ -f "$SCRIPT" ] || { echo "Missing sync script: $SCRIPT"; exit 1; }

if [ -n "${TMP_PARENT:-}" ]; then
  (cd "$REPO_DIR" && WK_PRODUCT_SKILLS_BOOTSTRAP_DIR="$REPO_DIR" WK_PRODUCT_SKILLS_BOOTSTRAP_PARENT="$TMP_PARENT" sh "$SCRIPT")
else
  (cd "$REPO_DIR" && sh "$SCRIPT")
fi
```

## After syncing

Report each copied skill name. Confirm **`~/.cursor/skills`** and **`~/.claude/skills`** were updated.

In **Claude Code**, synced skills appear as personal skills; the user may also run **`/sync-skills-to-user`** after sync.

If the clone or any copy fails, report the error so the user can fix it (common issue: GitHub SSH keys not configured).
