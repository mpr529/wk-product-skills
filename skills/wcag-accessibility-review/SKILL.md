---
name: wk-wcag-accessibility-review
description: >-
  Conducts Workiva-aligned, point-by-point WCAG reviews (default Level AA per
  Workiva’s accessibility commitment) with Pass / Fail / Cannot determine per SC.
  Use for SC-by-SC audits, PR review, release gates, or VPAT-oriented checklists.
  Each violation should explain user impact, business value, and compliance
  context (WCAG, ADA-related and procurement pressures for government-facing
  customers)—without claiming legal advice. Always cites the normative TR,
  includes mandatory AI limitations, and points to verification (Stark, manual
  test, human sign-off). Use when the user asks for WCAG conformance, VPAT-style
  analysis, or accessibility criteria walkthroughs.
---

# WCAG point-by-point accessibility review

## When This Skill Activates

An AI agent uses this skill when:

- The user needs a **point-by-point WCAG review** (success criterion by success criterion) with Pass / Fail / Cannot determine.
- The user requests a **PR accessibility review**, **release gate**, or **conformance checklist** against a stated level (A, AA, AAA)—for Workiva product work, **default framing is Level AA** unless the user specifies otherwise.
- The user asks for **WCAG conformance**, **VPAT-style** output, or a **criteria walkthrough** tied to the normative spec.
- The user names an **organizational WCAG version** (2.0, 2.1, or 2.2)—apply that version’s TR while keeping this skill’s default baseline in mind.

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

1. **Update this skill file** (and companion skills such as **prototype-usability-evaluation-workiva**) so every **URL** points to the new normative spec and the current WAI “How to Meet,” “Understanding,” and “Techniques” bases for that version.
2. **Update SC numbers and names** from the new spec—do not assume 2.x numbering carries forward unchanged.
3. **State the WCAG version** in the header of every report.

While only a **Working Draft** or incomplete successor exists, keep **WCAG 2.2** as the default “latest published” baseline for point-by-point web content review unless the user specifies otherwise.

### 4. Point-by-point review method

1. **Confirm scope:** surface(s) under test (page, route, component, modal flow); **conformance level** (default **AA** for Workiva-aligned reviews unless user sets A or AAA); whether the claim is **full page**, **complete process**, or component-level (note TR conformance requirements for full pages and processes). Note **third-party** or **embedded** content (PDF viewer, widgets) per Workiva’s VPAT reality.
2. **Enumerate applicable SCs** at or below the target level using the [quick reference](https://www.w3.org/WAI/WCAG22/quickref/) (filter to the claimed level).
3. **For each SC:** record **number and short name** from the TR; **result** = Pass | Fail | Cannot determine; **evidence** (DOM, behavior, screenshots described, test steps); **remediation** tied to Understanding / Techniques where helpful.
4. **For each Fail or consequential Cannot determine**, add a short **stakeholder bundle** (see §2 for tone):
  - **User impact** — Which users are blocked or slowed (permanent, temporary, situational)? What task fails?
  - **Business value** — Risk to customer trust, expansion of the issue to similar patterns, efficiency for support/CPX, alignment with Workiva’s stated AA / first-class experience commitment.
  - **Compliance / standards context** — Tie the finding to the **specific SC** and **Level**; note that customers and regulators often expect **WCAG-aligned** ICT and **VPAT** transparency—**without** stating that this finding equals an ADA or 508 **violation** (that requires legal/professional determination).
5. **Organize by the four principles:** Perceivable, Operable, Understandable, Robust (matches WCAG structure).
6. **Call out:** third-party or embedded content, reliance on **accessibility-supported** technologies, and anything needing **instrumentation** (contrast meters, flash analysis, screen reader, keyboard-only).
7. **Always** complete the **AI limitations** section in the report—non-negotiable (see §5 and Action Templates).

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

**WCAG review report (.md)**

```markdown
## WCAG review
- **Specification:** WCAG 2.2 — [TR](https://www.w3.org/TR/WCAG22/)
- **Conformance target:** Level AA (confirm if different)
- **Scope:** …
- **Third-party / embedded reliance:** … (e.g. PDF viewer) or None noted

## Executive summary
- Blockers / high risk
- Counts: Pass / Fail / Cannot determine (optional)
- **Why accessibility matters (brief):** e.g. scale of disability (WHO); Workiva AA / customer expectations; note legal/regulatory context is organization-specific—see limitations

## Per success criterion (≤ target level)
### X.X.X [Name] — Level A|AA|AAA
- **Result:** Pass | Fail | Cannot determine
- **Evidence:** …
- **Remediation:** …
- **WAI:** [Understanding](…) · Techniques (as applicable)
- **If Fail or high-risk Cannot determine — stakeholder framing:**
  - **User impact:** …
  - **Business value:** …
  - **Compliance / standards context:** SC + level; WCAG/VPAT/customer expectations; not a legal determination

## Limitations of this review (required)
See “AI limitations” in skill — list concrete gaps. This output is not legal advice or a finalized VPAT.

## Recommended verification
Tools, human audit, specialist sign-off. Link to org issue path if user provides it.
```

## Quick Reference

- Scope and conformance level confirmed (**default AA** for Workiva-aligned reviews if unstated); report header states WCAG version.
- Applicable SCs enumerated from quick ref at or below target level.
- Each SC: number, name, Pass | Fail | Cannot determine, evidence, remediation links where useful.
- Each **Fail** / material **Cannot determine**: **user impact**, **business value**, **compliance framing** (§4)—no false legal claims.
- Findings grouped by Perceivable, Operable, Understandable, Robust.
- Third-party / embedded content (PDF, widgets) and instrumentation needs called out.
- **Limitations of this review** section completed every time.
- No finalized VPAT or legal conformance implied without explicit draft + verification framing.

## Common Pitfalls

- **Upgrading Cannot determine to Pass** without evidence—violates the integrity of the review.
- **Omitting the limitations section**—required for every run.
- **Claiming a WCAG finding equals an ADA or Section 508 violation**—legal conclusions belong with counsel; use **standards-aligned** language instead.
- **Reviewing components** but wording the conclusion as **full product** conformance without TR-aligned scope.
- **Ignoring org-mandated WCAG version** when policy specifies 2.0 or 2.1.
- **Omitting stakeholder framing** on failures—Workiva reviews should connect SCs to **users and business**, not only technical detail.

## Related Skills

- **prototype-usability-evaluation-workiva** — Broader UX heuristics (Nielsen, complex apps, GRC product principles) with WCAG at the design-decision level; see its `reference.md` for WCAG 2.2 pointers.

