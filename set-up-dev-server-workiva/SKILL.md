---
name: wk-set-up-dev-server
description: Stashes local changes, aligns git, verifies registry auth and Node version, installs deps, runs the dev server on port 8080, opens Simple Browser, and troubleshoots failures. Use when starting local dev from scratch, prototyping, or fixing a broken pnpm monorepo environment.
---

# Set Up Dev Server

## When This Skill Activates

An AI agent uses this skill when:

- The user invokes **set up dev server** or similar (clean run, prototyping, local dev from scratch).
- They want a **clean branch** aligned with remote and a **running dev server** (default **port 8080**).
- They work in a **pnpm monorepo** where `pnpm start` lives at the **workspace / monorepo root**.
- `pnpm install` or `pnpm start` fails and they need systematic troubleshooting.

## Core Frameworks

### 1. Workspace and working directory

Use the **workspace root** as the shell working directory—typically the monorepo root where `pnpm start` is defined. Do not assume a sub-app folder unless `package.json` / `CLAUDE.md` says otherwise.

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

Repos may use `main` or `master` as the default branch—follow `origin/HEAD` or team convention. Replace `<short-topic>` with a user slug or `scratch`.

### 4. Stash vs dependencies (continue path)

Before starting the server, if the user chose **continue**, check whether the stash touches dependency files:

```bash
git stash show stash@{0} -- '**/package.json' 'pnpm-lock.yaml' 2>/dev/null | head -20
```

If **any** `package.json` or `pnpm-lock.yaml` changes (or new workspace package dirs) appear, **pop now**: `git stash pop`. Otherwise `pnpm install` / `pnpm start` runs against the wrong tree and causes bad lockfiles and conflicts. If the stash is **only** source, it can stay until later (optional pop in Action Templates).

### 5. Pre-flight: registry auth and Node version

Run these checks **before** `pnpm install` or `pnpm start`. Skipping them is the single most common cause of cascading failures.

#### Registry auth (JFrog / Artifactory)

Many Workiva repos set `registry = https://workivaeast.jfrog.io/.../npm-prod/` and `always-auth = true` in the project `.npmrc`. Credentials live in the developer's **`~/.npmrc`** (not committed) as a `_authToken` JWT.

1. **Check whether the token is valid** (does not print the token itself):

   ```bash
   node -e "
     const fs = require('fs');
     const m = fs.readFileSync(process.env.HOME+'/.npmrc','utf8').match(/_authToken=(.+)/);
     if (!m) { console.log('NO TOKEN in ~/.npmrc'); process.exit(1); }
     const payload = JSON.parse(Buffer.from(m[1].split('.')[1], 'base64url'));
     const ok = payload.exp > Date.now() / 1000;
     console.log(ok ? 'token valid' : 'TOKEN EXPIRED — run: wk login');
   "
   ```

2. **If expired or missing**, the user must run **`wk login`**. First confirm the `wk` CLI is installed:

   ```bash
   command -v wk >/dev/null && echo "wk found: $(wk -v)" || echo "wk NOT FOUND — install it first"
   ```

   **If `wk` is not found**, follow the complete installation process:

   **Prerequisites** (user must complete these manually):
   - **Workiva GitHub Setup**: SSH Authentication Key and SSH Signing Key (no passphrase!)
   - **Docker**: Must be running (`docker --version`)
   - **aws-iam-authenticator**: `brew install aws-iam-authenticator`
   - **helm**: `brew install helm`

   **Install wk CLI**:

   ```bash
   curl -s https://h.inf.workiva.net/s/wk-backend/install.sh -o install.sh && bash install.sh && rm install.sh
   ```

   **Setup PATH and environment**:

   ```bash
   export PATH=~/.wk/bin:$PATH
   wk login
   source ~/.wk/profile
   ```

   **Verify installation** by running the wk CLI check again. If issues persist, troubleshoot:

   - **`wk not found`** → Ensure `/Users/$USER/.wk/bin` is on PATH: `export PATH=~/.wk/bin:$PATH`
   - **`env | FAIL`** → Run `source ~/.wk/profile` (if file doesn't exist, run `wk login` first)
   - **`ssh | FAIL` (passphrase protected)** → Remove SSH key passphrase: `ssh-keygen -p -f ~/.ssh/id_ed25519`
   - **`workiva-build-cli | FAIL`** → Run `wk build` to install missing build CLI

   After successful installation, re-run the token check above to confirm `~/.npmrc` was updated.

3. **If 401 persists after a fresh `wk login`**, this is an access/policy issue (lost Artifactory permissions), not a code or Vite bug. Direct the user to their platform support channel.

#### Node version

1. Read `engines.node` from root `package.json` (e.g. `^20.19.2`).
2. Check the active version: `node -v`.
3. If they do not match:
   - Tell the user to run **`nvm use`** (or `fnm use`) — the repo should have `.nvmrc` / `.node-version`.
   - If the project `.npmrc` has **`use-node-version=`**, pnpm will use that Node for `pnpm` commands automatically, but bare `node` still uses the shell version.
   - If the project `.npmrc` has **`engine-strict=true`**, `pnpm install` will **hard-fail** until Node matches — this is intentional.

### 6. Install dependencies

From the monorepo root, run **`pnpm install`**. Read the output carefully:

- **Exit 0 with no 401 lines** → healthy install. Proceed to §7.
- **`ERR_PNPM_FETCH_401`** → token is expired or invalid. Go back to §5 registry auth.
- **Exit 0 but log shows 401s with `downloaded 0` / heavy `reused` counts** → pnpm served everything from its local store while the registry rejected requests. The `node_modules` tree is **not reliable** for a clean start. Fix auth (§5), then `pnpm install` again. If packages are still stale, delete root `node_modules` and reinstall.
- **`ERR_PNPM_UNSUPPORTED_ENGINE`** → wrong Node version. Go back to §5 Node version.

### 7. Dev server on port 8080

From monorepo root:

1. Free the port:

   ```bash
   lsof -ti :8080 | xargs kill -9 2>/dev/null || true
   ```

2. Start (long-running; often background): `pnpm start`. If `start` is missing, check `package.json` or `CLAUDE.md` for the right script (e.g. `pnpm start:standalone`).

3. Confirm something listens (e.g. `lsof -i :8080`).

### 8. Cursor Simple Browser (not system browser)

The Simple Browser is not opened from the terminal. Instruct the user:

1. `Cmd+Shift+P` → **Simple Browser: Show**
2. URL: `http://localhost:8080/?wkdev=true` when the local Workiva shell expects that query flag; use `http://localhost:8080` if they want plain localhost only.

**Never** use the system `open` command when they asked for the Cursor browser.

### 9. Troubleshooting (server started but errors appear)

**First**: if a stash from setup still exists, check it for `package.json` / `pnpm-lock.yaml` changes (`git stash list`, `git stash show stash@{0} -- ...`). **Pop before reinstalling** if those files are in the stash.

Work through these **in order** — stop as soon as the server runs cleanly:

1. **Port in use** → kill 8080, retry `pnpm start`.
2. **Vite "Failed to run dependency scan" / "cannot resolve" workspace or npm packages** → almost always an incomplete `node_modules` from a prior failed or partial install. Verify auth (§5), reinstall (§6), then clear Vite cache: `rm -rf node_modules/.vite*` (or `apps/<app>/node_modules/.vite-<mode>`). **Do not** work around this with `resolve.alias` hacks in `vite.config.ts`.
3. **Lockfile drift** (error mentions missing versions or phantom deps) → `git checkout HEAD -- pnpm-lock.yaml`, then `pnpm install`.
4. **Full-screen Vite HMR overlay blocking UI** → set `server.hmr.overlay: false` in the app's `vite.config.ts` as a **temporary** measure while you fix the real cause above.

After fixes, ask the user to refresh Simple Browser.

### 10. Handoff

State that the environment is ready (branch, stash note, URL). Ask for the **prototype topic** next.

## Decision Trees

**After stash, before server**

1. User chose **continue**?
   - Yes → Inspect stash for `package.json` / `pnpm-lock.yaml` → if present, **stash pop** → proceed to §5.
   - No → go to 2.
2. User chose **change branch**?
   - Yes → Parse GitHub URL → checkout → **author check** → if not author, **new branch** from `HEAD` → proceed to §5.
   - No → go to 3.
3. User chose **start over**?
   - Yes → detect default branch → fetch → checkout main/master → pull → **new** `prototype/<topic>-<date>` → proceed to §5.

**Troubleshooting**

1. Stash still listed and includes lock/package changes? → **Pop** → then §6 install.
2. Registry auth failed (401)? → §5 registry auth → §6 install.
3. Wrong Node version? → §5 Node version → §6 install.
4. Install succeeded but Vite errors? → §9 in order (port → dep scan / cache → lockfile → overlay).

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

**Check wk CLI installed**

```bash
command -v wk >/dev/null && echo "wk found: $(wk -v)" || echo "wk NOT FOUND — install it first"
```

**Install wk CLI (if missing) with full setup**

```bash
# Install wk CLI
curl -s https://h.inf.workiva.net/s/wk-backend/install.sh -o install.sh && bash install.sh && rm install.sh

# Setup PATH and environment
export PATH=~/.wk/bin:$PATH
wk login
source ~/.wk/profile

# Verify installation
command -v wk >/dev/null && echo "wk found: $(wk -v)" || echo "wk installation failed"
```

**wk CLI troubleshooting (run after installation fails)**

```bash
# Check if wk is on PATH
command -v wk >/dev/null && echo "wk found: $(wk -v)" || echo "wk NOT on PATH"

# Add wk to PATH if missing
export PATH=~/.wk/bin:$PATH

# Check if profile exists and source it
if [ -f ~/.wk/profile ]; then
  source ~/.wk/profile
  echo "Sourced ~/.wk/profile"
else
  echo "~/.wk/profile not found - run 'wk login' first"
fi

# Test wk functionality
wk version || echo "wk command failed - check prerequisites"
```

**Check registry token validity**

```bash
node -e "
  const fs = require('fs');
  const m = fs.readFileSync(process.env.HOME+'/.npmrc','utf8').match(/_authToken=(.+)/);
  if (!m) { console.log('NO TOKEN in ~/.npmrc'); process.exit(1); }
  const payload = JSON.parse(Buffer.from(m[1].split('.')[1], 'base64url'));
  const ok = payload.exp > Date.now() / 1000;
  console.log(ok ? 'token valid' : 'TOKEN EXPIRED — run: wk login');
"
```

**Check Node version against engines**

```bash
node -v
node -e "const e=require('./package.json').engines; console.log('engines.node:', e && e.node || 'not set');"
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

**Clear Vite cache**

```bash
rm -rf node_modules/.vite*
# For monorepos with per-app caches:
rm -rf apps/*/node_modules/.vite*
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
- [ ] **Pre-flight**: registry token valid? Node version matches `engines`?
- [ ] `pnpm install` clean (no 401, correct engine)?
- [ ] Port 8080 free → `pnpm start` (or documented alternate script).
- [ ] Simple Browser URL given; no `open` for Cursor browser.
- [ ] If errors: stash+deps → auth → Node → port → Vite cache → lockfile → overlay.
- [ ] Ready message + prototype topic prompt.

## Common Pitfalls

- **Running `pnpm install` while dependency changes are only in the stash** — regenerates lockfile / `node_modules` against the wrong tree; pop stash with dep changes first.
- **Using `open` or the system default browser** when the user wanted **Cursor Simple Browser**.
- **Committing on someone else's branch** — always branch off when author email does not match (unless they explicitly own that branch).
- **Starting the dev server before the user picks** continue / change / start over — breaks the workflow and may use the wrong branch.
- **Ignoring repo-specific start scripts** — always confirm `package.json` / `CLAUDE.md` if `pnpm start` fails or is missing.
- **Treating Vite "cannot resolve" as a Vite-only bug** — this is almost always an incomplete `node_modules` from an expired JFrog token or failed install. Fix auth and reinstall **before** editing `vite.config.ts`.
- **Assuming `pnpm install` succeeded because exit code 0** — if the log shows 401s and zero downloads, the tree was served from cache and may be stale. Refresh auth and reinstall.
- **Incomplete wk CLI installation** — just running the install script isn't enough; must also set PATH (`export PATH=~/.wk/bin:$PATH`), run `wk login`, and `source ~/.wk/profile`.
- **SSH keys with passphrases breaking wk** — wk cannot use passphrase-protected SSH keys; remove with `ssh-keygen -p -f ~/.ssh/id_ed25519`.
- **Missing prerequisites for wk** — Docker must be running, and aws-iam-authenticator + helm must be installed before wk will work properly.

## Related Skills

- **local-prototyping-workspace-workiva** — Broader prototyping workspace context, environment checks, and extended troubleshooting when setup fails for non-Vite reasons.
- **create-skill** — if you want to capture project-specific dev conventions (e.g. alternate ports or scripts) as a separate skill.
- **update-cursor-settings** — unrelated to git/server flow; use when the user asks to change editor preferences while prototyping.
- **create-rule** — use for persistent repo-wide AI guidance (e.g. "always use monorepo root for pnpm") in `.cursor/rules` or `AGENTS.md`.

Project-specific docs (`CLAUDE.md`, root `package.json`) are the source of truth when this skill's defaults (8080, `pnpm start`, `?wkdev=true`) differ per repo.
