---
name: wk-local-prototyping-workspace
description: Sets up a local prototyping workspace for Workiva web apps—correct repo root, environment sanity checks, Cursor context, git and dev-server alignment, and systematic troubleshooting when something blocks local runs. Use when starting a prototype session, fixing a broken local environment, or pairing product work with a running app. Prefer set-up-dev-server-workiva for the detailed git branch and Vite-only flow when that alone is enough.
---

# Local Prototyping Workspace (Workiva)

> **Draft** — Intended for review and iteration. For the step-by-step **git stash → branch choice → pnpm start → Vite** sequence, use **set-up-dev-server-workiva** in parallel; this skill adds workspace-wide context and a broader troubleshooting playbook.

## When This Skill Activates

An AI agent uses this skill when:

- The user wants a **local prototyping workspace** ready—repo, dependencies, dev server, and browser—without guessing folder layout.
- **Something is wrong** locally (install fails, port conflicts, blank page, agent cannot run commands, wrong directory) and they need **structured troubleshooting**.
- They are **pairing PM or UX work** with a running build and need the environment described clearly (branch, URL, where logs live).
- They mention **ts-grc**, **monorepo**, **8080**, **Vite**, **Simple Browser**, or **clean start** in the context of prototyping.

## Core Frameworks

### 1. Single canonical workspace root

- Identify the **git root** and the **package manager root** (usually the same in pnpm workspaces). Run `pnpm start`, `pnpm install`, and `git` operations from that root unless `CLAUDE.md` or root `package.json` says otherwise.
- If the user opened a **subfolder** in the editor, still use the monorepo root in the terminal for install/start.

### 2. Environment prerequisites

Before blaming application code, confirm:

| Check | Command / action | If it fails |
|-------|------------------|-------------|
| Node present | `node -v` | Install or switch to repo-documented Node version (see `.nvmrc`, `package.json` `engines`, or team docs). |
| pnpm present | `pnpm -v` | `corepack enable` or install pnpm per org standard. |
| Network for installs | Run `pnpm install` with network allowed | Retry with registry access; check VPN or proxy. |
| Disk space | Rough check if installs hang or fail | Free space; clear old `node_modules` only as a last resort with user consent. |

Document findings briefly so the user knows what was verified.

### 3. Cursor and agent execution constraints

- **Sandbox / permissions**: If `git` mutations fail with permission errors, or hooks cannot run, re-run with **git_write** (and **network** for install) as required—do not silently skip steps.
- **Long-running server**: Start `pnpm start` in the background when appropriate; confirm the port is listening before declaring success.
- **Simple Browser**: Prefer **Cursor Simple Browser** with `http://localhost:8080/?wkdev=true` when using the Workiva shell pattern; do not use `open` for that preference. See **set-up-dev-server-workiva** for exact user steps.

### 4. Git and branch posture (summary)

Align with **set-up-dev-server-workiva**: stash before disruptive checkouts, let the user choose continue / PR-branch / start over, pop stash when lockfiles or `package.json` are involved, and branch off when checking out another author's work.

### 5. Dev server and app URL

- Default expectation: **port 8080** and `pnpm start` at monorepo root for ts-grc-style repos—override from project docs if different.
- After start, verify listen: e.g. `lsof -i :8080` (or platform equivalent).

### 6. Troubleshooting ladder (beyond Vite)

Use **set-up-dev-server-workiva** for the **stash → port → `.vite` → install → lockfile → overlay** chain first. If those do not apply or do not fix:

| Symptom | Likely causes | Actions |
|---------|---------------|---------|
| Command exits immediately | Wrong directory, missing script | `pwd`; read root `package.json` scripts; try documented alternate (e.g. `pnpm start:standalone`). |
| EACCES / operation not permitted | Sandboxed agent, file ownership | Request full permissions for the operation or have the user run the command locally. |
| SSL or registry errors on install | Corporate proxy, cert | Follow org Node/pnpm proxy docs; retry with correct `npm config` / env vars. |
| OOM or heap errors during build | Large bundle, default Node heap | Suggest `NODE_OPTIONS=--max-old-space-size=8192` for the session (adjust per machine). |
| App loads but feature missing | Wrong query flag or env | Confirm `?wkdev=true` or env flags documented for local shell. |
| Stale workspace in Cursor | Index or context wrong | Suggest reload window; ensure multi-root workspace includes app + any canonical skills repo if used. |

After each fix attempt, **re-run the smallest verification** (e.g. one request to localhost or one build step) before moving down the ladder.

### 7. Handoff to product work

When the environment is healthy:

- State **branch name**, **URL**, and whether **stash** still exists.
- Prompt for the **prototype goal** (what to validate or demo).
- Remind the user they can rename the chat to the initiative name.

## Decision Trees

**Is this a "won't start" or "won't load" problem?**

- **Won't start** (CLI error) → prerequisites → correct root → scripts from `package.json` → set-up-dev-server-workiva Vite chain → extended table above.
- **Won't load** (server up, browser empty/error) → URL flags → console/network in devtools → env-specific local config → backend dependency if applicable.

**Should I use this skill or set-up-dev-server-workiva alone?**

- **Only** git branch + server + Vite → **set-up-dev-server-workiva**.
- **Environment / Cursor / unclear failures** → this skill **and** set-up-dev-server-workiva.

## Action Templates

**Confirm root**

```bash
git rev-parse --show-toplevel
```

**Prerequisite snapshot**

```bash
node -v
pnpm -v
git branch --show-current
git status -sb
```

**Listen check**

```bash
lsof -i :8080
```

**Nuke Vite cache (monorepo root or app path per error)**

```bash
rm -rf node_modules/.vite
```

## Quick Reference

- [ ] Monorepo root identified and used for pnpm/git.
- [ ] Node and pnpm versions sanity-checked.
- [ ] Permissions appropriate for git/install/network.
- [ ] User chose branch strategy if git alignment is in scope (delegate detail to set-up-dev-server-workiva).
- [ ] Port and URL confirmed; Simple Browser instructions given when requested.
- [ ] Troubleshooting: Vite chain first, then extended ladder; one change at a time where possible.
- [ ] Handoff: branch, stash, URL, next question for prototype scope.

## Common Pitfalls

- **Running commands from an app subfolder** when the workspace expects the monorepo root.
- **Declaring success** without confirming the server listens or the page loads.
- **Skipping stash inspection** when installs behave strangely after a "continue on same branch" flow.
- **Treating agent permission errors as application bugs** — retry with correct tool permissions or user-run commands.

## Related Skills

- **set-up-dev-server-workiva** — Canonical stash/branch/start/Vite troubleshooting flow for pnpm monorepos (e.g. ts-grc).
- **product-brief-workiva** / **product-discovery-workiva** — Once the app runs, for structuring product thinking around the prototype.
