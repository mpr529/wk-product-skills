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

---

## How to use

The core idea is the same regardless of which AI tool you use: **paste the skill content into the conversation or set it up as a persistent instruction.** The skill tells the AI how Workiva works so you don't have to explain it every time.

---

### Cursor *(available to some)*

1. Open your working document or notes folder in Cursor
2. In the chat, use `@` to reference the skill file directly: `@product-brief-workiva/SKILL.md`
3. Ask your question — Cursor will use the skill as context

Or add the skill folder to your project context so it's always available.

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
