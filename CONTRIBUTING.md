# Contributing to Workiva Product Skills

This library grows through the people who use it. If you've developed a framework, template, or mental model that makes your product work sharper — it probably belongs here.

---

## Who can contribute

Anyone contributing to how Workiva builds product. Current contributors include PMs, UX, ENG, PMO and leadership. The bar isn't seniority — it's whether the skill reflects how Workiva's best teams actually work.

---

## What makes a good skill

A skill should:
- Reflect a real Workiva process, standard, or framework (not generic advice)
- Be specific enough to be actionable (An AI agent should be able to produce a real artifact from it)
- Be stable enough to be reusable (not a one-time template)
- Connect to adjacent skills in the library

A skill should not:
- Duplicate content that belongs in another skill — extend or reference instead
- Document aspirational processes that aren't yet practiced
- Be so narrow it only applies to one team or one product area

---

## How to propose a new skill

1. **Open a discussion first.** Before drafting, share the idea with the repo owner. A short description of the skill, what it would help teams do, and why it doesn't fit in an existing skill is enough.

2. **Draft the skill.** Use the [skill template](#skill-template) below. Keep it grounded in how work actually happens at Workiva.

3. **Submit for review.** Share the draft with at least one other contributor for a sanity check before it's added to the index.

4. **Add to SKILLS-INDEX.md.** New skills get a `W#` number (next in sequence) and a row in the index table.

---

## How to update an existing skill

- **Small updates** (fixing a template field, adding a pitfall, clarifying language): make the change directly.
- **Structural changes** (adding a new framework section, changing decision tree logic, removing a template): flag it to the repo owner first. These changes affect anyone using the skill.

---

## Skill template

Each skill lives in its own folder: `skill-name/SKILL.md`

```markdown
---
name: skill-name
description: One or two sentence description. This is what the AI agent reads to decide whether to activate this skill. Be specific about the triggers.
---

# Skill Title

## When This Skill Activates

An AI agent uses this skill when:
- [Trigger 1]
- [Trigger 2]

## Core Frameworks

### 1. [Framework Name]
[Description, format, examples]

### 2. [Framework Name]
[Description, format, examples]

## Decision Trees

[Logic for navigating common decisions this skill covers]

## Action Templates

[Copy-ready templates for the real deliverables this skill produces]

## Quick Reference

[Checklists and quality checks]

## Common Pitfalls

[What to avoid and why]

## Related Skills

[How this skill connects to others in the library]
```

---

## A note on the YAML front matter

The `description` field in the front matter is what the agent reads to decide whether to activate the skill. Write it to match the specific situations where someone would need this skill — not a summary of what the skill contains.

Good: `"Use when writing or reviewing a Workiva Opportunity Proposal, evaluating OP quality, or coaching someone on the OP process."`

Too generic: `"Covers product discovery and opportunity proposals."`

---

## Questions

Reach out to the repo owner with questions about fit, scope, or whether a skill idea is worth developing.

---

## Published packages vs. local development

Release artifacts (Workiva Build / Artifactory packages consumed by the AI Marketplace) exclude development-only paths defined in [`.artifactignore`](.artifactignore). The same patterns are mirrored in [`.npmignore`](.npmignore) for npm packaging (PTAI-106 `pnpm pack`).

**Excluded from published packages:**

- `evals/` directories and their contents (evaluation scenarios, fixtures, axis config)
- `EVAL.md` files (evaluation harness documentation)
- CI-only skill scanner tooling under `.github/scripts/skill-scanner/`
- Local scan output such as `skill-scan-report.md`

**Included in local development:** these paths remain in the repository and in synced user skill directories (`~/.cursor/skills`, `~/.claude/skills`). Only release packaging strips them.

CI materializes the release payload with [`scripts/materialize-release-payload.sh`](scripts/materialize-release-payload.sh) (applying `.artifactignore`), then runs [`scripts/verify-release-artifacts.sh`](scripts/verify-release-artifacts.sh) to confirm eval assets are absent and distributable skill content still ships. The tarball is uploaded via `gha-store-artifacts` `NON_DEPLOYABLE` input; when PTAI-106 lands, `pnpm pack` + `.npmignore` becomes the primary packaging path.

When adding skill evaluation assets, place them under `<skill>/evals/` rather than mixing fixtures into distributable skill content.

