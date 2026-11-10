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

A skill reaches Cursor and Claude in two steps, the same as `Workiva/agent-skills` and `Workiva/tpm-skills`. Neither of those repos is tagged by hand. See [Agent Skills Promotion & Distribution](https://wiki.atl.workiva.net/spaces/PTAI/pages/518535925/Agent+Skills+Promotion+Distribution) and [AI Marketplace](https://wiki.atl.workiva.net/spaces/PTAI/pages/518535816/AI+Marketplace) for the policy, and `Workiva/ai-marketplace` [CONTRIBUTING.md](https://github.com/Workiva/ai-marketplace/blob/master/CONTRIBUTING.md#generated-plugins-nightly-skill-source-sync) for the mechanics.

1. **This repo publishes a versioned package.** `@workiva/wk-product-skills` goes to Artifactory.
2. **`Workiva/ai-marketplace` adopts it.** A reviewed pull request there bumps the pin and regenerates the Cursor and Claude plugins.

### How `agent-skills` and `tpm-skills` do it

Every merged pull request is a release. Rosie, the release bot in RMConsole, does the work after the merge:

1. CI runs on `master`. It validates the skills, runs `pnpm pack`, and stores the tarball.
2. Rosie commits `Bump version to X` straight to `master`. That commit changes only `version` in `package.json`.
3. Rosie tags that commit `X` and creates a GitHub Release with notes built from the merged pull request. The release body links the RMConsole pipeline.
4. The tag runs CI again. `Workiva/gha-store-artifacts` publishes `workiva-<package>-X.tgz` to Artifactory.
5. `ai-marketplace` finds the new GitHub Release, bumps its pin, regenerates plugins, and opens a pull request. A person reviews and merges it. It never automerges.

`tpm-skills` was at `0.2.104` on November 9, 2026 and `agent-skills` at `0.0.57` on November 4, 2026. Both versions came from that loop. Nobody chose them.

### What this repo has today

CI here already matches those repos. It validates and packs on every merge to `master`, and `.github/workflows/package.yaml` publishes on a tag push.

As of November 10, 2026 this repo has no tags, no GitHub Releases, and no `Bump version` commits. `package.json` still says `0.0.1`, and `@workiva/wk-product-skills` is not in Artifactory. So nothing ever triggers the publish step. The missing piece is Rosie's release setting for this repo in RMConsole. It is not a file in this repo.

`ai-marketplace` does not list this package yet either. Its `SKILL_SOURCES` has only `agent-skills` (alias `eng`) and `tpm-skills` (alias `tpm`).

### One-time setup for the first release

1. **Turn on releases for this repo in RMConsole.** Open the Rosie Control Panel for `Workiva/wk-product-skills` and use **Direct Commit Setup**. It sets Rosie to release after every merged pull request and commit the version bump directly. Some settings are admin-only. Ask in `#support-ci-cd` if Direct Commit Setup is not available to you, and ask them to match the settings on `Workiva/tpm-skills`. See the [Rosie](https://wiki.atl.workiva.net/spaces/RM/pages/118852201/Rosie) page.
2. **Let Rosie cut a release.** The next merged pull request does it. Check that the `Bump version` commit, the tag, and the GitHub Release all appear, and that the tag run of `CI` is green.
3. **Confirm the package is in Artifactory.**

   ```sh
   npm view @workiva/wk-product-skills versions --json --registry https://workivaeast.jfrog.io/workivaeast/api/npm/npm-prod/
   ```

   `wk login` first if the registry asks for credentials. A 404 means nothing has been published yet.
4. **Add this package to `ai-marketplace`.** That is a pull request in `Workiva/ai-marketplace`, not here:
   - Add `@workiva/wk-product-skills` to `dependencies` in `package.json` with a `~0.0.x` range. A caret on `0.0.x` pins the patch and never picks up a release.
   - Add one entry to `SKILL_SOURCES` in `scripts/skill-sources.ts` with an unused alias, `cooldownDays: 0`, and `skillsRoot: "."` because the paths in `marketplace.yaml` start with `skills/`.
   - Run `pnpm run sync:skills` and `pnpm run validate:marketplace`.
   - [PR #51](https://github.com/Workiva/ai-marketplace/pull/51) did this once and was closed without merging. Reuse it if it helps.
5. **Review and merge the `ai-marketplace` pull request.** After it merges, plugins named `<alias>-<plugin key>` appear in the marketplace. Cursor can take about ten minutes to reindex. Cursor users may need Settings, Plugins, the plugin, Clear Cache, Reinstall to see an update.

Steps 1 to 3 are in this repo's control. Steps 4 and 5 need a pull request and review in `Workiva/ai-marketplace`.

### Every release after that

Merge a pull request. That is the whole release for this repo. Rosie bumps the patch version and the new package version reaches `ai-marketplace` through its sync. A skill only ships when it is listed under an active plugin in `marketplace.yaml`.

`marketplace.yaml` decides what is inside the package. An active plugin and its uncommented skill paths are published. A commented plugin, or a skill path that is still commented, stays out. Leave a category commented until it has at least one skill to publish. An active plugin with an empty `skills` list shows up in the marketplace with nothing in it. Do not put the marketplace alias in a plugin key. `ai-marketplace` adds it.

### Manual tag (fallback only)

If Rosie releases are not available, a semver tag on `master` runs the same publish workflow.

```sh
git checkout master && git pull origin master
git tag 0.0.1 && git push origin 0.0.1
```

The tag must equal `version` in `package.json`, with no `v` prefix. Tagging `0.1.0` while `package.json` says `0.0.1` publishes `0.0.1`. npm will not replace a published version.

A manual tag only publishes the package. It does not create a GitHub Release, and the `ai-marketplace` sync waits for a published GitHub Release for each tag. Create one for the tag, or step 4 above will not pick it up.
