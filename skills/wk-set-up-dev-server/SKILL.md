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

## Agent Execution Flow

Execute these steps in **strict sequence**. **User interaction is expected** for prerequisite blockers - pause execution and provide clear guidance.

### Continuation Commands

When user completes manual steps, they can resume with:
- **"continue setup"** - Resume from last failed step
- **"retry from step X"** - Restart from specific step  
- **"start over"** - Begin entire flow again

### Step 1: Environment Setup

Set working directory to **workspace root** (where `pnpm start` is defined). Verify with `ls package.json pnpm-workspace.yaml 2>/dev/null`.

### Step 2: Git State Management

**Always stash first** to ensure clean git state:

```bash
git status
git stash push -u -m "set-up-dev-server: before prototype setup"
```

**Immediately after stashing**, check if dependency files were stashed:

```bash
git stash show stash@{0} -- '**/package.json' 'pnpm-lock.yaml' 2>/dev/null | head -5
```

**If any dependency files appear in stash output**, pop immediately:
```bash
git stash pop
```

### Step 3: Branch Strategy (Smart Decision)

**Intelligent branch handling** based on current state:

```bash
CURRENT_BRANCH=$(git branch --show-current)
echo "Currently on branch: $CURRENT_BRANCH"

# If user provided GitHub URL, parse and checkout
if [[ -n "$GITHUB_URL" ]]; then
  # Handle GitHub URL as described in Action Templates  
  echo "Checking out from GitHub URL: $GITHUB_URL"
  # (Parse PR/branch URL logic here)
  
# If on existing prototype branch, stay and sync
elif [[ "$CURRENT_BRANCH" =~ ^prototype/ ]]; then
  echo "✅ Already on prototype branch - syncing with remote"
  git fetch origin
  if git show-ref --verify --quiet "refs/remotes/origin/$CURRENT_BRANCH"; then
    git pull --ff-only origin "$CURRENT_BRANCH" || {
      echo "⚠️  Cannot fast-forward. Your branch has diverged."
      echo "Continuing with current state - resolve conflicts later if needed."
    }
  else
    echo "ℹ️  Local prototype branch (no remote tracking)"
  fi
  
# Default: Create fresh prototype branch  
else
  echo "Creating fresh prototype branch from default"
  DEFAULT_BRANCH=$(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@^refs/remotes/origin/@@' || echo "main")
  git fetch origin
  git checkout "$DEFAULT_BRANCH" 2>/dev/null || git checkout main 2>/dev/null || git checkout master
  git pull origin $(git branch --show-current)
  git checkout -b prototype/dev-setup-$(date +%Y%m%d-%H%M)
fi
```

**Key improvement**: Preserves user's existing prototype work instead of always creating new branches.

### Step 4: Prerequisites Validation Chain

Execute in **exact order**. Each step must pass before proceeding. **User interaction is expected** for blockers.

#### 4.1 Node Version Check

```bash
# Check required vs actual Node version
node -e "
const pkg = require('./package.json');
const required = pkg.engines && pkg.engines.node;
const actual = process.version;
console.log('Repository requires:', required || 'not specified');
console.log('Currently active:', actual);
if (required) {
  const reqMajor = required.match(/(\d+)/)?.[1];
  const actMajor = actual.match(/v(\d+)/)?.[1];
  if (reqMajor && actMajor && reqMajor !== actMajor) {
    console.log('❌ VERSION_MISMATCH');
    process.exit(1);
  }
}
console.log('✅ NODE_VERSION_OK');
"
```

**If VERSION_MISMATCH detected**, first check if nvm is available:

```bash
# Check for nvm availability
if command -v nvm >/dev/null 2>&1 || [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  echo "✅ NVM_AVAILABLE"
elif command -v fnm >/dev/null 2>&1; then
  echo "✅ FNM_AVAILABLE" 
elif command -v n >/dev/null 2>&1; then
  echo "✅ N_AVAILABLE"
else
  echo "❌ NO_NODE_MANAGER"
fi
```

**Then attempt autonomous execution if possible, otherwise provide user guidance**:

**If FNM_AVAILABLE - TRY AUTONOMOUS FIRST**:
```bash
# Attempt autonomous Node version switch with fnm
REQUIRED_MAJOR=$(node -e "const pkg=require('./package.json'); console.log((pkg.engines?.node || '').match(/(\d+)/)?.[1] || '20')")

echo "🔧 Attempting autonomous Node version switch..."
echo "Switching to Node.js v$REQUIRED_MAJOR using fnm..."

# Try to use existing version first
if fnm use $REQUIRED_MAJOR 2>/dev/null; then
  echo "✅ Node version switched successfully"
  node -v
elif fnm install $REQUIRED_MAJOR && fnm use $REQUIRED_MAJOR; then
  echo "✅ Node version installed and switched successfully"  
  node -v
else
  echo "❌ Autonomous Node switch failed - user interaction required"
  exit 1
fi
```

**If autonomous execution fails, provide user guidance**:
```
🚫 Node.js version switch failed - manual intervention needed

Repository needs: Node.js [required-version]
You currently have: Node.js [current-version]

PLEASE RUN IN YOUR TERMINAL:
1. fnm use [required-major-version]
2. If version not installed:
   fnm install [required-major-version]
   fnm use
3. Verify: node -v
4. Then say "continue setup"
```

**If NVM_AVAILABLE - MANUAL ONLY** (shell function complexity):
```
🚫 Node.js version mismatch detected!

Repository needs: Node.js [required-version]
You currently have: Node.js [current-version]

PLEASE RUN IN YOUR TERMINAL:
1. nvm use
2. If "N/A: version not installed":
   nvm install [required-major-version]
   nvm use  
3. Verify: node -v
4. Then say "continue setup"
```

**If N_AVAILABLE - MANUAL ONLY** (requires sudo):
```
🚫 Node.js version mismatch detected!

Repository needs: Node.js [required-version]
You currently have: Node.js [current-version]

PLEASE RUN IN YOUR TERMINAL:
1. n [required-major-version]
2. Verify: node -v  
3. Then say "continue setup"
```

**If NO_NODE_MANAGER**:
```
🚫 Node.js version mismatch detected!

Repository needs: Node.js [required-version]
You currently have: Node.js [current-version]

"nvm: command not found" means Node Version Manager isn't available.

RECOMMENDED (Workiva-sanctioned approach):
Use Homebrew (already used for aws-iam-authenticator, helm, etc.):

1. Update Homebrew first (ensures latest packages):
   brew update

2. Install fnm via Homebrew:
   brew install fnm
   echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
   source ~/.zshrc

3. Install and use Node version:
   fnm install [required-major-version]
   
   If prompted "Can't find an installed Node version matching v[X.Y.Z]. Do you want to install it? answer [y/N]:"
   → Type "y" and press Enter
   
   fnm use

4. Verify: node -v (should show v[required-major-version])

After Node is fixed, say "continue setup" and I'll verify the version.

💡 fnm is recommended because it uses Homebrew (Workiva's standard package manager) 
   and is faster than nvm for daily Node version switching.
```

**If autonomous Node switching succeeds**: Continue directly to Step 4.2 (registry authentication).

**If autonomous switching fails or other Node managers detected**: Pause and provide manual guidance above.

**After user manually fixes Node version**: Resume from Step 4.1 validation.

#### 4.2 Registry Authentication Check

**IMPORTANT**: `wk login` writes credentials to `~/.wk/config/npm.toml`, NOT `~/.npmrc`. The actual auth is controlled by `~/.wk/profile` setting `NPM_CONFIG_USERCONFIG=~/.wk/config/npm.toml`. We validate by testing the registry directly.

**Step 1**: Ensure wk profile is loaded (sets NPM_CONFIG_USERCONFIG):
```bash
export PATH="$HOME/.wk/bin:$PATH"
source ~/.wk/profile 2>/dev/null || echo "⚠️  ~/.wk/profile not found - run: wk login"
echo "NPM_CONFIG_USERCONFIG=$NPM_CONFIG_USERCONFIG"
```

**Step 2**: Check all possible npm config locations:
```bash
echo "=== Checking npm config locations ==="
[ -f ~/.wk/config/npm.toml ] && echo "✅ wk npm config: $(stat -f '%Sm' ~/.wk/config/npm.toml 2>/dev/null || stat -c '%y' ~/.wk/config/npm.toml)" || echo "❌ ~/.wk/config/npm.toml missing"
[ -f ~/.npmrc ] && echo "ℹ️  ~/.npmrc exists: $(stat -f '%Sm' ~/.npmrc 2>/dev/null || stat -c '%y' ~/.npmrc)" || echo "ℹ️  ~/.npmrc not present"
[ -f .npmrc ] && echo "ℹ️  project .npmrc exists" || echo "ℹ️  no project .npmrc"
```

**Step 3**: Test the actual registry authentication (most reliable method):
```bash
# Test auth by pinging the registry - this uses whatever config npm actually resolves
pnpm ping 2>&1 | head -5
```

**Interpreting results**:
- ✅ `pnpm ping` succeeds → auth is working, proceed to Step 5
- ❌ 401/Unauthorized → token expired or not being loaded, run `wk login` + `source ~/.wk/profile`
- ❌ ECONNREFUSED/network error → non-auth issue, check network/VPN

**If any ❌ token status**, first check wk CLI availability:
```bash
command -v wk >/dev/null && echo "✅ WK_FOUND" || echo "❌ WK_NOT_FOUND"
```

**If WK_NOT_FOUND**, pause and provide **installation guidance**:

```
🚫 Workiva CLI (wk) not found!

PLEASE INSTALL WK CLI:

1. Ensure prerequisites are ready:
   □ Docker Desktop is running
   □ SSH keys set up for GitHub (no passphrase!)
   □ brew install aws-iam-authenticator  
   □ brew install helm

2. Install wk CLI:
   curl -s https://h.inf.workiva.net/s/wk-backend/install.sh -o install.sh && bash install.sh && rm install.sh

3. Set up your shell:
   echo 'export PATH="$HOME/.wk/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc

4. Then say "continue setup" and I'll resume authentication
```

**If WK_FOUND but registry auth fails**, pause and provide **login guidance**:

```
🚫 Workiva registry authentication needed!

The npm registry is returning 401/Unauthorized. Run wk login to refresh.

🔑 KEY INSIGHT: wk login writes credentials to ~/.wk/config/npm.toml 
   (NOT ~/.npmrc). The ~/.wk/profile sets NPM_CONFIG_USERCONFIG to 
   point npm/pnpm at this file. You MUST source ~/.wk/profile in every 
   new shell for pnpm to find the credentials.

PLEASE RUN IN YOUR TERMINAL (in exact order):
1. export PATH="$HOME/.wk/bin:$PATH"
2. wk login  
3. source ~/.wk/profile

💡 CRITICAL: Run step 1 first, or wk login will fail with "command not found"
💡 CRITICAL: Run step 3 in the SAME shell Cursor is using, or pnpm won't 
   see the credentials (the NPM_CONFIG_USERCONFIG env var is shell-scoped)

This will:
- Open your browser for Workiva SSO login  
- Update ~/.npmrc with fresh token
- Configure environment variables
- May require MFA approval

EXPECTED OUTPUT:
✅ Look for: "Authentication Process Complete"
⚠️  Common warnings (can ignore):
   - "using deprecated github configuration parsing" 
   - "SSH key is not passphrase protected" (this is correct for wk)
   - "Environment not configured" (fixed by step 3)
   - Docker config merge warnings (non-critical)

IMPORTANT: Run step 3 (source ~/.wk/profile) after wk login completes.

After successful login, say "continue setup" and I'll verify the token.

❓ If wk login fails completely:
   - Ensure Docker is running
   - Check SSH keys have no passphrase  
   - Try: mkdir -p ~/.docker (fixes config merge warning)
   - Try: wk build (installs missing build tools)
```

**After user completes login**: Re-run Step 4.2 token validation before proceeding.

**Common wk login scenarios and next steps**:

✅ **Success indicators in wk login output**:
- "Authentication Process Complete"
- "Artifactory: Successfully authenticated!"
- Various "[INFO] writing config" messages

⚠️ **Warnings you can ignore**:
- "using deprecated github configuration parsing" - cosmetic warning
- "SSH key is not passphrase protected" - this is correct for wk compatibility  
- "Environment not configured" + "Run: source ~/.wk/profile" - you'll fix this next
- Docker config merge failures - non-critical for npm authentication

🔧 **What to do after wk login succeeds**:
```bash
# REQUIRED: Load the new environment
source ~/.wk/profile

# OPTIONAL: Fix Docker warning (if you use Docker)
mkdir -p ~/.docker

# OPTIONAL: Add to shell profile (prevents future "env FAIL")
echo 'source ~/.wk/profile' >> ~/.zshrc
```

Then say "continue setup" to verify the token and proceed.

**If auth still fails after successful wk login**:

🔑 **Remember**: `wk login` writes to `~/.wk/config/npm.toml`, NOT `~/.npmrc`. The env var `NPM_CONFIG_USERCONFIG` (set by `~/.wk/profile`) tells npm/pnpm to use the wk config.

🔍 **Debug steps to run**:
```bash
# 1. Check wk's npm config was recently updated
stat -f "%Sm" ~/.wk/config/npm.toml   # macOS
stat -c "%y" ~/.wk/config/npm.toml     # Linux

# 2. Verify NPM_CONFIG_USERCONFIG is set (from sourcing wk profile)
echo "NPM_CONFIG_USERCONFIG=$NPM_CONFIG_USERCONFIG"
# Should be: /Users/<you>/.wk/config/npm.toml

# 3. If empty, source the profile
source ~/.wk/profile

# 4. Test actual auth (most reliable check)
pnpm ping

# 5. If pnpm ping succeeds, proceed. If 401, see below.
```

🚨 **Common causes of persistent 401 after wk login**:
- **Profile not sourced in Cursor's shell**: `NPM_CONFIG_USERCONFIG` is set per-shell. Run `source ~/.wk/profile` in the SAME shell Cursor uses.
- **Stale ~/.npmrc overrides wk config**: If `~/.npmrc` has an old `_authToken` for the same registry, it may take precedence. Either delete it or move aside: `mv ~/.npmrc ~/.npmrc.bak`
- **Project `.npmrc` forces user config**: Some projects have `userconfig=` or specific registry overrides. Check the project's `.npmrc`.
- **wk login didn't actually complete**: Check timestamp of `~/.wk/config/npm.toml` — should be recent.

**Nuclear option** (if all else fails):
```bash
# Back up old .npmrc (often the culprit)
mv ~/.npmrc ~/.npmrc.bak.$(date +%Y%m%d)

# Re-run wk login
export PATH="$HOME/.wk/bin:$PATH"
wk login
source ~/.wk/profile

# Verify auth works now
pnpm ping
```

**For persistent shell setup** (recommended):
```bash
echo 'export PATH="$HOME/.wk/bin:$PATH"' >> ~/.zshrc
echo 'source ~/.wk/profile 2>/dev/null' >> ~/.zshrc
```

### Step 5: Dependency Installation

```bash
# Clean install to avoid stale cache issues
rm -rf node_modules/.pnpm node_modules/.cache 2>/dev/null || true

# Install dependencies
pnpm install
```

**Installation validation**:
```bash
# Check exit code and scan for auth errors
if [ $? -ne 0 ]; then
  echo "❌ pnpm install failed"
  exit 1
fi

# Check for hidden auth failures (exit 0 but 401s in log)
if pnpm install --loglevel=info 2>&1 | grep -q "401\|Unauthorized"; then
  echo "❌ Hidden auth failures detected"
  echo "Re-run registry authentication and retry"
  exit 1
fi

echo "✅ Dependencies installed successfully"
```

**If installation fails**: Return to Step 4.2 (registry auth) and retry entire chain.

### Step 6: Development Server Startup

```bash
# Clear port 8080
lsof -ti :8080 | xargs kill -9 2>/dev/null || true

# Determine start command
START_CMD="start"
if ! npm run $START_CMD --silent 2>/dev/null; then
  # Check for alternative start commands
  if npm run start:standalone --silent 2>/dev/null; then
    START_CMD="start:standalone"
  elif npm run serve --silent 2>/dev/null; then
    START_CMD="serve"
  else
    echo "❌ No valid start command found in package.json"
    exit 1
  fi
fi

# Start development server (background)
echo "Starting development server with: pnpm $START_CMD"
pnpm $START_CMD &
SERVER_PID=$!

# Wait for server to be ready
for i in {1..30}; do
  if lsof -i :8080 >/dev/null 2>&1; then
    echo "✅ Development server running on port 8080 (PID: $SERVER_PID)"
    break
  fi
  sleep 1
done

# Verify server is actually responding
if ! curl -s http://localhost:8080 >/dev/null; then
  echo "❌ Server started but not responding. Check logs."
  # Leave server running for user to debug
fi
```

### Step 7: Browser Setup

**Instruct user exactly**:
```
Development server is ready! To view your application:

1. Press Cmd+Shift+P (macOS) or Ctrl+Shift+P (Windows/Linux)
2. Type "Simple Browser: Show" and press Enter
3. Enter URL: http://localhost:8080/?wkdev=true

Your development environment is now ready for prototyping.
```

**Never use `open` command** - the user specifically requested Cursor's Simple Browser.

### Step 8: Error Recovery Patterns

**If server startup fails or shows errors**, execute recovery in this order:

#### 8.1 Vite Dependency Resolution Errors
```bash
# Clear all Vite caches
rm -rf node_modules/.vite* apps/*/node_modules/.vite* 2>/dev/null || true

# Clear pnpm cache and reinstall
pnpm store prune
rm -rf node_modules
pnpm install

# Restart server
lsof -ti :8080 | xargs kill -9 2>/dev/null || true
pnpm $START_CMD
```

#### 8.2 Lockfile Conflicts
```bash
# Reset lockfile and reinstall
git checkout HEAD -- pnpm-lock.yaml 2>/dev/null || true
pnpm install
lsof -ti :8080 | xargs kill -9 2>/dev/null || true
pnpm $START_CMD
```

#### 8.3 Persistent HMR Overlay Issues
```bash
# Temporarily disable overlay (last resort)
find . -name "vite.config.*" -not -path "./node_modules/*" | head -1 | xargs -I {} \
  sed -i.bak 's/server: {/server: { hmr: { overlay: false },/' {}
echo "⚠️ Disabled HMR overlay as temporary fix. Address root cause when possible."
```

**After any recovery**: Instruct user to refresh Simple Browser.

### Step 9: Success Handoff

Output **exactly**:
```
🎉 Development environment ready!

✅ Git: Working on branch [branch-name]
✅ Node.js: Version [version] (matches repository requirements)  
✅ Registry: Authenticated with Workiva npm registry
✅ Dependencies: Installed and verified ([X] packages)
✅ Server: Running on http://localhost:8080
✅ Browser: Use Cmd+Shift+P → Simple Browser: Show → http://localhost:8080/?wkdev=true

🚀 Environment is ready for prototyping!

What would you like to build? I can help you:
- Create new components or pages
- Modify existing UI elements  
- Set up routing or state management
- Add new features to the application

Just describe what you want to prototype and I'll help implement it.
```

## Execution Rules for AI Agents

### Critical Success Patterns

1. **Always execute steps 1-7 in sequence** - never skip or reorder
2. **Fail fast on prerequisites** - don't attempt workarounds for missing tools
3. **Auto-create prototype branches** - reduces user decision fatigue
4. **Validate each step** before proceeding to next
5. **Use exact command templates** from Action Templates section

### Error Recovery Strategy

**On any step failure**: Return to the failed step's prerequisite and re-execute the chain from there.

**Example**: If Step 5 (dependencies) fails → return to Step 4.2 (registry auth) → re-execute Steps 4.2, 5, 6, 7.

### User Interaction Minimization

**Never ask branching questions**. Default behaviors:
- No GitHub URL provided → Create fresh prototype branch
- GitHub URL provided → Checkout + safety branch  
- Prerequisite missing → Stop with clear remediation instructions
- Server errors → Auto-attempt recovery patterns

## Action Templates for AI Agents

Use these exact command sequences. Do not modify unless explicitly required.

**Step 2: Git stash and dependency check**

```bash
# Always stash first
git status
git stash push -u -m "set-up-dev-server: before prototype setup"

# Check for dependency files in stash
if git stash show stash@{0} -- '**/package.json' 'pnpm-lock.yaml' 2>/dev/null | head -5 | grep -q .; then
  echo "Dependency files in stash - popping immediately"
  git stash pop
fi
```

**Step 3: GitHub URL parsing (if provided)**

```bash
# Parse PR URL: https://github.com/org/repo/pull/123
if [[ "$GITHUB_URL" =~ pull/([0-9]+) ]]; then
  PR_NUM=${BASH_REMATCH[1]}
  git fetch origin pull/$PR_NUM/head:pr-$PR_NUM
  git checkout pr-$PR_NUM
  git checkout -b prototype/from-pr$PR_NUM-$(date +%Y%m%d-%H%M)
fi

# Parse branch URL: https://github.com/org/repo/tree/branch-name  
if [[ "$GITHUB_URL" =~ tree/(.+)$ ]]; then
  BRANCH_NAME=${BASH_REMATCH[1]}
  git fetch origin
  git checkout $BRANCH_NAME 2>/dev/null || git checkout -t origin/$BRANCH_NAME
  git checkout -b prototype/from-$(echo $BRANCH_NAME | tr '/' '-')-$(date +%Y%m%d-%H%M)
fi
```

**Step 3: Smart branch handling**

```bash
CURRENT_BRANCH=$(git branch --show-current)
echo "Currently on branch: $CURRENT_BRANCH"

# Check if already on prototype branch
if [[ "$CURRENT_BRANCH" =~ ^prototype/ ]]; then
  echo "✅ Already on prototype branch - syncing with remote"
  git fetch origin
  if git show-ref --verify --quiet "refs/remotes/origin/$CURRENT_BRANCH"; then
    git pull --ff-only origin "$CURRENT_BRANCH" 2>/dev/null || {
      echo "⚠️  Branch diverged - continuing with current state"
    }
  fi
else
  # Create fresh prototype branch
  DEFAULT_BRANCH=$(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@^refs/remotes/origin/@@' || echo "main") 
  git fetch origin
  git checkout "$DEFAULT_BRANCH" 2>/dev/null || git checkout main 2>/dev/null || git checkout master
  git pull origin $(git branch --show-current)
  git checkout -b prototype/dev-setup-$(date +%Y%m%d-%H%M)
fi
```

**Step 4.1: Node version validation with autonomous switching**

```bash
# Check Node version compatibility
REQUIRED_NODE=""
REQUIRED_MAJOR=""
ACTUAL_MAJOR=""

eval $(node -e "
const pkg = require('./package.json');
const required = pkg.engines && pkg.engines.node;
const actual = process.version;
console.log('Repository requires:', required || 'not specified');  
console.log('Currently active:', actual);
if (required) {
  const reqMajor = required.match(/(\d+)/)?.[1];
  const actMajor = actual.match(/v(\d+)/)?.[1];
  console.log('export REQUIRED_NODE=\"' + required + '\"');
  console.log('export REQUIRED_MAJOR=\"' + reqMajor + '\"');
  console.log('export ACTUAL_MAJOR=\"' + actMajor + '\"');
  if (reqMajor && actMajor && reqMajor !== actMajor) {
    console.log('❌ VERSION_MISMATCH');
    console.log('Required major:', reqMajor);
    console.log('Active major:', actMajor);
    process.exit(1);
  }
}
console.log('✅ NODE_VERSION_OK');
")

# If version matches, continue
if [ $? -eq 0 ]; then
  echo "✅ NODE_VERSION_OK"
  exit 0
fi

# Version mismatch - attempt autonomous fix with fnm first
if command -v fnm >/dev/null 2>&1; then
  echo "✅ FNM_AVAILABLE - attempting autonomous Node switch..."
  
  # Try to use existing version first
  if fnm use $REQUIRED_MAJOR 2>/dev/null; then
    echo "✅ Switched to existing Node.js v$REQUIRED_MAJOR"
    node -v
    echo "NODE_SWITCH_SUCCESS"
    exit 0
  # Try to install and use  
  elif fnm install $REQUIRED_MAJOR 2>/dev/null && fnm use $REQUIRED_MAJOR 2>/dev/null; then
    echo "✅ Installed and switched to Node.js v$REQUIRED_MAJOR"
    node -v
    echo "NODE_SWITCH_SUCCESS"  
    exit 0
  else
    echo "❌ FNM_AUTONOMOUS_FAILED - user interaction needed"
  fi
fi

# If autonomous failed or other managers, check all available tools
echo "Checking available Node version managers for manual guidance..."

if command -v brew >/dev/null 2>&1; then
  echo "✅ HOMEBREW_AVAILABLE"
  BREW_OUTDATED=$(brew outdated --quiet 2>/dev/null | wc -l | tr -d ' ')
  if [ "$BREW_OUTDATED" -gt 0 ]; then
    echo "⚠️  HOMEBREW_OUTDATED ($BREW_OUTDATED packages - optional: brew update when convenient)"
  else
    echo "✅ HOMEBREW_UP_TO_DATE"
  fi
else
  echo "❌ HOMEBREW_NOT_FOUND"
fi

if command -v nvm >/dev/null 2>&1 || [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  echo "✅ NVM_AVAILABLE"
elif command -v fnm >/dev/null 2>&1; then
  echo "✅ FNM_AVAILABLE"
elif command -v n >/dev/null 2>&1; then
  echo "✅ N_AVAILABLE"  
else
  echo "❌ NO_NODE_MANAGER"
fi

exit 1
```

**Step 4.2: Registry authentication check (uses wk config, not ~/.npmrc)**

```bash
# Load wk environment (sets NPM_CONFIG_USERCONFIG to point at ~/.wk/config/npm.toml)
export PATH="$HOME/.wk/bin:$PATH"
source ~/.wk/profile 2>/dev/null || echo "⚠️  Run: wk login"

# Test actual registry authentication - most reliable validation
# Exit 0 = auth works, non-zero = auth failed
pnpm ping 2>&1 | tee /tmp/pnpm-ping-result
if grep -qi "pong\|200" /tmp/pnpm-ping-result; then
  echo "✅ REGISTRY_AUTH_OK"
else
  grep -qi "401\|unauthorized\|EAUTHUNKNOWN" /tmp/pnpm-ping-result && echo "❌ TOKEN_EXPIRED_OR_MISSING" || echo "❌ REGISTRY_UNREACHABLE"
fi
```

**Step 4.2: wk CLI installation (if needed)**

```bash
# Validate prerequisites
docker --version >/dev/null 2>&1 || { echo "❌ Docker not running"; exit 1; }
command -v aws-iam-authenticator >/dev/null || { echo "❌ Run: brew install aws-iam-authenticator"; exit 1; }
command -v helm >/dev/null || { echo "❌ Run: brew install helm"; exit 1; }

# Install and configure wk
curl -s https://h.inf.workiva.net/s/wk-backend/install.sh -o install.sh && bash install.sh && rm install.sh
export PATH=~/.wk/bin:$PATH  
wk login
source ~/.wk/profile 2>/dev/null || true
```

**Step 5: Clean dependency installation**

```bash
# Clean install
rm -rf node_modules/.pnpm node_modules/.cache 2>/dev/null || true
pnpm install

# Validate installation
if [ $? -ne 0 ] || pnpm install --loglevel=info 2>&1 | grep -q "401\|Unauthorized"; then
  echo "❌ Installation failed - retry authentication"
  exit 1
fi
```

**Step 4.1: Automated fnm installation (if agent can run)**

```bash
# Update Homebrew first
echo "Updating Homebrew..."
brew update

# Install fnm via Homebrew  
echo "Installing fnm via Homebrew..."
brew install fnm

# Setup fnm in shell
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc

# Get required Node version
REQUIRED_NODE=$(node -e "const pkg=require('./package.json'); console.log((pkg.engines?.node || '').match(/(\d+)/)?.[1] || '20')")

# Install Node version with automatic "y" response
echo "Installing Node.js v$REQUIRED_NODE..."
echo "y" | fnm install $REQUIRED_NODE 2>/dev/null || fnm install $REQUIRED_NODE

# Use the installed version
fnm use $REQUIRED_NODE

# Verify installation
node -v
echo "✅ Node.js version switched successfully"
```

**Step 6: Server startup with validation**

```bash
# Clear port and start server
lsof -ti :8080 | xargs kill -9 2>/dev/null || true

# Find correct start command
START_CMD="start"
npm run $START_CMD --silent >/dev/null 2>&1 || {
  npm run start:standalone --silent >/dev/null 2>&1 && START_CMD="start:standalone" || {
    npm run serve --silent >/dev/null 2>&1 && START_CMD="serve" || {
      echo "❌ No valid start command found"; exit 1;
    }
  }
}

# Start and validate
pnpm $START_CMD &
for i in {1..30}; do
  lsof -i :8080 >/dev/null 2>&1 && { echo "✅ Server ready on :8080"; break; }
  sleep 1
done
```

## Agent Execution Checklist

**Prerequisites (validate before starting)**:
- [ ] Workspace root directory confirmed (`ls package.json pnpm-workspace.yaml`)
- [ ] Git repository present

**Execution sequence (do not skip steps)**:
- [ ] **Step 1**: Set working directory to workspace root
- [ ] **Step 2**: Stash changes + check/pop dependency files immediately  
- [ ] **Step 3**: Create prototype branch (auto-decision based on GitHub URL presence)
- [ ] **Step 4**: Validate Node version + registry authentication in sequence
- [ ] **Step 5**: Clean dependency installation with validation
- [ ] **Step 6**: Server startup with port clearing and command detection
- [ ] **Step 7**: Browser instruction output (never use `open` command)

**On any failure**: Return to the prerequisite step and re-execute chain from there.

**Success output**: Exact template from Step 9 including ✅ checkmarks and "Ready for prototyping" prompt.

## Agent Execution Pitfalls

**Critical mistakes that break the flow**:

- **Attempting to automate interactive processes** — wk login and nvm use require user interaction
- **Not pausing for prerequisite failures** — continuing despite Node version mismatches or auth failures  
- **Providing unclear user instructions** — vague "fix this and try again" instead of specific commands
- **Using system browser** instead of Cursor Simple Browser — ignores user's explicit request
- **Creating unnecessary branches** — destroying user's existing prototype work
- **Assuming `pnpm install` success** based on exit code alone — hidden 401 errors cause runtime failures
- **Working around Vite errors** instead of fixing root cause — creates technical debt
- **Not clearing port 8080** before server startup — causes "address in use" failures

**Success patterns for agents**:

- **Execute steps 1-7 in sequence** but **pause for user interaction** when needed
- **Provide crystal-clear instructions** with exact commands and expected outcomes
- **Preserve user's existing work** — sync prototype branches instead of always creating new ones
- **Fail fast with specific remediation** — detailed guidance for Node version and auth issues
- **Validate each step completion** before proceeding to next
- **Support continuation commands** — "continue setup", "retry from step X"
- **Use exact command templates** from Action Templates section

## Related Skills

- **local-prototyping-workspace-workiva** — Broader prototyping workspace context, environment checks, and extended troubleshooting when setup fails for non-Vite reasons.
- **create-skill** — if you want to capture project-specific dev conventions (e.g. alternate ports or scripts) as a separate skill.
- **update-cursor-settings** — unrelated to git/server flow; use when the user asks to change editor preferences while prototyping.
- **create-rule** — use for persistent repo-wide AI guidance (e.g. "always use monorepo root for pnpm") in `.cursor/rules` or `AGENTS.md`.

Project-specific docs (`CLAUDE.md`, root `package.json`) are the source of truth when this skill's defaults (8080, `pnpm start`, `?wkdev=true`) differ per repo.
