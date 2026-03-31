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

## When to apply

- Design or implementation review (mockups, stories, PRs, product specs).
- User asks for heuristic, accessibility, or "does this UX make sense?" feedback.
- **Plan mode:** iterate on alternatives until options better satisfy the frameworks below; it is acceptable to present **mutually exclusive** directions with tradeoffs.
- This skill is **on-demand** (not loaded every prompt unless relevant).

## Scope: UI and design decisions, not code quality

This evaluation operates at the **UI and design-decision layer**. Focus on what
the user sees, experiences, and decides -- not on implementation details that are
invisible to the end user.

- **In scope:** interaction flows, information architecture, visual hierarchy,
  affordances, feedback, error handling UX, mental model alignment, and
  design-level accessibility decisions (e.g. "there is no keyboard alternative
  to a drag interaction").
- **Out of scope for main findings:** code-level quality issues such as missing
  `aria-label` props, hardcoded color values instead of design tokens, or
  ephemeral React state that should be persisted. These belong in the separate
  **Code quality notes** section (see report template below) with a suggestion
  that an AI agent could fix them in a follow-up pass.
- **WCAG in this skill** applies at the **design-decision level** -- e.g.
  "no keyboard equivalent for drag-and-drop" (2.5.7), "no visible focus
  indicator on this custom control" (2.4.7), or "color is the only
  differentiator" (1.4.1). Implementation-level WCAG items (missing ARIA
  attributes, incorrect roles, contrast measurements) are better handled by
  the **`wcag-accessibility-review-workiva`** skill on draft PRs or real features.

### Prototype tolerance

When reviewing branches or features that are **explicitly prototypes**
(e.g. branch names containing `prototype/`, PR titles labeled "prototype",
or user-stated prototype intent):

- **Do not flag** hardcoded example data, placeholder copy, or fallback
  fixtures that exist to demonstrate a flow. These are expected in prototypes.
- **Do flag** design decisions that would be wrong regardless of data source
  (e.g. a destructive action with no confirmation, or a flow that traps the
  user).
- **Do flag** anything that could mislead stakeholders during a demo if it
  looks like real product behavior but silently doesn't work -- frame it as
  "demo risk" rather than a production defect.

## Evaluation workflow

1. **Clarify context** -- Ask for personas, research, goals, metrics, constraints, and which design system applies (e.g. Unify, internal component libraries, team design tokens) when missing.
2. **Run checks in priority order** (see below): Nielsen 10 -> NN/g complex apps (8) -> Rams 10 -> **GRC UX Principles** -> WCAG-oriented accessibility.
3. **For each violation:** state the **rule broken**, **rationale** for the current choice, **options** that better satisfy the principle, and **tradeoffs**: user behavior, business value, engineering complexity (brief), deviation from established components (Unify / GRC library).
4. **Triage:** prioritize **most egregious** violations; note **which personas** suffer most; tie recommendations to **business value** (assume a skeptical stakeholder -- brief justification, offer to expand).
5. **Route by solution clarity:** For each finding, assess whether the fix is **obvious and mechanical** or **ambiguous and design-dependent**:
   - **Human-decision findings** (ambiguous solution, multiple valid directions, tradeoffs that depend on product strategy or user research): elevate these in the report. Present design options with tradeoffs and recommend that a human designer review and decide -- or produce more design explorations. These are where the report adds the most value.
   - **Agent-fixable findings** (single obvious solution, straightforward to execute): note them with a recommendation that an AI agent can auto-fix them. These play to AI strengths -- deterministic code changes like adding a confirmation dialog, wiring an Escape key handler, adding a missing label, or replacing a hardcoded value with a token. Offer to fix them immediately after the report if the user wants.
6. **Non-deterministic checks** (e.g. "side quests," mental-model fit): plan or run a **subagent as an end user** walking the task; record dead ends, confusion, inconsistency, mismatched mental models; merge into the report. Recommend **human review** or research when the agent cannot verify.
7. **Output:** structured report in .md format (see template); optional multiple design directions with tradeoffs.

### Report template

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

## Priority 1 -- Nielsen: 10 usability heuristics

**Hub (definitions, history, poster):** [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) (Jakob Nielsen; updated 2024).

| # | Heuristic | One-line test |
|---|-----------|---------------|
| 1 | Visibility of system status | Is the user informed promptly about what the system is doing? |
| 2 | Match between system and real world | User language, familiar concepts, natural order -- not internal jargon. |
| 3 | User control and freedom | Clear undo, cancel, escape hatches for mistakes. |
| 4 | Consistency and standards | Internal + platform/industry conventions (Jakob's Law). |
| 5 | Error prevention | Prefer preventing errors; confirm high-impact actions. |
| 6 | Recognition rather than recall | Options visible; minimize memory load across screens. |
| 7 | Flexibility and efficiency | Shortcuts, accelerators, personalization for experts. |
| 8 | Aesthetic and minimalist design | Every extra unit competes with what matters -- focus essentials. |
| 9 | Recognize, diagnose, recover from errors | Plain language, precise problem, constructive fix (not codes alone). |
| 10 | Help and documentation | Task-focused, searchable, concise steps when needed. |

**Deep dive (definitions, NN/g tips, examples, per-heuristic article links):** [reference.md](reference.md#nielsen-10-usability-heuristics-expanded).

## Priority 2 -- NN/g: 8 design guidelines for complex applications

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

## Priority 3 -- Dieter Rams: ten principles of good design

**Source:** [What is "Good" Design? -- Dieter Rams' Ten Principles](https://designmuseum.org/discover-design/all-stories/what-is-good-design-a-quick-look-at-dieter-rams-ten-principles) (Design Museum).

1. Innovative. 2. Useful. 3. Aesthetic. 4. Understandable. 5. Unobtrusive. 6. Honest. 7. Long-lasting. 8. Thorough to the last detail. 9. Environmentally friendly. 10. As little design as possible.

**Expanded:** [reference.md](reference.md#dieter-rams-ten-principles-expanded).

## Priority 4 -- GRC UX principles (Workiva)

**Purpose:** Accountability for experience quality; justify UX decisions to product/design/engineering.

**Related value:** *Amaze our customers* -- simplify the complex; delight beyond expectation.

### Big picture

- Make it work first, then make it pretty.
- Match users' mental models?
- Are all pieces truly necessary?
- Align with brand and product vision?
- Can new users walk and power users run?
- Can users learn by doing?
- Are needed features and information in reach -- **avoid side quests**?
- Biased toward positive action?
- Performant?

### Details

- Help users reach peak efficiency?
- Can users tell if work is off track?
- Must users memorize anything?
- Prevent errors where possible; explain what cannot be prevented?
- Self-service configuration (within reason)?
- Auditable?
- Accessible?
- Support **0, 1, and many** items?
- Align with brand/product vision (again at detail level)?
- DIY changes (within reason)?

## Priority 5 -- Accessibility (WCAG-oriented, design-decision level)

- **Normative WCAG 2.2:** [WCAG 2.2 TR](https://www.w3.org/TR/WCAG22/) -- authoritative success criteria and conformance; WAI quick ref and Understanding links are in [reference.md](reference.md#wcag-22-normative-spec-and-wai-companions).
- **Plain-language companion:** [WCAG, but in language I can understand](https://www.tempertemper.net/blog/wcag-but-in-language-i-can-understand) (cross-check against 2.2 TR when in doubt).
- **WAI hub:** [Accessibility standards overview](https://www.w3.org/WAI/standards-guidelines/).

**Scope in this skill:** Focus on **design-level** accessibility decisions --
interactions that lack a keyboard or pointer alternative (2.5.7, 2.1.1),
information conveyed by color alone (1.4.1), missing visible focus indicators
as a design choice (2.4.7), or flows that trap users without escape (2.1.2).

**Defer to other reviews:** Implementation-level items -- missing `aria-label`
attributes, incorrect ARIA roles, `aria-expanded` omissions, semantic HTML
mistakes, contrast ratio measurements -- belong in the **Code quality notes**
section of the report (fixable by an AI agent) or in a dedicated
**`wcag-accessibility-review-workiva`** pass on draft PRs or real features.

For **criterion-by-criterion** audits (pass/fail per SC, conformance-style reports), use the **`wcag-accessibility-review-workiva`** skill; it requires explicit AI-limitation disclosure and tooling follow-ups.

In reviews here: pair findings with SC **numbers and names** where possible; never imply legal compliance without human/tool verification.

## Real user input

Request personas, research, goals, and metrics when available so findings map to **who** is harmed and **why** the org should care.

## Subagent "end user" walkthrough

When a heuristic cannot be verified from code or static UI alone, use a subagent (or stepped role-play) to complete the **target task**, narrating friction, dead ends, jargon, inconsistency, and **side quests**. Fold results into the report and list **residual** validation (human test, analytics, etc.).

## Related Skills

- **wcag-accessibility-review-workiva** — Point-by-point WCAG reviews, pass/fail per success criterion, mandatory limitations section; use when conformance-style output is required.
