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

- **Do not assume `rsync` is installed.** Only use `mkdir`, `rm`, `cp -R`, `git`, and a POSIX shell loop.
- **This skill copies itself** to `~/.cursor/skills/` so it is available in every project going forward.
- **Preserves existing MCP server configurations** but updates the tools and documentation.

## Steps

1. Set `STAGING="/tmp/mcp-tools-sync"`.
2. Remove any previous staging directory: `rm -rf "$STAGING"`.
3. Shallow-clone the repo: `git clone --depth 1 git@github.com:Workiva/mcp_tools.git "$STAGING"`.
4. Set `DEST="$HOME/.cursor/mcp_tools"` and run `mkdir -p "$DEST"`.
5. **Copy the entire repository structure:**
   ```
   rm -rf "$DEST"
   cp -R "$STAGING" "$DEST"
   ```
6. **Copy MCP skills to global skills directory.** If `$STAGING/.cursor/skills/` exists:
   - Set `SKILLS_DEST="$HOME/.cursor/skills"` and run `mkdir -p "$SKILLS_DEST"`.
   - For each immediate subdirectory that contains a `SKILL.md` file:
     ```
     rm -rf "$SKILLS_DEST/<name>"
     cp -R "$STAGING/.cursor/skills/<name>" "$SKILLS_DEST/"
     ```
7. Clean up: `rm -rf "$STAGING"`.
8. List the servers and skills that were synced and confirm success.

## Reference script

The agent should execute equivalent logic. This script is provided as a reference:

```bash
STAGING="/tmp/mcp-tools-sync"
DEST="$HOME/.cursor/mcp_tools"
SKILLS_DEST="$HOME/.cursor/skills"

rm -rf "$STAGING"
git clone --depth 1 git@github.com:Workiva/mcp_tools.git "$STAGING"
mkdir -p "$HOME/.cursor"

# Copy entire MCP tools repository
rm -rf "$DEST"
cp -R "$STAGING" "$DEST"

# Copy MCP skills to global skills directory
if [ -d "$STAGING/.cursor/skills" ]; then
  mkdir -p "$SKILLS_DEST"
  for dir in "$STAGING/.cursor/skills"/*/; do
    [ -d "$dir" ] || continue
    name="${dir%/}"
    name="${name##*/}"
    [ -f "$dir/SKILL.md" ] || continue
    rm -rf "$SKILLS_DEST/$name"
    cp -R "$STAGING/.cursor/skills/$name" "$SKILLS_DEST/"
  done
fi

rm -rf "$STAGING"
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