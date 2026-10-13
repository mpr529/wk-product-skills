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
# The committed .npmrc points to Workiva Artifactory. In Workiva-managed agents
# with Artifactory credentials, omit --registry to use the private registry.
# For credential-less environments the public npm registry works because the only
# dependency (skills-ref) is published there and the lockfile pins integrity.
pnpm install --frozen-lockfile --registry=https://registry.npmjs.org/
