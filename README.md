# Workiva Product Skills

 A shared library of AI-ready skill files for Workiva product teams.

Each skill is a structured document that gives an AI the context, frameworks, templates, and decision logic to help you do real PM work — writing Opportunity Proposals, drafting Product Briefs, planning discovery, measuring adoption, and more. The skills work with Google Gemini, ChatGPT, Cursor, and Claude Code.

---

## What's in here

| Skill | What it helps you do |
|-------|----------------------|
| [product-adoption](skills/product-adoption/SKILL.md) | Define adoption success criteria, instrument new features, review adoption health with CPX and Sales |
| [product-brief](skills/product-brief/SKILL.md) | Write and review any section of a Workiva Product Brief — JTBD framing, GSM metrics, KPRs, Amplitude tracking plan, launch milestones |
| [opportunity-proposal](skills/opportunity-proposal/SKILL.md) | Draft, review, or pressure-test an Opportunity Proposal — Executive Summary, Prioritization Context, Product Discovery, Mock Announcement |
| [product-discovery](skills/product-discovery/SKILL.md) | Plan and run discovery — customer models, Product Trio, interviewing, problem distillation, solution discovery, brainstorming, cadence |
| [local-prototyping-workspace](skills/local-prototyping-workspace/SKILL.md) | *(Draft)* Set up or fix a local prototyping workspace — repo root, environment checks, Cursor/agent constraints, troubleshooting when local runs fail |
| [set-up-dev-server](skills/set-up-dev-server/SKILL.md) | Align git, run the dev server (e.g. port 8080), open Simple Browser, troubleshoot Vite — typical ts-grc monorepo flow |
| [jtbd](skills/jtbd/SKILL.md) | Apply Strategyn's ODI methodology — market definition, job mapping, desired outcome statements, Opportunity Algorithm, outcome-based segmentation, JTBD Growth Strategy Matrix |
| [prototype-usability-evaluation](skills/prototype-usability-evaluation/SKILL.md) | Review prototypes and UI for usability and design-level accessibility — Nielsen, NN/g, Rams, GRC UX principles |
| [wcag-accessibility-review](skills/wcag-accessibility-review/SKILL.md) | Point-by-point WCAG 2.2 reviews with pass/fail/cannot determine, evidence, and required limitations |
| [evidence-review](skills/evidence-review/SKILL.md) | Run an evidence review by searching the UXR tracker spreadsheet (live via Drive MCP) and Google Drive for prior research on a problem area |
| [amplitude-planning](skills/amplitude-planning/SKILL.md) | *(Draft)* Turn GSM and business questions into a PM-owned `ANALYTICS-PLAN.md` for Amplitude instrumentation review |
| [amplitude-analysis](skills/amplitude-analysis/SKILL.md) | *(Draft)* Interpret Amplitude results and dashboards against an existing `ANALYTICS-PLAN.md` |
| [sync-skills-to-user](.cursor/skills/sync-skills-to-user/SKILL.md) *(meta)* | One-command install: copy **all** skills to `~/.cursor/skills` and `~/.claude/skills` for Cursor **and** Claude Code (see How to use) |

---

## How to use

The core idea is the same regardless of which AI tool you use: **paste the skill content into the conversation or set it up as a persistent instruction.** The skill tells the AI how Workiva works so you don't have to explain it every time.

---

### Cursor *(available to some)*

**First-time setup (takes ~1 minute):**

1. Open **this repo** in Cursor (clone it if you haven't already).
2. In chat, ask: *"Sync skills to my user profile"* (Cursor runs [.cursor/skills/sync-skills-to-user/SKILL.md](.cursor/skills/sync-skills-to-user/SKILL.md), which clones the repo and runs [`scripts/sync-skills-to-user.sh`](scripts/sync-skills-to-user.sh)).
3. Skills are copied to **`~/.cursor/skills`** and **`~/.claude/skills`** — available in Cursor and Claude Code everywhere on this machine.

**That's it.** After syncing, you do not need this repo open for the skills to be available.

**Updating skills:**

When new skills ship or existing ones change, ask again from any Cursor project:

> *"Sync skills to my user profile"*

Cursor pulls the latest from GitHub and refreshes both user skill directories.

**Using skills day-to-day:**

Ask your question as usual — the agent can use the synced skills when relevant — or `@` reference a skill file explicitly, e.g. `@skills/product-brief/SKILL.md`.

---

### Claude Code *(available to a few)*

**First-time setup (takes ~1 minute):**

1. Open **this repo** in Claude Code.
2. Ask: *"Sync skills to my user profile"* (or invoke **`/sync-skills-to-user`**). Claude Code uses [.claude/skills/sync-skills-to-user/SKILL.md](.claude/skills/sync-skills-to-user/SKILL.md), which runs the same [`scripts/sync-skills-to-user.sh`](scripts/sync-skills-to-user.sh) as Cursor.
3. Skills are copied to **`~/.cursor/skills`** and **`~/.claude/skills`**.

**That's it.** Skills are available in **every project** after sync.

**Updating skills:**

Run the same request again from any project (`*"Sync skills to my user profile"`* or `/sync-skills-to-user`).

**Using skills day-to-day:**

Skills load when relevant based on each skill’s description, or you can reference explicitly, e.g. *"Using the product-brief skill, help me draft the Measuring Success section."*

---

## Skill format

Each skill file includes:
- **When This Skill Activates** — the situations where this skill applies
- **Core Frameworks** — the frameworks, formats, and standards Workiva uses
- **Decision Trees** — logic for navigating common PM decisions
- **Action Templates** — copy-ready templates for real deliverables
- **Quick Reference** — checklists and quality checks
- **Common Pitfalls** — what to avoid and why
- **Related Skills** — how skills connect to each other

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose, draft, and get a new skill reviewed.

This is a shared asset. The goal is a library that reflects how Workiva's best product leaders think and work — not generic PM advice.

## Releasing

This follows the same two-step path as `Workiva/agent-skills` and `Workiva/tpm-skills`. The source of truth for that path is the [AI Marketplace](https://wiki.atl.workiva.net/spaces/PTAI/pages/518535816/AI+Marketplace) wiki and [Agent Skills Promotion & Distribution](https://wiki.atl.workiva.net/spaces/PTAI/pages/518535925/Agent+Skills+Promotion+Distribution).

1. This repo publishes a versioned npm package to Artifactory.
2. `Workiva/ai-marketplace` adopts that package and regenerates the Cursor and Claude plugins.

Merging to `master` only runs CI and stores a build artifact in Workiva Build. It does not publish the npm package, and it does not update Cursor or Claude.

`marketplace.yaml` decides what is inside the package. An active plugin and its uncommented skill paths are published. A commented plugin, or a skill path that is still commented, stays out. Leave a category commented until it has at least one skill to publish. An active plugin with an empty `skills` list shows up in the marketplace with nothing in it.

### Pick a version

The `version` field in `package.json` is the version `pnpm pack` writes. The git tag must be that exact number, with no `v` prefix. Tagging `0.1.0` while `package.json` still says `0.0.1` publishes `0.0.1`.

Check the registry before choosing a number. On November 9, 2026, `@workiva/wk-product-skills` was not in Artifactory, so the first release is the `0.0.1` already in `package.json`. No version-bump pull request is required for that first tag.

For a later release, bump `version` to a number that is not already in Artifactory, merge that change to `master`, and tag the merge commit. npm will not replace a version that was already published.

```sh
npm view @workiva/wk-product-skills versions --json --registry https://workivaeast.jfrog.io/workivaeast/api/npm/npm-prod/
```

A 404 means the package has never been published.

Before tagging, run the same local checks CI runs:

```sh
pnpm install --frozen-lockfile
pnpm validate:skills
pnpm pack
```

### Tag `master`

Check out the `master` commit you intend to publish. For the first release, that is the current tip of `master`.

```sh
git checkout master
git pull origin master
git tag 0.0.1
git push origin 0.0.1
```

Use the version from `package.json` in place of `0.0.1` on later releases. Tag `master` only. A tag on a feature branch publishes that branch.

### Confirm the release

The tag push runs the `CI` workflow. `Validate Product Skills` checks every skill. `Package Product Skills` runs `pnpm pack`, which writes `workiva-wk-product-skills-<version>.tgz`, and uploads that tarball.

When the tag workflow is green, confirm the version is in Artifactory:

```sh
npm view @workiva/wk-product-skills@0.0.1 version --registry https://workivaeast.jfrog.io/workivaeast/api/npm/npm-prod/
```

`wk login` first if the registry asks for credentials. The query above should print `0.0.1`. That confirms the package publish. It does not mean the skills are in Cursor or Claude yet.

### Marketplace sync

`ai-marketplace` is what Cursor and Claude install. It lists feeder packages in `scripts/skill-sources.ts` (`SKILL_SOURCES`). Today those feeders are `@workiva/agent-skills` and `@workiva/tpm-skills`. A nightly sync, `.github/workflows/sync-skill-sources.yml`, opens a pull request that bumps the pin and regenerates plugins. Renovate is the intended replacement for that manual bump ([PTAI-831](https://jira.atl.workiva.net/browse/PTAI-831)). Those pull requests are reviewed and merged. They do not automerge.

`@workiva/wk-product-skills` is not in `SKILL_SOURCES` ([PTAI-828](https://jira.atl.workiva.net/browse/PTAI-828), [PTAI-831](https://jira.atl.workiva.net/browse/PTAI-831)). The `0.0.1` tag publishes the package and stops there. Wiring this package as a skill source is a change in `ai-marketplace`. After that, the next sync pull request is what puts these plugins in Cursor and Claude.
