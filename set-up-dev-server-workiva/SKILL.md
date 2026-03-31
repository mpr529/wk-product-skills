---
name: wk-set-up-dev-server
description: Stashes local changes, aligns git (continue, checkout from a GitHub PR/branch URL, or reset from default remote and branch new), runs the dev server on port 8080, instructs Simple Browser with the right URL, and troubleshoots Vite. Use when the user says set up dev server, wants a clean prototyping environment, or is starting local dev from scratch (e.g. ts-grc monorepo).
---

# Set Up Dev Server

## When This Skill Activates

An AI agent uses this skill when:

- The user invokes **set up dev server** or similar (clean run, prototyping, local dev from scratch).
- They want a **clean branch** aligned with remote and a **running dev server** (default **port 8080**).
- They work in a **pnpm monorepo** (e.g. ts-grc) where `pnpm start` lives at the **workspace / monorepo root**.
- **Vite** or dev-server failures need systematic troubleshooting after the server is started.

## Core Frameworks

### 1. Workspace and working directory

Use the **workspace root** as the shell working directory. For ts-grc, that is the monorepo root where `pnpm start` is defined. Do not assume a sub-app folder unless `package.json` / `CLAUDE.md` says otherwise.

### 2. Git hygiene before branching

**Stash first** so the tree is clean for checkout/pull:

```bash
git status
git stash push -u -m "set-up-dev-server: before prototype setup"
```

If there is nothing to stash, note it and continue. **Git mutations** (`stash`, `checkout`, `pull`, `branch`) require **git_write** permission when executed by the agent.

### 3. Branch alignment (three user choices)

After stashing, report current branch and short status (`git branch --show-current`, `git status -sb`), then ask the user **exactly one** path and **wait**—do **not** start the dev server until they answer:

| Choice | Meaning |
|--------|---------|
| **Continue** | Stay on current branch; handle stash vs dependencies (see Decision Trees). |
| **Change branch** | User supplies a **GitHub link** (PR or branch/tree URL). |
| **Start over** | Fetch default remote branch, pull, create a **new** `prototype/...` branch. |

**GitHub link parsing:**

- **PR**: `https://github.com/<org>/<repo>/pull/<n>` → prefer `gh pr checkout <n>` from workspace root if `gh` exists and PR targets this repo; else `git fetch origin pull/<n>/head:pr-<n>` then `git checkout pr-<n>`.
- **Branch / tree**: `.../tree/<branch-name>` → `git fetch origin`, then `git checkout <branch-name>` or `git checkout -t origin/<branch-name>` if needed.

**Author safety** (when checking out someone else's work): compare `git log -1 --format='%ae %an'` with `git config user.email`. If they do not match (or user is not the author), create a new branch from `HEAD`:

```bash
git checkout -b prototype/from-<short-ref>-$(date +%Y%m%d)
```

Use a short readable suffix (PR number or sanitized branch name) instead of `<short-ref>` when possible.

**Start over** (fresh from default remote branch):

```bash
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null || true
git fetch origin
git checkout master 2>/dev/null || git checkout main
git pull origin master 2>/dev/null || git pull origin main
git checkout -b prototype/<short-topic>-$(date +%Y%m%d)
```

Many repos use `main`; ts-grc uses `master`. Replace `<short-topic>` with a user slug or `scratch`.

### 4. Stash vs dependencies (continue path)

Before starting the server, if the user chose **continue**, check whether the stash touches dependency files:

```bash
git stash show stash@{0} -- '**/package.json' 'pnpm-lock.yaml' 2>/dev/null | head -20
```

If **any** `package.json` or `pnpm-lock.yaml` changes (or new workspace package dirs) appear, **pop now**: `git stash pop`. Otherwise `pnpm install` / `pnpm start` runs against the wrong tree and causes bad lockfiles and conflicts. If the stash is **only** source, it can stay until later (optional pop in Action Templates).

### 5. Dev server on port 8080

From monorepo root:

1. Free the port:

   ```bash
   lsof -ti :8080 | xargs kill -9 2>/dev/null || true
   ```

2. Start (long-running; often background): `pnpm start`. If `start` is missing, use workspace `package.json` or `CLAUDE.md` (e.g. `pnpm start:standalone`).

3. Confirm something listens (e.g. `lsof -i :8080`). **`pnpm start` / `pnpm install`** may need **network** when deps are missing.

### 6. Cursor Simple Browser (not system browser)

The Simple Browser is not opened from the terminal. Instruct the user:

1. `Cmd+Shift+P` → **Simple Browser: Show**
2. URL: `http://localhost:8080/?wkdev=true` for ts-grc / Workiva shell; use `http://localhost:8080` if they want plain localhost only.

**Never** use the system `open` command when they asked for the Cursor browser.

### 7. Vite / dev server troubleshooting

**First**: if a stash from setup still exists, check it for `package.json` / `pnpm-lock.yaml` changes (`git stash list`, `git stash show stash@{0} -- ...`). **Pop before `pnpm install`** if those files are in the stash.

Then, in order:

- Port in use → kill 8080 again, retry `pnpm start`.
- Clear Vite cache → `rm -rf node_modules/.vite` at the path the error implies; retry.
- Dependency errors → `pnpm install` from monorepo root; retry.
- Lockfile drift → `git checkout HEAD -- pnpm-lock.yaml` then `pnpm install`.
- Full-screen Vite overlay blocking UI → in `apps/ts-grc/vite.config.ts`, `server.hmr.overlay: false` as a temporary measure; prefer fixing deps/cache/install.

After fixes, ask them to refresh Simple Browser.

### 8. Handoff

State that the environment is ready (branch, stash note, URL). Ask for the **prototype topic** next. **Chat rename**: the agent cannot rename Cursor chats; tell the user to rename the conversation in the UI (avoid a generic title like "Start dev server").

## Decision Trees

**After stash, before server**

1. User chose **continue**?
   - Yes → Inspect stash for `package.json` / `pnpm-lock.yaml` → if present, **stash pop** → proceed to install/start.
   - No → go to 2.
2. User chose **change branch**?
   - Yes → Parse GitHub URL → checkout → **author check** → if not author, **new branch** from `HEAD` → proceed.
   - No → go to 3.
3. User chose **start over**?
   - Yes → detect default branch → fetch → checkout main/master → pull → **new** `prototype/<topic>-<date>` → proceed.

**Troubleshooting**

1. Stash still listed and includes lock/package changes? → **Pop** → then install.
2. Still failing? → port → Vite cache → `pnpm install` → lockfile restore → overlay toggle → wrong script per docs.

**Optional stash restore**

- User continued on same branch and wants work back → `git stash list` → `git stash pop` → resolve conflicts before prototyping.

## Action Templates

**Initial stash**

```bash
git status
git stash push -u -m "set-up-dev-server: before prototype setup"
```

**Report and pause (run before asking user)**

```bash
git branch --show-current
git status -sb
```

**PR checkout (example without gh)**

```bash
git fetch origin pull/<n>/head:pr-<n>
git checkout pr-<n>
```

**Stash dependency check**

```bash
git stash show stash@{0} -- '**/package.json' 'pnpm-lock.yaml' 2>/dev/null | head -20
```

**Kill 8080 and start**

```bash
lsof -ti :8080 | xargs kill -9 2>/dev/null || true
pnpm start
```

**Simple Browser instructions (copy for user)**

- `Cmd+Shift+P` → Simple Browser: Show → `http://localhost:8080/?wkdev=true` (or plain `http://localhost:8080` if they prefer).

**Lockfile reset**

```bash
git checkout HEAD -- pnpm-lock.yaml
pnpm install
```

**Optional pop after continue**

```bash
git stash list
git stash pop
```

## Quick Reference

- [ ] Stash if dirty (or note clean tree).
- [ ] User chose: continue / GitHub branch / start over (server blocked until answer).
- [ ] If continue: dependency files in stash? → pop before install/start.
- [ ] If borrowed branch: not author? → new `prototype/from-...` branch.
- [ ] Port 8080 free → `pnpm start` (or documented alternate script).
- [ ] Simple Browser URL given; no `open` for Cursor browser.
- [ ] If errors: stash+deps → port → `.vite` → install → lockfile → overlay → docs.
- [ ] Ready message + prototype topic prompt + rename chat reminder.

## Common Pitfalls

- **Running `pnpm install` or `pnpm start` while dependency changes are only in the stash** — regenerates lockfile / `node_modules` against the wrong tree; pop stash with dep changes first.
- **Using `open` or the system default browser** when the user wanted **Cursor Simple Browser**.
- **Committing on someone else's branch** — always branch off when author email does not match (unless they explicitly own that branch).
- **Starting the dev server before the user picks** continue / change / start over — breaks the workflow and may use the wrong branch.
- **Ignoring repo-specific start scripts** — always confirm `package.json` / `CLAUDE.md` if `pnpm start` fails or is missing.

## Related Skills

- **local-prototyping-workspace-workiva** — Broader prototyping workspace context, environment checks, and extended troubleshooting when setup fails for non-Vite reasons.
- **create-skill** — if you want to capture project-specific dev conventions (e.g. alternate ports or scripts) as a separate skill.
- **update-cursor-settings** — unrelated to git/server flow; use when the user asks to change editor preferences while prototyping.
- **create-rule** — use for persistent repo-wide AI guidance (e.g. "always use monorepo root for pnpm") in `.cursor/rules` or `AGENTS.md`.

Project-specific docs (`CLAUDE.md`, root `package.json`) are the source of truth when this skill's defaults (8080, `pnpm start`, `?wkdev=true`) differ per repo.
