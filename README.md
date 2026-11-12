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

Merging a pull request to `master` releases this repo. Rosie, the release bot in RMConsole, does the rest, the same way it does for `Workiva/agent-skills` and `Workiva/tpm-skills`. The first release, [`0.2.0`](https://github.com/Workiva/wk-product-skills/releases/tag/0.2.0), went out on November 10, 2026.

1. CI validates the skills and packs the tarball.
2. Rosie commits `Bump version to X` on `master`. That commit changes only `version` in `package.json`.
3. Rosie tags that commit and creates a GitHub Release.
4. The tag runs CI again, and `Workiva/gha-store-artifacts` publishes `@workiva/wk-product-skills` to Artifactory.

Do not tag by hand, and do not bump `version` in a pull request. Rosie owns both.

`marketplace.yaml` decides what is in the package. An active plugin and its uncommented skill paths are published. A commented plugin, or a skill path that is still commented, stays out. Leave a category commented until it has at least one skill to publish. An active plugin with an empty `skills` list shows up in the marketplace with nothing in it.

### Cursor and Claude

Publishing the package does not update Cursor or Claude. `Workiva/ai-marketplace` does that. [PR #116](https://github.com/Workiva/ai-marketplace/pull/116) added this package on November 11, 2026. It is pinned at `~0.2.0` under the alias `product`, and release `0.2.0` is published as `product-planning`, `product-research`, `product-measurement`, `product-ai-quality`, and `product-product-operations`. Those plugins start off.

After that, each new `0.2.x` GitHub Release is picked up by `.github/workflows/sync-skill-sources.yml`. It runs every night at 1:00 AM CT, regenerates the plugins, and opens or updates one pull request. Someone reviews and merges that pull request. It does not automerge. Cursor can take about ten minutes to reindex after the merge, and an already-installed plugin may need Clear Cache and Reinstall.

`~0.2.0` accepts `0.2.x` only. A `0.3.0` release stays out until that pin is widened in `ai-marketplace`.

Plugin names there are `product-<plugin key>`. Do not put `product` in a plugin key in this repo.
