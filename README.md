# Workiva Product Skills

 A shared library of AI-ready skill files for Workiva product teams.

Each skill is a structured document that gives an AI the context, frameworks, templates, and decision logic to help you do real PM work — writing Opportunity Proposals, drafting Product Briefs, planning discovery, measuring adoption, and more. The skills work with Google Gemini, ChatGPT, Cursor, and Claude Code.

---

## What's in here

| Skill | What it helps you do |
|-------|----------------------|
| [product-adoption-workiva](product-adoption-workiva/SKILL.md) | Define adoption success criteria, instrument new features, review adoption health with CPX and Sales |
| [product-brief-workiva](product-brief-workiva/SKILL.md) | Write and review any section of a Workiva Product Brief — JTBD framing, GSM metrics, KPRs, Amplitude tracking plan, launch milestones |
| [opportunity-proposal-workiva](opportunity-proposal-workiva/SKILL.md) | Draft, review, or pressure-test an Opportunity Proposal — Executive Summary, Prioritization Context, Product Discovery, Mock Announcement |
| [product-discovery-workiva](product-discovery-workiva/SKILL.md) | Plan and run discovery — customer models, Product Trio, interviewing, problem distillation, solution discovery, brainstorming, cadence |
| [local-prototyping-workspace-workiva](local-prototyping-workspace-workiva/SKILL.md) | *(Draft)* Set up or fix a local prototyping workspace — repo root, environment checks, Cursor/agent constraints, troubleshooting when local runs fail |
| [set-up-dev-server-workiva](set-up-dev-server-workiva/SKILL.md) | Align git, run the dev server (e.g. port 8080), open Simple Browser, troubleshoot Vite — typical ts-grc monorepo flow |
| [jtbd-workiva](jtbd-workiva/SKILL.md) | Apply Strategyn's ODI methodology — market definition, job mapping, desired outcome statements, Opportunity Algorithm, outcome-based segmentation, JTBD Growth Strategy Matrix |
| [prototype-usability-evaluation-workiva](prototype-usability-evaluation-workiva/SKILL.md) | Review prototypes and UI for usability and design-level accessibility — Nielsen, NN/g, Rams, GRC UX principles |
| [wcag-accessibility-review-workiva](wcag-accessibility-review-workiva/SKILL.md) | Point-by-point WCAG 2.2 reviews with pass/fail/cannot determine, evidence, and required limitations |
| [story-crafting-workiva](story-crafting-workiva/SKILL.md) | Turn an architecture + a user into a motivated vision/demo story — a Socratic, three-act story arc (Visionary → Buildable altitudes) that gives a prototype a thread instead of a feature tour |

---

## How to use

The core idea is the same regardless of which AI tool you use: **paste the skill content into the conversation or set it up as a persistent instruction.** The skill tells the AI how Workiva works so you don't have to explain it every time.

---

### Cursor *(available to some)*

**First-time setup (takes ~1 minute):**

1. Open **this repo** in Cursor (clone it if you haven't already).
2. In the chat, type: *"Sync skills to my user profile"*
3. Cursor will copy all the Workiva product skills into your personal Cursor folder.

**That's it.** From now on the skills are available in **every project** you open in Cursor — you don't need this repo open anymore.

**Updating skills:**

When new skills are added or existing ones are updated, just open any project in Cursor and type:

> *"Sync skills to my user profile"*

Cursor will pull the latest from GitHub and update your local copies automatically.

**Using skills day-to-day:**

Once synced, just ask your question — Cursor will pick the right skill automatically. You can also reference one explicitly: `@product-brief-workiva/SKILL.md`

---

### Claude Code *(available to a few)*

1. Open this repo as your project in Claude Code
2. Claude will use the relevant skill automatically based on what you're working on
3. Or reference explicitly: *"Using the product-brief-workiva skill, help me draft the Measuring Success section"*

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
