---
name: wk-prototype-usability-evaluation
description: >-
  Evaluates prototypes and product UI against Nielsen usability heuristics, NN/g
  complex-app guidelines, Dieter Rams principles, Workiva GRC UX principles, and
  WCAG-oriented accessibility at the design-decision layer. Use when reviewing
  designs or implementations (especially prototypes), when the user asks for
  usability or accessibility feedback, in plan mode to compare design options, or
  when improving flows for clarity, efficiency, and inclusivity. For
  criterion-by-criterion WCAG audits, use wcag-accessibility-review-workiva.
  Produces stakeholder-ready findings with tradeoffs (user behavior, business
  value, engineering complexity, deviation from Unify / GRC Shared Library).
---

# Prototype usability evaluation

## When This Skill Activates

An AI agent uses this skill when:

- The user is doing a **design or implementation review** (mockups, stories, PRs, product specs).
- The user asks for **heuristic, accessibility, or “does this UX make sense?”** feedback.
- The user is in **plan mode** and wants alternatives iterated until options better satisfy the frameworks below; presenting **mutually exclusive** directions with tradeoffs is acceptable.
- The skill is **on-demand** (invoke when relevant; it is not assumed loaded every prompt).

## Core Frameworks

### 1. Scope — UI and design decisions, not code quality

This evaluation operates at the **UI and design-decision layer**. Focus on what the user sees, experiences, and decides—not on implementation details that are invisible to the end user.

- **In scope:** interaction flows, information architecture, visual hierarchy, affordances, feedback, error handling UX, mental model alignment, and design-level accessibility decisions (e.g. “there is no keyboard alternative to a drag interaction”).
- **Out of scope for main findings:** code-level quality issues such as missing `aria-label` props, hardcoded color values instead of design tokens, or ephemeral React state that should be persisted. These belong in the **Code quality notes** section of the output (see Action Templates) with a suggestion that an AI agent could fix them in a follow-up pass.
- **WCAG in this skill** applies at the **design-decision level**—e.g. “no keyboard equivalent for drag-and-drop” (2.5.7), “no visible focus indicator on this custom control” (2.4.7), or “color is the only differentiator” (1.4.1). Implementation-level WCAG items (missing ARIA attributes, incorrect roles, contrast measurements) are better handled by **`wcag-accessibility-review-workiva`** on draft PRs or real features.

### 2. Prototype tolerance

When reviewing branches or features that are **explicitly prototypes** (e.g. branch names containing `prototype/`, PR titles labeled “prototype,” or user-stated prototype intent):

- **Do not flag** hardcoded example data, placeholder copy, or fallback fixtures that exist to demonstrate a flow. These are expected in prototypes.
- **Do flag** design decisions that would be wrong regardless of data source (e.g. a destructive action with no confirmation, or a flow that traps the user).
- **Do flag** anything that could mislead stakeholders during a demo if it looks like real product behavior but silently doesn’t work—frame it as **“demo risk”** rather than a production defect.

### 3. Nielsen: 10 usability heuristics

**Hub (definitions, history, poster):** [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) (Jakob Nielsen; updated 2024).

| # | Heuristic | One-line test |
|---|-----------|---------------|
| 1 | Visibility of system status | Is the user informed promptly about what the system is doing? |
| 2 | Match between system and real world | User language, familiar concepts, natural order—not internal jargon. |
| 3 | User control and freedom | Clear undo, cancel, escape hatches for mistakes. |
| 4 | Consistency and standards | Internal + platform/industry conventions (Jakob’s Law). |
| 5 | Error prevention | Prefer preventing errors; confirm high-impact actions. |
| 6 | Recognition rather than recall | Options visible; minimize memory load across screens. |
| 7 | Flexibility and efficiency | Shortcuts, accelerators, personalization for experts. |
| 8 | Aesthetic and minimalist design | Every extra unit competes with what matters—focus essentials. |
| 9 | Recognize, diagnose, recover from errors | Plain language, precise problem, constructive fix (not codes alone). |
| 10 | Help and documentation | Task-focused, searchable, concise steps when needed. |

**Deep dive (definitions, NN/g tips, examples, per-heuristic article links):** [reference.md](reference.md#nielsen-10-usability-heuristics-expanded).

### 4. NN/g: 8 design guidelines for complex applications

**Source:** [8 Design Guidelines for Complex Applications](https://www.nngroup.com/articles/complex-application-design/) (Kate Kaplan, 2020).

1. Promote learning by doing (avoid irreversible damage from exploration).
2. Help users adopt more efficient methods (in-context cues, not only manuals).
3. Provide flexible, fluid pathways (nonlinear workflows, skip/loop/back without losing progress).
4. Help users track actions and thought processes (notes, history, resume after interrupt).
5. Coordinate transitions among tools/workspaces (export, deep links, handoff).
6. Reduce clutter without reducing capability (staged disclosure, progressive complexity).
7. Ease transition between primary and secondary information (tooltips, panels, in-place detail).
8. Make important information visually salient (emphasis or removal of noise).

**Expanded:** [reference.md](reference.md#nng-8-complex-application-guidelines-expanded).

### 5. Dieter Rams: ten principles of good design

**Source:** [What is "Good" Design? — Dieter Rams' Ten Principles](https://designmuseum.org/discover-design/all-stories/what-is-good-design-a-quick-look-at-dieter-rams-ten-principles) (Design Museum).

1. Innovative. 2. Useful. 3. Aesthetic. 4. Understandable. 5. Unobtrusive. 6. Honest. 7. Long-lasting. 8. Thorough to the last detail. 9. Environmentally friendly. 10. As little design as possible.

**Expanded:** [reference.md](reference.md#dieter-rams-ten-principles-expanded).

### 6. GRC UX principles (Workiva)

**Purpose:** Accountability for experience quality; justify UX decisions to product/design/engineering.

**Related value:** *Amaze our customers*—simplify the complex; delight beyond expectation.

**Big picture:** Make it work first, then make it pretty; match mental models; trim unnecessary pieces; align with brand and product vision; new users walk / power users run; learn by doing; features and information in reach (**avoid side quests**); biased toward positive action; performant.

**Details:** Peak efficiency; users see when work is off track; minimize memorization; prevent errors and explain what can’t be prevented; self-service configuration (within reason); auditable; accessible; support **0, 1, and many** items; align with vision at detail level; DIY where reasonable.

### 7. Accessibility (WCAG-oriented, design-decision level)

- **Normative WCAG 2.2:** [WCAG 2.2 TR](https://www.w3.org/TR/WCAG22/)—authoritative success criteria and conformance; WAI quick ref and Understanding links are in [reference.md](reference.md#wcag-22-normative-spec-and-wai-companions).
- **Plain-language companion:** [WCAG, but in language I can understand](https://www.tempertemper.net/blog/wcag-but-in-language-i-can-understand) (cross-check against 2.2 TR when in doubt).
- **WAI hub:** [Accessibility standards overview](https://www.w3.org/WAI/standards-guidelines/).

**Scope in this skill:** Design-level decisions—interactions that lack keyboard or pointer alternative (2.5.7, 2.1.1), information conveyed by color alone (1.4.1), missing visible focus as a design choice (2.4.7), flows that trap users (2.1.2).

**Defer:** Implementation-level items belong in **Code quality notes** or a **`wcag-accessibility-review-workiva`** pass. For **criterion-by-criterion** audits (pass/fail per SC), use **`wcag-accessibility-review-workiva`** (AI-limitation disclosure and tooling follow-ups required).

In reviews here: pair findings with SC **numbers and names** where possible; never imply legal compliance without human/tool verification.

### 8. Context gathering and verification

- **Real user input:** Request personas, research, goals, and metrics when available so findings map to **who** is harmed and **why** the org should care. When missing, ask for design system context (e.g. Unify, internal component libraries, team design tokens).
- **End-user walkthrough:** When a heuristic cannot be verified from code or static UI alone, use a subagent (or stepped role-play) to complete the **target task**, narrating friction, dead ends, jargon, inconsistency, and **side quests**. Fold results into the report and list **residual** validation (human test, analytics, etc.).

## Decision Trees

**Check order (always)**

Run frameworks in this order unless the user narrows scope: **Nielsen 10 → NN/g complex apps (8) → Rams 10 → GRC UX principles → WCAG-oriented (design layer).**

**After identifying a violation**

1. State the **rule broken**, **rationale** for the current choice, **options** that better satisfy the principle, and **tradeoffs**: user behavior, business value, engineering complexity (brief), deviation from established components (Unify / GRC library).
2. **Triage:** prioritize the **most egregious** violations; note **which personas** suffer most; tie recommendations to **business value** (assume a skeptical stakeholder—brief justification, offer to expand).
3. **Route by solution clarity:**
   - **Human-decision** (ambiguous solution, multiple valid directions, strategy/research-dependent): elevate in the report; present design options with tradeoffs; recommend human designer review or more explorations.
   - **Agent-fixable** (single obvious fix): note for AI follow-up (e.g. confirmation dialog, Escape handler, label, design token); offer to fix after the report if the user wants.

**When to use subagent / role-play walkthrough**

Use when checks are **non-deterministic** (e.g. side quests, mental-model fit) and static inspection is insufficient.

**When to hand off to `wcag-accessibility-review-workiva`**

Use when the user needs **SC-by-SC** pass/fail, conformance claims, VPAT-style structure, or implementation-level WCAG evidence—not design-layer commentary alone.

## Action Templates

**Evaluation sequence (copy-ready steps)**

1. **Clarify context**—personas, research, goals, metrics, constraints, design system when missing.
2. **Run checks** in priority order (Core Frameworks §3–7).
3. **For each violation**—follow Decision Trees (rule, rationale, options, tradeoffs, triage, human vs agent-fixable).
4. **Output**—structured report below; optional multiple design directions with tradeoffs.

**Structured report (.md)**

```markdown
## Summary
- Context / assumed persona

## Usability Findings (by severity)
For each:
- **Heuristic / principle:** ...
- **Violation:** ...
- **Why it matters:** ...
- **Resolution:** human decision needed | agent-fixable
If agent-fixable: Briefly describe fix
If human decision is needed:
- **Design options:** A / B / ...
- **Tradeoffs:** users | business | engineering | design-system fit
- Recommend more explorations or research


## Accessibility (WCAG-oriented, design-decision level)
- ...

## Code quality notes
Items that are invisible to end users or low-impact in a prototype but should
be addressed before production. These are typically fixable by an AI agent in a
follow-up pass:
- Missing ARIA attributes (aria-label, aria-expanded, etc.)
- Hardcoded colors / failure to use design tokens
- Ephemeral React state that should be persisted
- Semantic HTML issues (wrong role, double numbering, etc.)
- ...

## What the agent could not verify
- ... (subagent walkthrough, usability test, analytics, etc.)

## Recommended next steps
```

## Quick Reference

- [ ] Context: personas, goals, metrics, design system (or gaps noted).
- [ ] Ran Nielsen → NN/g → Rams → GRC UX → WCAG (design layer) in order.
- [ ] Each violation: rule, rationale, options, tradeoffs, severity/personas, business tie-in.
- [ ] Each finding classified: human decision vs agent-fixable.
- [ ] Prototype tolerance applied when scope is explicitly prototype.
- [ ] No legal/compliance claims without human/tool verification.
- [ ] Report uses Action Templates structure; “could not verify” filled honestly.

## Common Pitfalls

- **Treating implementation bugs as primary UX findings**—park in Code quality notes or route to **`wcag-accessibility-review-workiva`**.
- **Flagging expected prototype placeholders** (demo data, copy) as production defects when prototype intent is clear.
- **Skipping triage**—every violation should map to persona impact and business value at a headline level.
- **Using this skill for SC-by-SC conformance output**—wrong tool; use **`wcag-accessibility-review-workiva`**.
- **Implying legal accessibility compliance** from heuristic review alone.

## Related Skills

- **wcag-accessibility-review-workiva** — Point-by-point WCAG reviews, pass/fail per success criterion, mandatory limitations section; use when conformance-style output is required.
