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
| [usability-evaluation](https://github.com/Workiva/ux-skills/tree/master/ux-design/claude/usability-evaluation) | Moved to `Workiva/ux-skills`. Usability review of prototypes, PRs, code, and designs |
| [wcag-accessibility-review](https://github.com/Workiva/ux-skills/tree/master/ux-design/claude/wcag-accessibility-review) | Moved to `Workiva/ux-skills`. Point-by-point WCAG 2.2 review |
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

## Marketplace plugin names

`marketplace.yaml` maps each plugin key to a plugin. The Marketplace plugin id is `<alias>-<key>`, so the `product` alias plus the key `planning` gives `product-planning`.

- The `name` value is the Cursor label. Cursor shows it as `displayName`.
- Claude Code titles the plugin from its id, so it does not read `name`.
- Do not start a key with `product-`. The alias already adds that prefix, so `product-operations` would become `product-product-operations`.

**Renamed in this change:** the `product-operations` key is now `operations`. The plugin id changes from `product-product-operations` to `product-operations`, so Claude shows "Product operations" instead of "Product product operations". Cursor still shows "Product Operations".

Migration for the change:

- `product-product-operations` was only published in `0.2.0`. The next sync removes it and adds `product-operations`.
- Anyone who installed `product-product-operations` must install `product-operations` and remove the old plugin. Skill references that include the plugin name change with it.

## Releasing

Releases use semantic version tags and publish the `@workiva/wk-product-skills` package to Workiva Artifactory for the Workiva AI Marketplace.

1. Update `version` in `package.json`, run `pnpm install --lockfile-only`, and merge any resulting lockfile change to `master`.
2. From the merged commit on `master`, create and push the matching tag:

   ```sh
   git tag 0.0.1
   git push origin 0.0.1
   ```

3. The `CI` workflow validates every skill, creates `workiva-wk-product-skills-<version>.tgz` with `pnpm pack`, and uploads the tarball to Workiva Build / Artifactory.
4. Confirm the tag workflow succeeds and the package version is available in Artifactory before announcing the Marketplace release.

Before tagging, run the same local checks used by CI:

```sh
pnpm install --frozen-lockfile
pnpm validate:skills
pnpm pack
```
