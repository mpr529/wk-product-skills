---
name: usability-evaluation
description: >-
  Evaluates product UI against Nielsen usability heuristics, NN/g complex-app
  guidelines, Dieter Rams principles, and Workiva GRC UX principles at the
  design-decision layer. Works on a prototype (HTML, Claude Design, Figma Make,
  a running app), a PR number or URL, a local file or directory, the current
  branch's diff, or a design (screenshot, Figma, spec). Use when the user asks
  for usability or "does this UX make sense?" feedback, in plan mode to compare
  design options, or when improving flows for clarity and efficiency. Reports
  ranked findings in chat with tradeoffs (user behavior, business value,
  engineering complexity, design-system fit), then offers a next step: walk
  through decisions, apply the fixes to your own code, or post a review on
  someone else's PR. For accessibility, use wcag-accessibility-review; for
  design-system compliance, use the design-system skill.
---

# Usability evaluation

## When this skill activates

An AI agent uses this skill when:

- The user is doing a **design or implementation review**: a prototype, a PR, code on a branch, mockups, stories, or product specs.
- The user asks for **heuristic or "does this UX make sense?"** feedback.
- The user is in **plan mode** and wants alternatives iterated until options better satisfy the frameworks below; presenting **mutually exclusive** directions with tradeoffs is acceptable.
- The skill is **on-demand** (invoke when relevant; it is not assumed loaded every prompt).

## Step 0: Identify the input

Look at what the user gave you:

| Input | Mode | What's under review | Then read |
|---|---|---|---|
| An HTML file, Claude Design or Figma Make export, a running app URL, or a branch or PR labeled "prototype" | **Prototype** | The whole flow the prototype demonstrates | [Prototype instructions](#prototype-instructions) |
| A PR number, `#123`, or a GitHub PR URL | **PR** | The UI the PR adds or changes | [Code and PR instructions](#code-and-pr-instructions) |
| A path to a file or directory | **Code** | The UI in those files | [Code and PR instructions](#code-and-pr-instructions) |
| Nothing, in a git checkout with changes | **Branch** | The current branch's UI changes vs the default branch | [Code and PR instructions](#code-and-pr-instructions) |
| A screenshot, Figma link, wireframe, or written spec | **Design** | The screens and flow shown | Nothing extra; review what's shown and list what it can't show under ℹ️ |

If nothing was given and the cwd isn't a git checkout with changes, ask what to review and stop.

A PR can be a prototype too (branch name contains `prototype/`, or the title says "prototype"). Then apply both sections.

**Whose code is it?** This decides the next step offered (see [Next step](#next-step)).
- **PR mode:** compare the PR author (`gh pr view <PR> --json author -q .author.login`) with the user (`gh api user -q .login`). Same login means **own PR**; different means **someone else's PR**.
- **Branch mode** and **Prototype mode** on local files: **own work**.
- **Code mode:** own work, unless the user says otherwise.
- **Design mode:** no code to change.

## Scope

This review covers the **experience**: what the user sees, does, and decides.

- **In scope:** interaction flows, information architecture, visual hierarchy, affordances, feedback and system status, error handling, mental-model fit, efficiency, and whether the UI supports 0, 1, and many items.
- **Out of scope**, because another skill owns it. Don't report these; mention the skill under ℹ️ if it looks relevant:
  - Accessibility of any kind → **`wcag-accessibility-review`**.
  - Design-system compliance: tokens, custom styling, hand-built components, component props → the **design-system skill** (for example `unify-component-checker` or `grc-design-review`).
  - UI copy wording and style-guide rules → **`reviewing-pr-content`**.
  - Code quality: bugs, state handling, performance, tests → a code review.

Design-system fit still appears as a **tradeoff** when weighing design options; it's never a finding on its own.

**No change, no finding (PR and Branch mode).** Report only problems the change introduces or touches. A problem in a flow the change didn't touch stays out of the report. At most, ℹ️ carries one count line: "N usability issues in unchanged flows not reported."

## Frameworks

### Nielsen: 10 usability heuristics

**Hub (definitions, history, poster):** [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) (Jakob Nielsen; updated 2024).

| # | Heuristic | One-line test |
|---|-----------|---------------|
| 1 | Visibility of system status | Is the user informed promptly about what the system is doing? |
| 2 | Match between system and real world | User language, familiar concepts, natural order—not internal jargon. |
| 3 | User control and freedom | Clear undo, cancel, escape hatches for mistakes. |
| 4 | Consistency and standards | Internal + platform/industry conventions (Jakob's Law). |
| 5 | Error prevention | Prefer preventing errors; confirm high-impact actions. |
| 6 | Recognition rather than recall | Options visible; minimize memory load across screens. |
| 7 | Flexibility and efficiency | Shortcuts, accelerators, personalization for experts. |
| 8 | Aesthetic and minimalist design | Every extra unit competes with what matters—focus essentials. |
| 9 | Recognize, diagnose, recover from errors | Plain language, precise problem, constructive fix (not codes alone). |
| 10 | Help and documentation | Task-focused, searchable, concise steps when needed. |

**Deep dive (definitions, NN/g tips, examples, per-heuristic article links):** [reference.md](reference.md#nielsen-10-usability-heuristics-expanded).

### NN/g: 8 design guidelines for complex applications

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

### Dieter Rams: ten principles of good design

**Source:** [What is "Good" Design? — Dieter Rams' Ten Principles](https://designmuseum.org/discover-design/all-stories/what-is-good-design-a-quick-look-at-dieter-rams-ten-principles) (Design Museum).

1. Innovative. 2. Useful. 3. Aesthetic. 4. Understandable. 5. Unobtrusive. 6. Honest. 7. Long-lasting. 8. Thorough to the last detail. 9. Environmentally friendly. 10. As little design as possible.

**Expanded:** [reference.md](reference.md#dieter-rams-ten-principles-expanded).

### GRC UX principles (Workiva)

**Purpose:** Accountability for experience quality; justify UX decisions to product/design/engineering.

**Related value:** *Amaze our customers*—simplify the complex; delight beyond expectation.

**Big picture:** Make it work first, then make it pretty; match mental models; trim unnecessary pieces; align with brand and product vision; new users walk / power users run; learn by doing; features and information in reach (**avoid side quests**); biased toward positive action; performant.

**Details:** Peak efficiency; users see when work is off track; minimize memorization; prevent errors and explain what can't be prevented; self-service configuration (within reason); auditable; accessible (reviewed by `wcag-accessibility-review`, not here); support **0, 1, and many** items; align with vision at detail level; DIY where reasonable.

### Layout shift and Core Web Vitals

**Source:** [Web Vitals](https://web.dev/articles/vitals) (Google). Good thresholds, at the 75th percentile of page loads:

| Metric | Measures | Good |
|---|---|---|
| **LCP** Largest Contentful Paint | How fast the main content appears | ≤ 2.5 s |
| **INP** Interaction to Next Paint | How fast the page responds to clicks, taps, and keys | ≤ 200 ms |
| **CLS** Cumulative Layout Shift | How much visible content moves unexpectedly | ≤ 0.1 |

**Check for layout shift.** Go through every state the change adds: loading, empty, partial success, errors, banners, toasts, and lists that grow. For each, ask whether it pushes the main content down or moves it while the user is reading or about to click. Content that appears after a user action counts as shift only when it lands far from where they acted.

**Measure when the UI runs.** Record a performance trace or run Lighthouse (for example with the `chrome-devtools` MCP server) on the changed screens, and report LCP, INP, and CLS against the thresholds above. When nothing runs, judge layout shift from the code and say under ℹ️ that the metrics weren't measured.

Report a metric only when it misses its threshold or when the change clearly puts it at risk. Cite the principle as **Core Web Vitals (CLS / LCP / INP)**.

## Running the review

1. **Gather context.** Ask for personas, research, goals, and metrics when they aren't available, so findings map to **who** is harmed and **why** the org should care. Say under ℹ️ what you assumed.
2. **See the UI.** Use the mode's instructions below to get the flow in front of you: run it, read it, or view it.
3. **Check in order:** Nielsen 10 → NN/g complex apps (8) → Rams 10 → GRC UX principles → layout shift and Core Web Vitals, unless the user narrows scope.
4. **Walk the target task** when a heuristic can't be judged from static inspection (side quests, mental-model fit). Use a subagent or stepped role-play that completes the task and narrates friction, dead ends, jargon, and inconsistency.
5. **For each violation**, record:
   - the **principle** broken and where (`file:line` for code; screen and control for prototypes and designs)
   - what goes wrong and **which persona** it hurts
   - a **recommendation** that solves the underlying problem, not its symptom:
     - **One obvious fix:** state it plainly. Example: *Add the same "Move to sample" menu to files in rows.*
     - **No single obvious fix:** name the problem to solve as a short imperative (*Handle unmatched files*), then give 2–3 **options** with a one-line **tradeoff** each (users, business, engineering, design-system fit).
   - Don't recommend a warning, confirmation, or explanatory message when the design could prevent the problem instead. A warning is an option only next to options that remove the cause.
6. **Verify and rank.** Re-open the UI or code for every finding before reporting it. If a closer look shows the design follows the principle, drop the finding; don't downgrade it to a note. In PR and Branch mode, drop findings the change didn't introduce or touch. Merge duplicates. Then set severity (see [Report](#report)) and order most severe first.

## Prototype instructions

Use these in **Prototype** mode, and for a PR or branch that is explicitly a prototype.

**See the flow.** Open the prototype and use it: in a browser preview for HTML or a running app, in Figma for a Make file. Exercise every state the prototype exposes, including any "prototype controls" (toggles for AI on/off, modes, reset). Those controls are for the demo; don't review them as product UI.

**Prototype tolerance:**
- **Do not flag** hardcoded example data, placeholder copy, or fallback fixtures that exist to demonstrate a flow. These are expected.
- **Do flag** design decisions that would be wrong regardless of data source (a destructive action with no confirmation, a flow that traps the user).
- **Do flag** anything that could mislead stakeholders during a demo because it looks like real product behavior but silently doesn't work. Label it **demo risk**.

**Location:** cite the screen or state and the control ("after matching, footer button"). Add `file:line` too when you have the source.

**Applying fixes** to a prototype: edit the source, then re-run the flow and confirm each fix in the browser before reporting it done.

## Code and PR instructions

Use these in **PR**, **Code**, and **Branch** mode.

**Get the code.**
- **PR:** `gh pr view <PR> --json number,title,author,baseRefName,headRefOid,url,files` and `gh pr diff <PR>`. Skip tests, stories, generated files, and non-UI files.
- **Branch:** `git fetch origin --quiet`, then diff against the default branch (`origin/main` or `origin/master`), plus uncommitted changes from `git status --porcelain`. If there are no UI changes, say so and stop.
- **Code:** read the files at the path.

**See the UI.** Running it beats reading it. Try, in this order:
1. A preview deploy linked on the PR, or a dev server or Storybook you can start locally. Open the changed screens and use them.
2. If neither works, **ask the user for a deploy link or screenshots** of the changed screens, including error and partial states, before going further.
3. Only if they have neither, reconstruct the flow from the components, routes, and state, and say under ℹ️ that the review is from code only and which findings need checking in the running app.

**Big changes.** Read up to about 30 UI files closely, starting with pages, dialogs, drawers, panels, and forms, then the largest remaining components. List the rest under ℹ️.

**Location:** cite `file:line` in the head or local file, not the diff hunk. In PR and Branch mode, anchor each finding on a line the change adds or modifies. A changed line that *causes* a problem elsewhere counts; anchor it there.

## Report

Show the report **in chat**. Don't write it to a file unless the user asks.

```
**<prototype name | PR #N — title | path | branch name>**
*Mode: <Prototype | PR | Code | Branch | Design> · Persona: <who> · Author: <login> (PR mode only)*

### 🔴 High impact
Blocks or derails the target task, risks data loss or wrong submissions, or (prototypes) is a demo risk.

### 🟡 Worth discussing
Friction, inconsistency, or clutter; anything that needs product or design context to judge.

### ℹ️ Not checked / notes
Assumptions, what couldn't be verified (and how to verify it), skipped files, dropped findings, issues in unchanged flows, and other skills worth running.
```

**Always print all three headings, in this order.** If a section has nothing, write `None.` If there are no 🔴 or 🟡 findings, add `✅ No usability issues found.` under the header line. Don't add a section listing what works.

**Each finding** is one bullet, with the location last:

**<principle>:** what goes wrong and who it hurts. **<Recommendation>.** For one obvious fix, the fix itself. Otherwise the problem to solve, followed by options A / B / C with a short tradeoff each. `<location>`

**Group by theme** when a section has more than 5 findings, using `####` subheadings named for the pattern (for example `#### System status`, `#### Undo and recovery`). When one fix applies to many places, write one bullet and list the locations under it.

**Writing rules**
- Write tersely and neutrally, as a design reviewer would. No hedging ("I think", "probably") and no filler.
- One or two sentences per finding. Say the principle once.
- Prefer statements to questions. Ask only when the intent is unclear.
- Say "should", not "must".
- Number findings across both sections (1, 2, 3…) so the person can refer to them.
- Don't label findings with how they were verified, such as "confirmed in the recording" or "from code only." State the finding and its evidence plainly; verification gaps go only under ℹ️.
- Don't praise or congratulate the author, in a report or a PR review.
- Avoid stock phrases that read as AI-written, such as "worth addressing," "nothing shows when," "nothing flags," and "nobody." Say what happens and to whom instead.

**Humanify before showing.** Run the **`humanify`** skill on the finished report, and on a PR review draft before showing it, so it reads like plain human writing. Keep the headings, emoji, numbering, and locations exactly as they are; humanify only rewrites the sentences. If `humanify` isn't installed, skip this step.

## Next step

After the report, add one line, `**Next step:** …`, offering what fits the mode and whose work it is. It's an offer: don't edit, post, or comment until the user says yes. Ask with the interface's question tool when there is one (AskUserQuestion in Claude Code); in Cursor or plain chat, list numbered options.

| Mode and owner | Offer |
|---|---|
| Prototype, own PR, own Branch, own Code | **Apply the fixes**, or **walk through** the findings first |
| Someone else's PR | **Post the findings as a review** on the PR |
| Design | **Walk through** the findings, or **mock up** the options for findings that have them |

If there are no findings, skip the line, except on someone else's PR, where you may offer a short "no usability issues" comment.

### Walk through (guided triage)

Use when the person wants to decide finding by finding, and always before applying fixes when any finding has options.

1. **Restate the finding in full** so the person never has to scroll back: the principle, what goes wrong, why it matters, and the recommendation.
2. **Ask for one decision.** One obvious fix: Fix, Defer, or Won't fix. Options: each option as a choice, plus Explore further and Defer.
3. **Don't change anything during triage.** Queue each decision. If the person says "stop", go straight to step 4 with the decisions so far.
4. **Summarize the decisions** in one table (finding, decision, note), then offer to apply the queued fixes in one pass.

### Apply the fixes

After the user says yes:
- Apply every 🔴 finding that has one obvious fix. For 🟡 findings and for findings with options, apply only what the person chose; don't guess intent.
- In PR and Branch mode, touch only lines in scope. **Never edit someone else's PR branch.**
- Code: run the package's lint, typecheck, and tests on what you changed and report the results. Prototype: re-run the flow and confirm each fix.
- Don't commit or push unless asked.

### Post a review (someone else's PR)

This is outward-facing, so draft it first.
1. Draft **one** review, not separate comments:
   - **Inline comments** on the exact `path` and `line` (RIGHT side of the diff) for each finding. Lead with the severity in bold (**High impact** / **Worth discussing**), then the principle, what goes wrong, and the fix or the options.
   - **Body:** a one-line summary, then any finding that can't anchor on a diff line. Leave out ℹ️.
   - Collegial and specific. No review-tool or agent jargon.
2. Show the user the full draft (body plus every inline comment with its `file:line`) and ask whether to post it. Default event is `COMMENT`; use `REQUEST_CHANGES` or `APPROVE` only if the user says so.
3. Post it as one review: `gh api repos/<owner>/<repo>/pulls/<PR>/reviews --input review.json`, where `review.json` is `{ "commit_id": "<headRefOid>", "event": "COMMENT", "body": "...", "comments": [{ "path": "...", "line": N, "side": "RIGHT", "body": "..." }] }`. A comment on a line outside the diff fails the whole request; move it into the body instead.
4. Report the review's URL.

## Quick reference

- [ ] Mode identified; whose work it is known.
- [ ] Context: personas, goals, metrics (or assumptions noted under ℹ️).
- [ ] Saw the UI: ran it, or asked for a deploy link or screenshots, and only then said under ℹ️ that the review is from code or static design only.
- [ ] Ran Nielsen → NN/g → Rams → GRC UX → layout shift and Core Web Vitals in order.
- [ ] Each finding: principle, persona, a recommendation that removes the cause (one fix, or the problem to solve plus options and tradeoffs), location last.
- [ ] Verified every finding; dropped ones that pass; PR and Branch mode limited to what the change touched.
- [ ] Nothing reported that another skill owns (accessibility, design system, copy, code quality).
- [ ] Prototype tolerance applied in Prototype mode; demo risks labeled.
- [ ] Report in chat: header, 🔴, 🟡, ℹ️, always all three; location last in each finding.
- [ ] Ran `humanify` on the report (and on any review draft) before showing it.
- [ ] Next step offered to fit the mode and owner; nothing edited or posted without a yes.

## Common pitfalls

- **Reporting what another skill owns**: accessibility, tokens and components, copy wording, code bugs. Point to the skill under ℹ️ instead.
- **Reviewing unchanged flows in a PR**: the author doesn't own them. One count line under ℹ️ at most.
- **Flagging expected prototype placeholders** (demo data, copy) as defects when prototype intent is clear.
- **Reviewing the prototype controls** as if they were product UI.
- **Skipping verification**: findings that don't survive a second look erode trust in the whole report.
- **Fixing mid-triage**: queue decisions and apply them after the person has decided on every finding.
- **Posting before showing the draft**, or editing someone else's PR branch.

## Related skills

- **wcag-accessibility-review**: owns all accessibility review. Recommend it under ℹ️ for any UI with interactive elements.
- **Design-system skill** (`unify-component-checker`, `grc-design-review`): tokens, custom styling, hand-built components, component props.
- **reviewing-pr-content**: UI copy against the Content Strategy style guide.
- **reviewing-pr-ux-patterns**: which interaction pattern to use (modal vs panel, toasts, empty states).
