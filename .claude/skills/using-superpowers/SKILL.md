---
name: using-superpowers
description: Reference for how to find and invoke skills in this library. Use when a task may benefit from a skill (e.g., drafting an OP, designing a feature, auditing a loading state) or when choosing between several skills that could apply.
---

# Using Skills

A short guide for finding and applying skills in this library.

<SUBAGENT-STOP>
If you were dispatched as a subagent to execute a specific task, skip this skill.
</SUBAGENT-STOP>

## Core idea

Skills are reusable references for common Workiva PM, UX, and adjacent work — drafting a Product Brief, auditing a loading interaction, brainstorming a design, running discovery. When a task matches a skill's description, use the skill rather than starting from scratch: it gives you the structure, format, and judgment calls so you don't have to reinvent them.

Apply skills where they fit. Don't force a skill onto every interaction — quick clarifications, lookups, and small edits often don't need one. The point of skills is to help with work that benefits from structure.

## Instruction priority

User instructions always win:

1. **User's explicit instructions** (CLAUDE.md, AGENTS.md, direct requests) — highest priority
2. **Skills in this library** — guide structure and approach when relevant
3. **Default model behavior** — lowest priority

If a user says "skip the JTBD section" and a skill says to include it, follow the user.

## How to access skills

**In Claude Code:** Use the `Skill` tool. Invoking a skill loads its content for you to follow. Don't use the Read tool on skill files when the `Skill` tool is available.

**In Cursor:** Skills installed via the [sync-skills-to-user](../sync-skills-to-user/SKILL.md) flow live at `~/.cursor/skills/<skill-name>/SKILL.md` and Cursor surfaces them as available context in any project. There is no `Skill` tool to invoke — when a skill applies, announce which one you're using ("I'll use the product-brief-workiva skill to draft this section") and either follow the guidance already surfaced in your context, or use the Read tool on the SKILL.md path when you need the full content. Users can also `@` reference a skill file explicitly (e.g. `@product-brief-workiva/SKILL.md`). If the expected skill isn't visible, the user can run `/sync-skills-to-user` (or ask "sync skills to my user profile") to refresh `~/.cursor/skills/` from the latest GitHub copy.

**In Copilot CLI:** Use the `skill` tool. Skills are auto-discovered from installed plugins.

**In Gemini CLI:** Skills activate via `activate_skill`. Gemini loads skill metadata at session start and activates the full content on demand.

**In other environments:** Check your platform's documentation for how skills are surfaced. If unsure, read the SKILL.md file directly.

## Choosing between skills

When more than one skill could apply, use this order:

1. **Process skills first** — brainstorming, grill-me, product-discovery-workiva. These shape *how* you approach the task.
2. **Substantive skills second** — product-brief-workiva, opportunity-proposal-workiva, loading-interaction-auditor, etc. These shape the deliverable.

Examples:

- "Help me draft an OP for X" → if X isn't yet well-defined, start with product-discovery-workiva or brainstorming to scope it; then move into opportunity-proposal-workiva for the document itself.
- "Review this prototype's loading states" → loading-interaction-auditor directly.
- "Stress-test this design plan" → grill-me directly.

## When a skill applies but you're unsure

A short check: read the skill's description in the available-skills list. If it matches the user's task, invoke (or reference) the skill. If it doesn't, proceed without it. If a skill turns out to be wrong for the situation after you start, switch — there's no commitment cost.

## When skills don't apply

A lot of conversation doesn't need a skill — clarifying questions, quick lookups, simple file edits, status updates. Skip the skill check for those. The goal is to help with the work that benefits from structure, not to gate every response with ceremony.
