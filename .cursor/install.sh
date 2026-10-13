#!/usr/bin/env bash
set -euo pipefail

# Activate Node.js 24 (required by package.json engines.node: ^24.0.0).
# The Cloud Agent default image provides nvm; install the LTS if missing.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# shellcheck source=/dev/null
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 24 >/dev/null 2>&1 || nvm install 24
export PATH="$NVM_BIN:$PATH"

# Enable corepack so pnpm matches package.json#packageManager.
corepack enable
corepack prepare pnpm@11.27.1 --activate

# Install dependencies.
# The committed .npmrc points to Workiva Artifactory. The canonical Workiva
# setup sources ~/.wk/profile (which sets NPM_CONFIG_USERCONFIG to point at
# ~/.wk/config/npm.toml) so pnpm authenticates against Artifactory.
# In credential-less Cloud Agent environments, fall back to the public npm
# registry because skills-ref is published there and the lockfile pins integrity.
if [ -f "$HOME/.wk/profile" ]; then
  # shellcheck source=/dev/null
  source "$HOME/.wk/profile"
  pnpm install --frozen-lockfile
else
  pnpm install --frozen-lockfile --registry=https://registry.npmjs.org/
fi
