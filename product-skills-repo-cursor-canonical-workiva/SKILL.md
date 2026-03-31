---
name: wk-product-skills-cursor-canonical
description: >-
  Configures Cursor so the Workiva wk-product-skills GitHub repo stays a single
  canonical clone for reference from any other project—skills are read by path,
  not copied into app repositories. Use when the user wants agents in other
  workspaces (application repos, prototypes) to use this library while still
  using git pull, branches, and PRs only in the skills repo; when setting up
  ~/.cursor/rules or a multi-root workspace; or when avoiding duplicate SKILL.md
  copies that go stale.
---

# Workiva product skills repo — canonical Cursor reference

## When This Skill Activates

An AI agent uses this skill when:

- The user wants **`wk-product-skills`** (GitHub: `Workiva/wk-product-skills`) **visible to Cursor and agents** while working in **other** repositories (e.g. application monorepos, prototypes).
- The user wants **one git working tree** for contributions—**pull, branch, commit, push, PR**—and **does not** want skills **copied** into other repos as a second source of truth.
- The user is **setting up or adjusting** global Cursor rules, a **multi-root workspace**, or asking how agents should **reference** skill files without duplicating them.
- The user asks how to avoid **stale forks** of `SKILL.md` inside product repos or how to **@** skills from outside the current project folder.

## Core Frameworks

### 1. Single canonical clone (source of truth)

- Keep **exactly one** local clone of `https://github.com/Workiva/wk-product-skills` (or your fork) at a **stable path** the user chooses—for example `~/wk-product-skills` or `~/Developer/wk-product-skills`.
- **All** updates from teammates arrive through **`git pull`** (or `fetch` + merge/rebase) in **that directory only**.
- **All** contributions (new skills, edits, index updates) happen in that clone: branch, commit, push, open PRs on GitHub—**not** by editing a copied `SKILL.md` inside an unrelated app repo.

### 2. Why not copy skills into other repos

- **Duplication drifts:** Copied `SKILL.md` files do not auto-update when the library changes; teams silently use **outdated** guidance.
- **Review and ownership:** Changes belong in **`wk-product-skills`** with normal code review—not buried in another product’s history.
- **Agent confusion:** Two copies of the “same” skill encourage the model to edit the wrong tree or merge conflicting versions.

**Allowed:** Short **quotes**, **links**, or **@** references to paths in the canonical clone. **Avoid:** Committing full skill trees or long pasted copies into app repositories as a substitute for the library.

### 3. Global Cursor rule (agents in every project)

Create a **User Rule** or a file under **`~/.cursor/rules/`** (same `.mdc` format as project rules) with **`alwaysApply: true`** so **every** Cursor workspace inherits the instruction.

The rule should state:

- The **absolute path** to the canonical clone (user must substitute their real path).
- **Read** skills from that path via the **Read** tool / file reads; **reference** in chat with **`@`** when the UI allows paths outside the workspace.
- **Do not** duplicate skill bodies into other repos; **do** send contributors to the skills repo for changes.
- **Git operations** for the library happen **only** in the canonical clone.

See **Action Templates** for example frontmatter and body text.

### 4. Multi-root workspace (optional, for indexing and @-mentions)

If the user wants **search, indexing, and context** to include both an app repo and the skills repo **without** nesting one inside the other:

- Add a **`.code-workspace`** file (JSON) with **two `folders`**: one `path` to the application, one `path` to the canonical `wk-product-skills` clone.
- Open Cursor via **File → Open Workspace from File…** and select that workspace when doing work that should see both trees.

This does **not** copy files; it **mounts** two roots. Git remains **separate** per folder (two `.git` directories).

### 5. What the agent does in day-to-day chats

- When a skill is needed, **open** `…/wk-product-skills/<skill-folder>/SKILL.md` (and `reference.md` if present) using the **canonical path**.
- Prefer **pointing** the user to the library path or pasting **small excerpts** over **recommitting** entire skills elsewhere.
- When the user asks for the **latest** wording, suggest **`git pull`** in the canonical clone first if they may be behind `origin`.

## Decision Trees

**Does the user only need occasional skill access from another repo?**

- **Yes** → **§3 Global rule** with absolute paths is often enough; agent reads files by path when permitted.
- **No** → They need **search across both** or constant **@** context → add **§4 multi-root workspace**.

**Should skills live inside the app repo for “convenience”?**

- **No** (user goal: single source of truth) → Keep **one clone**; use rule + workspace; do not vendor `*-workiva/SKILL.md` trees into the app repo.
- **Exception** — Org explicitly requires a **submodule** or **subtree** with automation to sync from upstream: out of scope for this skill unless the user asks; default is **separate clone + reference**.

**Which path should the rule use?**

- Use the path **the user confirms** (ask if unknown). Never invent another user’s home directory layout.

## Action Templates

**Example `~/.cursor/rules/wk-product-skills-canonical.mdc`**

Replace `ABSOLUTE_PATH_TO_CLONE` with the real path (e.g. `/Users/you/wk-product-skills`).

```markdown
---
description: Canonical Workiva wk-product-skills clone — read by path; do not copy into other repos
alwaysApply: true
---

# wk-product-skills (canonical)

**Clone:** ABSOLUTE_PATH_TO_CLONE  
**Remote:** https://github.com/Workiva/wk-product-skills

- Read skills from this path only; do not duplicate `SKILL.md` trees into other repositories.
- Git pull / branch / PR for the library happens in this clone, not inside app repos.
```

**Example `my-workspace.code-workspace`**

Replace paths with the user’s directories.

```json
{
  "folders": [
    { "name": "application", "path": "/absolute/path/to/your-app" },
    { "name": "wk-product-skills (canonical)", "path": "/absolute/path/to/wk-product-skills" }
  ],
  "settings": {}
}
```

**One-time clone (terminal)**

```bash
git clone https://github.com/Workiva/wk-product-skills.git ~/wk-product-skills
```

## Quick Reference

- [ ] One canonical clone path chosen and documented in the global rule.
- [ ] `~/.cursor/rules/…mdc` created with `alwaysApply: true` and correct absolute path.
- [ ] User knows to **`git pull`** in the skills repo for upstream updates.
- [ ] Optional: multi-root `.code-workspace` opened when both trees need indexing.
- [ ] No full skill trees committed into app repos as copies.
- [ ] Contributions: branch → commit → push → PR on **`Workiva/wk-product-skills`**.

## Common Pitfalls

- **Vendoring skills** into an application repo “so the agent sees them”—creates drift; use **rule + path** or **multi-root** instead.
- **Wrong path in the rule** after moving the clone—update the `.mdc` when the folder moves.
- **Editing skills only locally** in the app repo copy—changes never reach the shared library.
- **Assuming `git pull` in the app repo** updates skills—it does not; **pull in the skills clone**.

## Related Skills

- **create-rule** (Cursor) — For authoring or adjusting `~/.cursor/rules` and rule frontmatter; use when the user wants help editing global rules beyond this pattern.
- Other skills in **`wk-product-skills`** — Once this setup exists, agents should load them from the canonical path (e.g. **product-brief-workiva**, **product-discovery-workiva**).
