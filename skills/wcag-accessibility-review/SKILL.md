---
name: wcag-accessibility-review
description: >-
  Conducts Workiva-aligned, point-by-point WCAG reviews (default Level AA per
  Workiva’s accessibility commitment) with Pass / Fail / Cannot determine per SC.
  Works on a prototype, a PR number or URL, a local file or directory, the
  current branch's diff, or a design. Use for SC-by-SC audits, PR review, release
  gates, or VPAT-oriented checklists. Reports in chat, ranked, with a fix or
  options for each failure, then offers to apply fixes to your own work or post
  a review on someone else's PR. Always cites the normative TR, includes
  mandatory AI limitations, and points to verification (Stark, manual test,
  human sign-off), without claiming legal advice.
---

# WCAG point-by-point accessibility review

## When This Skill Activates

An AI agent uses this skill when:

- The user needs a **point-by-point WCAG review** (success criterion by success criterion) with Pass / Fail / Cannot determine.
- The user requests a **PR accessibility review**, **release gate**, or **conformance checklist** against a stated level (A, AA, AAA)—for Workiva product work, **default framing is Level AA** unless the user specifies otherwise.
- The user asks for **WCAG conformance**, **VPAT-style** output, or a **criteria walkthrough** tied to the normative spec.
- The user names an **organizational WCAG version** (2.0, 2.1, or 2.2)—apply that version’s TR while keeping this skill’s default baseline in mind.

## Step 0: Identify the input

| Input | Mode | What's under review |
|---|---|---|
| An HTML file, Claude Design or Figma Make export, a running app URL, or a branch or PR labeled "prototype" | **Prototype** | The whole flow the prototype demonstrates |
| A PR number, `#123`, or a GitHub PR URL | **PR** | The UI the PR adds or changes |
| A path to a file or directory | **Code** | The UI in those files |
| Nothing, in a git checkout with changes | **Branch** | The current branch's UI changes vs the default branch |
| A screenshot, Figma link, wireframe, or written spec | **Design** | What's shown; most SCs are Cannot determine and say so |

If nothing was given and the cwd isn't a git checkout with changes, ask what to review and stop.

**Whose code is it?** In PR mode, compare the PR author (`gh pr view <PR> --json author -q .author.login`) with the user (`gh api user -q .login`). Branch, Code, and local Prototype mode are **own work**. Design mode has no code to change.

**Get the code (PR and Branch).** PR: `gh pr view <PR> --json number,title,author,headRefOid,url,files` and `gh pr diff <PR>`; skip tests, stories, and generated files. Branch: diff against the default branch plus uncommitted changes.

**See the UI.** Running it beats reading it, because many SCs need behavior: focus, announcements, zoom. Try, in order: a preview deploy or local dev server; then **ask the user for a deploy link, screenshots, or a screen recording**; only then review from code and say so under ℹ️.

**No change, no finding (PR and Branch mode).** Report only failures on UI the change adds or touches. At most one count line under ℹ️: "N issues in unchanged UI not reported."

## Core Frameworks

### 1. Normative baseline and WAI companions

**Primary specification (success criteria, definitions, conformance model):**

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) — W3C Recommendation (December 2024 republish with errata). This TR is the **authoritative** source for criterion text and levels.

**WAI supporting documents:**

- [How to Meet WCAG (Quick Reference) — WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) — filter by level (A / AA / AAA) and topic; links through to Understanding and techniques.
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/) — explanations and intent per guideline and SC.
- [Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Techniques/) — sufficient and advisory techniques, common failures.
- [What’s New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — deltas vs 2.1 (e.g. 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8/3.3.9 Accessible Authentication).
- [WCAG overview (WAI)](https://www.w3.org/WAI/standards-guidelines/wcag/) — context, translations, policy notes.

If stakeholders require **WCAG 2.0** or **2.1** explicitly, cite the matching TR from WAI and map findings to that version’s SC lists—2.2 is backward-compatible for content that conforms at 2.2, but **policy language** may still name an older version.

### 2. Inclusive design, Workiva’s accessibility commitment, and why it matters

**Inclusive design — scale of disability**

Roughly **15% of the world’s population** lives with a disability, per [WHO’s World report on disability](https://www.who.int/teams/noncommunicable-diseases/sensory-functions-disability-and-rehabilitation/world-report-on-disability) (WHO/World Bank; prevalence estimates draw on population data such as the ~2010-era analysis summarized in that report). That figure **does not include** people with **temporary** impairments (e.g. broken arm) or **situational** limitations (bright sun, holding a child, low bandwidth)—inclusive patterns still help them.

Every design and development decision can **include or exclude** customers. Building accessibility into the process helps users of **all abilities** accomplish more with the product.

**Workiva Statement of Compliance (paraphrased for agent use)**

- Workiva is committed to a **first-class experience** globally and intends a UI that accommodates a **broad spectrum** of people and experiences.
- Workiva **aims to conform to WCAG Level AA** and expects product code to align with **W3C standards for HTML and CSS** where applicable.
- Workiva maintains a **complete Workiva Platform VPAT** describing accessibility supported by the platform.
- **Third-party tools** (e.g. some **PDF readers**) may be required for certain workflows to meet WCAG expectations—**call out** reliance on third parties when scoping a review.
- Workiva asks customers to **file issues** when they encounter accessibility concerns—when appropriate, mention internal issue / feedback channels the user names.

**Regulatory and customer context (framing only—not legal advice)**

Workiva serves customers in regulated environments and is **sometimes treated as a government contractor or vendor** in procurement. In the United States, **civil rights and procurement rules** often reference accessible ICT; stakeholders may mention the **Americans with Disabilities Act (ADA)** or **federal Section 508** requirements. **Do not** interpret statute or guarantee legal outcomes. **Do** explain, in plain language, that **barriers tied to failed WCAG SCs** can translate into **excluded users**, **procurement risk**, and **alignment pressure** against published standards (WCAG AA) and accessibility templates (VPAT)—so fixes are both **ethical** and **commercially prudent**.

**Reference links for disability data, WCAG in policy, and US accessibility law (for citations in reports)**


| Topic                                               | Resource                                                                                                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global disability prevalence, inclusive development | [WHO — World report on disability](https://www.who.int/teams/noncommunicable-diseases/sensory-functions-disability-and-rehabilitation/world-report-on-disability) |
| How WCAG relates to international policy (overview) | [W3C WAI — Accessibility, laws & policies](https://www.w3.org/WAI/policies/)                                                                                      |
| US ADA — civil rights overview (DOJ)                | [ADA.gov](https://www.ada.gov/)                                                                                                                                   |
| US federal ICT accessibility (Section 508, etc.)    | [Section508.gov — Laws and policies](https://www.section508.gov/manage/laws-and-policies/)                                                                        |
| Normative technical baseline                        | [WCAG 2.2 TR](https://www.w3.org/TR/WCAG22/)                                                                                                                      |


Use these links to **ground** why accessibility matters; always separate **technical WCAG results** from **legal conclusions** (reserved for counsel and formal audits).

### 3. When a newer complete WCAG version appears

When W3C publishes a **new finished Recommendation** that your org or the industry treats as the successor to WCAG 2.2 (for example a future **WCAG 3** once it is a full Recommendation, not a draft):

1. **Update this skill file** (and companion skills such as **usability-evaluation**) so every **URL** points to the new normative spec and the current WAI “How to Meet,” “Understanding,” and “Techniques” bases for that version.
2. **Update SC numbers and names** from the new spec—do not assume 2.x numbering carries forward unchanged.
3. **State the WCAG version** in the header of every report.

While only a **Working Draft** or incomplete successor exists, keep **WCAG 2.2** as the default “latest published” baseline for point-by-point web content review unless the user specifies otherwise.

### 4. Point-by-point review method

1. **Confirm scope:** surface(s) under test (page, route, component, modal flow); **conformance level** (default **AA** for Workiva-aligned reviews unless user sets A or AAA); whether the claim is **full page**, **complete process**, or component-level (note TR conformance requirements for full pages and processes). Note **third-party** or **embedded** content (PDF viewer, widgets) per Workiva’s VPAT reality.
2. **Enumerate applicable SCs** at or below the target level using the [quick reference](https://www.w3.org/WAI/WCAG22/quickref/) (filter to the claimed level).
3. **For each SC:** record **number and short name** from the TR; **result** = Pass | Fail | Cannot determine; **evidence** (DOM, behavior, screenshots described, test steps); **remediation** tied to Understanding / Techniques where helpful.
4. **For each Fail or consequential Cannot determine**, work out the **stakeholder bundle** (see §2 for tone). In the chat report, user impact goes in the finding; business value and compliance framing go once under ℹ️, and in full only when the user asks for a VPAT draft or release-gate record:
  - **User impact** — Which users are blocked or slowed (permanent, temporary, situational)? What task fails?
  - **Business value** — Risk to customer trust, expansion of the issue to similar patterns, efficiency for support/CPX, alignment with Workiva’s stated AA / first-class experience commitment.
  - **Compliance / standards context** — Tie the finding to the **specific SC** and **Level**; note that customers and regulators often expect **WCAG-aligned** ICT and **VPAT** transparency—**without** stating that this finding equals an ADA or 508 **violation** (that requires legal/professional determination).
5. **Organize by the four principles:** Perceivable, Operable, Understandable, Robust (matches WCAG structure).
6. **Call out:** third-party or embedded content, reliance on **accessibility-supported** technologies, and anything needing **instrumentation** (contrast meters, flash analysis, screen reader, keyboard-only).
7. **Always** complete the **AI limitations** section in the report—non-negotiable (see §5 and Action Templates).
8. **Verify and rank.** Re-check every Fail against the code or UI before reporting it; if it passes, record Pass. Then present the results with §7.

### 5. AI limitations — must disclose honestly

Models **cannot** fully certify WCAG conformance or replace legal/regulatory sign-off. **Every** review must include a section that:

1. **Lists what was not or could not be assessed** — e.g. live output in **specific** assistive technology + browser combinations, accurate caption timing, objective flash-frequency measurement, authenticated states not provided, dynamic data not exercised, audio description quality, real user task success.
2. **Separates inference from measurement** — e.g. contrast on gradients, whether focus indicators meet **2.4.13 Focus Appearance** (AAA), whether custom widgets expose correct **name, role, value** in production builds.
3. **Avoids false certainty** — use **Cannot determine** when evidence is incomplete; do not upgrade to Pass without basis.

**Do not** state or imply that chat output alone constitutes a VPAT, legal conformance claim, or substitute for documented human review unless the user explicitly frames it as a draft that will be verified. **Do not** provide legal advice; **do** cite the **resource table in §2** when stakeholders need pointers to ADA/508/WAI policy context.

### 6. Follow-up verification strategies

- **Professional design/eng tooling:** Teams often use paid accessibility integrations such as **[Stark Accessibility](https://www.getstark.co/)** (design-tool workflows, contrast, annotations—follow your org’s licensing and workflow). Mention other approved internal tools if the user names them.
- **Automated testing:** axe, Lighthouse, WAVE, etc.—useful but **insufficient** for many SCs; cite gaps automation misses.
- **Manual:** full keyboard operation, visible focus, reflow/zoom, screen readers (e.g. NVDA, VoiceOver, JAWS as appropriate), reduced motion, high-contrast OS themes.
- **Human expert audit** for release claims, procurement, or regulatory submissions.
- **Customer path:** when findings affect real users, align with Workiva’s practice of **filing issues** through the appropriate support or internal channel.

### 7. Report and next step

Show the report **in chat**. Don't write a file unless the user asks for one, for example a VPAT draft or a release-gate record; then use the full per-SC layout in Action Templates.

**Report format**

```
**<prototype name | PR #N: title | path | branch name>**
*WCAG 2.2 · Level AA · Mode: <Prototype | PR | Code | Branch | Design> · Author: <login> (PR mode only)*

### 🔴 Fails
Level A first, then AA. Most severe first within each level.

### 🟡 Cannot determine
Only the ones that are high risk for users or procurement, each with what would settle it.

### ℹ️ Not checked / notes
- Counts: Pass N (of which N not applicable) · Fail N · Cannot determine N
- Pass: SC numbers on one line. Not applicable: SC numbers on one line. Lower-risk Cannot determine: SC numbers with a few words each.
- Business value and compliance framing, once: Workiva's AA commitment, VPAT exposure, not a legal determination.
- Limitations of this review (required, see §5).
- Other skills worth running, such as `usability-evaluation`.
```

**Always print all three headings, in this order.** If a section has nothing, write `None.`

**Each finding** is one bullet, with the location last:

**<SC number> <SC name> (Level <A|AA>):** what fails and who it blocks. **<Recommendation>.** For one obvious fix, the fix itself. Otherwise the problem to solve, followed by options A / B / C with a short tradeoff each. `<location>`

**Writing rules**
- Write tersely and neutrally, as a code reviewer would. No hedging and no filler.
- One or two sentences per finding. Say the rule once.
- Say "should", not "must."
- Number findings across both sections so the person can refer to them.
- If a check shows a suspected failure passes, record it as Pass. Don't keep it as a softened Fail or a Cannot determine.
- Don't label findings with how they were verified, such as "confirmed in the recording." The limitations section says what was and wasn't tested.
- Don't praise or congratulate the author.
- Avoid stock phrases that read as AI-written, such as "worth addressing," "nothing shows when," "nothing flags," and "nobody." Say what happens and to whom.
- **Humanify before showing.** Run the **`humanify`** skill on the report and on any PR review draft. Keep headings, emoji, numbering, SC numbers, and locations as they are. Skip this if `humanify` isn't installed.

**Next step**

After the report, offer what fits, with the interface's question tool when there is one (AskUserQuestion in Claude Code; numbered options in Cursor or plain chat). Don't edit, post, or comment until the user says yes.

| Mode and owner | Offer |
|---|---|
| Prototype, own PR, own Branch, own Code | **Apply the fixes**, or **walk through** the findings first |
| Someone else's PR | **Post the findings as a review** on the PR |
| Design | **Walk through** the findings |

**Walk through (guided triage)**
1. **Restate the finding in full:** SC and level, what fails and where, who it blocks, and the recommendation.
2. **Ask for one decision:** Fix, Defer, Won't fix (record the reason), or Needs discussion. When there is more than one reasonable fix, offer the fixes as the choices.
3. **Don't change anything during triage.** Queue decisions. If the person says "stop", go to step 4.
4. **Summarize the decisions** in one table (SC, decision, note), then offer the next step for the mode.

**Apply the fixes** (own work, after a yes)
- Apply each Fail with a decided fix. Don't guess intent for the rest.
- In PR and Branch mode, touch only lines in scope. **Never edit someone else's PR branch.**
- Run the package's lint, typecheck, and tests on what you changed and report the results; for a prototype, re-run the flow.
- Don't commit or push unless asked.

**Post a review** (someone else's PR, outward-facing)
1. Draft **one** review: an inline comment on the exact `path` and `line` (RIGHT side) for each finding, leading with the severity in bold (**High impact** for Fails at Level A, otherwise **Worth discussing**), then the SC and level, what fails and who it blocks, and the recommendation. The body is a short summary plus anything that can't anchor on a diff line, and one sentence on what wasn't tested.
2. Show the user the full draft and ask before posting, unless they have already said to post. Default event is `COMMENT`.
3. Post with `gh api repos/<owner>/<repo>/pulls/<PR>/reviews --input review.json`, where `review.json` is `{ "commit_id": "<headRefOid>", "event": "COMMENT", "body": "...", "comments": [{ "path": "...", "line": N, "side": "RIGHT", "body": "..." }] }`. A comment outside the diff fails the whole request; move it into the body.
4. Report the review's URL.

## Decision Trees

**Choosing Pass vs Fail vs Cannot determine**

- **Pass** — Evidence from inspection or described test steps supports meeting the SC; no material gaps.
- **Fail** — Evidence shows the SC is not met (document the failure mode) **and** add the **stakeholder bundle** (user impact, business value, compliance framing) per §4.
- **Cannot determine** — Insufficient evidence, needs measurement (contrast, timing, AT), or dynamic states not exercised—do **not** default to Pass. If the gap is **high risk** for users or procurement, still provide **user impact / business / standards** context.

**Scope: full page / complete process vs component**

If the user claims **full site or process** conformance, remind them of TR requirements for **full pages** and **complete processes**; component-only review cannot substitute without explicit narrowing of the claim.

**Which WCAG version to cite in the report**

- User or policy names **2.0 / 2.1** → cite that version’s TR for the report header; map SCs accordingly.
- Otherwise default to **2.2** as in §1, unless §3’s successor rule applies.

**Default conformance target for Workiva product reviews**

- If unstated, assume **Level AA** and say so in the report header—consistent with Workiva’s stated commitment—while confirming with the user when policy differs.

## Action Templates

**Chat report:** the format in §7.

**Full per-SC record** (only when the user asks for a file, such as a VPAT draft or release-gate record):

```markdown
## WCAG review
- **Specification:** WCAG 2.2 — [TR](https://www.w3.org/TR/WCAG22/)
- **Conformance target:** Level AA (confirm if different)
- **Scope:** …
- **Third-party / embedded reliance:** … (e.g. PDF viewer) or None noted

## Per success criterion (≤ target level)
### X.X.X [Name] — Level A|AA|AAA
- **Result:** Pass | Fail | Cannot determine
- **Evidence:** …
- **Remediation:** …
- **If Fail or high-risk Cannot determine:** user impact · business value · compliance / standards context (not a legal determination)

## Limitations of this review (required)

## Recommended verification
```

## Quick Reference

- Mode identified; whose work it is known; UI seen, or a deploy link, screenshots, or recording asked for before a code-only review.
- Scope and conformance level confirmed (**default AA** if unstated); header states the WCAG version.
- Applicable SCs enumerated at or below the target level; each has a result.
- PR and Branch mode limited to UI the change adds or touches.
- Every Fail re-checked; each finding has who it blocks, a recommendation, and its location last.
- Report in chat: header, 🔴, 🟡, ℹ️, always all three; Pass and not-applicable SCs listed by number under ℹ️.
- **Limitations of this review** included every time.
- `humanify` run on the report and on any review draft.
- Next step offered to fit the mode and owner; nothing edited or posted without a yes.

## Common Pitfalls

- **Upgrading Cannot determine to Pass** without evidence—violates the integrity of the review.
- **Omitting the limitations section**—required for every run.
- **Claiming a WCAG finding equals an ADA or Section 508 violation**—legal conclusions belong with counsel; use **standards-aligned** language instead.
- **Reviewing components** but wording the conclusion as **full product** conformance without TR-aligned scope.
- **Ignoring org-mandated WCAG version** when policy specifies 2.0 or 2.1.
- **Reporting failures in unchanged UI on a PR**—the author doesn't own them.
- **Writing a file nobody asked for**, or pasting the full per-SC record into chat.
- **Fixing code mid-triage**, posting before the user approves, or editing someone else's PR branch.

## Related Skills

- **usability-evaluation** — Usability review (Nielsen, complex apps, Rams, GRC UX principles, Core Web Vitals) of the same inputs. It leaves all accessibility to this skill; run both on UI changes.
