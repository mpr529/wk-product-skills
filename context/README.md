# Context Files

This folder contains shared business context that multiple skills in this repo depend on. Where skills define **how to do the work**, context files provide **the current state of the business** — OKRs, solution definitions, and other reference material that agents need to produce accurate, grounded output.

---

## Why context lives here

Skills in this repo already reference company OKRs, solution areas, and personas — but until now, the actual content lived outside the repo (in Confluence, slide decks, or individual PMs' heads). That means agents either get no context or get whatever the PM remembers to paste in.

Centralizing context here means every agent using these skills works from the same, current source of truth. One sync pulls both the skills and the context they depend on.

---

## What qualifies as a context file

Not everything belongs here. Context files must pass all four criteria:

| Criterion | Why it matters |
|-----------|---------------|
| **Stable** — changes ≤ 2× per year | Frequent changes create a maintenance burden that will cause the file to go stale. Living artifacts belong in Confluence or Figma, not in a git repo. |
| **Shared** — referenced by 2+ skills | If only one skill needs it, embed it in that skill. Context files exist to prevent duplication and inconsistency across skills. |
| **Owned** — has a named maintainer | Every context file has an owner in its frontmatter. That person is responsible for updating the file when the content changes. |
| **Detectable staleness** — someone will notice when it's wrong | OKRs go stale at planning cycles. Solution names change in product reviews. If no one would notice the file is outdated, it shouldn't be here. |

If a candidate fails any criterion, it's not ready. It may become ready later — that's fine. The bar exists to keep the folder trustworthy.

---

## File format

Every context file uses YAML frontmatter with three required fields:

```yaml
---
owner: [Name or role responsible for keeping this current]
effective: [Date or period this content applies to, e.g., "FY2026"]
next_review: [When this file should be checked for accuracy, e.g., "Q1 2027 planning cycle"]
---
```

The `next_review` field is what makes staleness detectable. When that date passes, the file is presumed stale until the owner confirms or updates it.

---

## How skills reference context files

Skills reference context files using relative paths:

```markdown
For the current company OKRs, see [context/company-okrs.md](../context/company-okrs.md).
```

When an agent loads a skill that references a context file, it should read that file to ground its output in current business reality. Skills should not duplicate context file content — they should reference it.

---

## How to update a context file

- **Content updates** (new OKR cycle, revised solution descriptions): the file owner submits a PR. No discussion required — the content is authoritative and the owner is accountable.
- **New context files**: follow the same process as proposing a new skill — open a discussion with the repo owner first. Describe what the file would contain, which skills would reference it, and who would own it. Apply the four criteria above.
- **Removing a context file**: if a file no longer meets the criteria (no longer stable, no longer referenced, no owner), remove it via PR and update any skills that referenced it.

---

## Current context files

| File | What it contains | Owner | Effective | Next review |
|------|-----------------|-------|-----------|-------------|
| [company-okrs.md](company-okrs.md) | Workiva company-level OKRs | Product CoE | FY2026 | Q1 2027 planning cycle |
| [platform-overview.md](platform-overview.md) | What Workiva is, who it serves, platform positioning, solution domains, AI philosophy | Product CoE | FY2026 | Q1 2027 planning cycle |
| [product-taxonomy.md](product-taxonomy.md) | Product & engineering org structure by capability area — layers, solution domains, workflows | Product CoE | FY2026 | Q1 2027 planning cycle |

---

## What's not here yet (and why)

| Candidate | Status | What's blocking |
|-----------|--------|-----------------|
| **Solution area descriptions** | Ready to draft | Needs an owner to write the initial taxonomy and commit to maintaining it |
| **Personas** | Not ready | Persona definitions are at different altitudes across solutions. Needs standardization before centralization — putting inconsistent personas in a shared repo makes the inconsistency authoritative. |
| **Customer journey (FR)** | Not ready | Currently a living artifact under active development. Fails the stability criterion. Revisit once it stabilizes into a reference architecture. |
