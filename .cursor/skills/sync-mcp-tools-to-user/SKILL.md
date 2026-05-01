---
name: sync-mcp-tools-to-user
description: >-
  Clones the Workiva MCP tools repo and copies MCP server configurations, 
  Cursor skills, and client libraries to ~/.cursor/mcp_tools/ so they are 
  available in any Cursor project. Use when the user asks to sync MCP tools, 
  install Workiva MCP servers, update MCP configurations, or make MCP tools 
  available everywhere.
---

# Sync Workiva MCP tools to user

## When to use

The user asks to sync, install, refresh, or update Workiva MCP tools so they are available in every Cursor project.

## How it works

This skill does **not** require the user to have the repo cloned or open. It pulls the latest MCP tools from GitHub automatically and makes them available globally.

## Constraints

- **Do not assume `rsync` is installed.** The checked-in sync script owns its copy and cleanup behavior.
- **Run the checked-in script instead of reimplementing its logic.** Do not inline, simplify, or replace the script's guarded deletion checks.
- **This skill copies itself** to `~/.cursor/skills/` so it is available in every project going forward.
- **Preserves existing MCP server configurations** but updates the tools and documentation.

## Steps

1. Look for `scripts/sync-mcp-tools-to-user.sh` in the current Git repo root, only if that repo also contains this skill.
2. If the script is not present there, shallow-clone `git@github.com:Workiva/wk-product-skills.git` into a `mktemp -d` directory.
3. Set `SCRIPT` to the checked-in script path from the verified repo or temporary clone.
4. Run `sh "$SCRIPT"` with the working directory set to the repo that contains the script.
5. Report the synced MCP tools location and each copied skill name from the script output.

## Reference script

The agent should execute this bootstrap exactly. The guarded copy and cleanup logic lives in `scripts/sync-mcp-tools-to-user.sh`; do not reimplement it in the skill.

```bash
set -e

SCRIPT_REL="scripts/sync-mcp-tools-to-user.sh"
SKILL_REL=".cursor/skills/sync-mcp-tools-to-user/SKILL.md"

if REPO_DIR="$(git rev-parse --show-toplevel 2>/dev/null)" && [ -f "$REPO_DIR/$SCRIPT_REL" ] && [ -f "$REPO_DIR/$SKILL_REL" ]; then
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

## Available MCP servers

After syncing, the following MCP servers will be available:

- **atlassian**: Jira integration for project management
- **bender**: Development workflow automation
- **monday**: Monday.com project management integration  
- **rmconsole**: Resource management console tools
- **skynet**: AI-powered development assistance
- **task**: Task management and tracking
- **workiva-platform**: Direct Workiva platform integration

## Available skills

MCP-related Cursor skills will be available globally:

- **codebase-summary**: Generate codebase summaries
- **setup-dev-environment**: Set up development environments
- **eval**: Evaluate code and systems
- **code-assist**: AI-powered code assistance
- **pdd**: Problem-driven development workflow
- **code-task-generator**: Generate development tasks

## After syncing

Report:
1. Each MCP server that was synced from `servers/` directory
2. Each skill that was copied to global skills
3. Location where tools are available: `~/.cursor/mcp_tools/`

If the clone or any copy fails, report the error so the user can fix it (common issue: GitHub SSH keys not configured).

## Usage in projects

After syncing, users can:

1. **Reference MCP server configs** from `~/.cursor/mcp_tools/servers/` in their project MCP configurations
2. **Use global skills** in any Cursor project
3. **Access client libraries** from `~/.cursor/mcp_tools/clients/` for custom integrations
4. **Copy server templates** to create new MCP servers for their projects