---
name: wk-wcag-accessibility-review
description: >-
  Conducts point-by-point accessibility reviews against WCAG 2.2 (latest W3C
  Recommendation for this skill) or the organization’s required WCAG version. Use
  for SC-by-SC audits, PR accessibility review, release gates, or conformance
  checklists. Always cites the normative TR, states pass/fail/cannot determine per
  criterion with evidence, and includes a mandatory limitations section plus
  tooling (e.g. Stark) and human verification strategies. Use when the user asks
  for WCAG conformance, VPAT-style analysis, or accessibility criteria
  walkthroughs.
---

# WCAG point-by-point accessibility review

## Normative baseline (maintain links in this skill)

**Primary specification (success criteria, definitions, conformance model):**

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) — W3C Recommendation (December 2024 republish with errata). This TR is the **authoritative** source for criterion text and levels.

**WAI supporting documents:**

- [How to Meet WCAG (Quick Reference) — WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) — filter by level (A / AA / AAA) and topic; links through to Understanding and techniques.
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/) — explanations and intent per guideline and SC.
- [Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Techniques/) — sufficient and advisory techniques, common failures.
- [What’s New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — deltas vs 2.1 (e.g. 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8/3.3.9 Accessible Authentication).
- [WCAG overview (WAI)](https://www.w3.org/WAI/standards-guidelines/wcag/) — context, translations, policy notes.

If stakeholders require **WCAG 2.0** or **2.1** explicitly, cite the matching TR from WAI and still map findings to those versions’ SC lists—2.2 is backward-compatible for content that conforms at 2.2, but **policy language** may still name an older version.

## When a newer *complete* WCAG version appears

When W3C publishes a **new finished Recommendation** that your org or the industry treats as the successor to WCAG 2.2 (for example a future **WCAG 3** once it is a full Recommendation, not a draft):

1. **Update this skill file** (and companion skills such as **prototype-usability-evaluation-workiva**) so every **URL** points to the new normative spec and the current WAI “How to Meet,” “Understanding,” and “Techniques” bases for that version.
2. **Update SC numbers and names** from the new spec—do not assume 2.x numbering carries forward unchanged.
3. **State the WCAG version** in the header of every report.

While only a **Working Draft** or incomplete successor exists, keep **WCAG 2.2** as the default “latest published” baseline for point-by-point web content review unless the user specifies otherwise.

## Review workflow (point-by-point)

1. **Confirm scope:** surface(s) under test (page, route, component, modal flow); **conformance level** (A, AA, or AAA); whether the claim is **full page**, **complete process**, or component-level (note TR conformance requirements for full pages and processes).
2. **Enumerate applicable SCs** at or below the target level using the [quick reference](https://www.w3.org/WAI/WCAG22/quickref/) (filter to the claimed level).
3. **For each SC:** record **number and short name** from the TR; **result** = Pass | Fail | Cannot determine; **evidence** (DOM, behavior, screenshots described, test steps); **remediation** tied to Understanding / Techniques where helpful.
4. **Organize by the four principles:** Perceivable, Operable, Understandable, Robust (matches WCAG structure).
5. **Call out:** third-party or embedded content, reliance on **accessibility-supported** technologies, and anything needing **instrumentation** (contrast meters, flash analysis, screen reader, keyboard-only).
6. **Always** complete the **AI limitations** section below—non-negotiable.

## Report template

```markdown
## WCAG review
- **Specification:** WCAG 2.2 — [TR](https://www.w3.org/TR/WCAG22/)
- **Conformance target:** Level AA (example)
- **Scope:** …

## Executive summary
- Blockers / high risk
- Counts: Pass / Fail / Cannot determine (optional)

## Per success criterion (≤ target level)
### X.X.X [Name] — Level A|AA|AAA
- **Result:** Pass | Fail | Cannot determine
- **Evidence:** …
- **Remediation:** …
- **WAI:** [Understanding](…) · Techniques (as applicable)

## Limitations of this review (required)
See “AI limitations” in skill — list concrete gaps.

## Recommended verification
Tools, human audit, specialist sign-off.
```

## AI limitations — must disclose honestly

Models **cannot** fully certify WCAG conformance or replace legal/regulatory sign-off. **Every** review must include a section that:

1. **Lists what was not or could not be assessed** — e.g. live output in **specific** assistive technology + browser combinations, accurate caption timing, objective flash-frequency measurement, authenticated states not provided, dynamic data not exercised, audio description quality, real user task success.
2. **Separates inference from measurement** — e.g. contrast on gradients, whether focus indicators meet **2.4.13 Focus Appearance** (AAA), whether custom widgets expose correct **name, role, value** in production builds.
3. **Avoids false certainty** — use **Cannot determine** when evidence is incomplete; do not upgrade to Pass without basis.

### Suggested follow-up strategies

- **Professional design/eng tooling:** Teams often use paid accessibility integrations such as **[Stark Accessibility](https://www.getstark.co/)** (design-tool workflows, contrast, annotations—follow your org’s licensing and workflow). Mention other approved internal tools if the user names them.
- **Automated testing:** axe, Lighthouse, WAVE, etc. — useful but **insufficient** for many SCs; cite gaps automation misses.
- **Manual:** full keyboard operation, visible focus, reflow/zoom, screen readers (e.g. NVDA, VoiceOver, JAWS as appropriate), reduced motion, high-contrast OS themes.
- **Human expert audit** for release claims, procurement, or regulatory submissions.

**Do not** state or imply that this chat output alone constitutes a VPAT, legal conformance claim, or substitute for documented human review unless the user explicitly frames it as a draft that will be verified.

## Related Skills

- **prototype-usability-evaluation-workiva** — Broader UX heuristics (Nielsen, complex apps, GRC product principles) with WCAG at the design-decision level; see its `reference.md` for WCAG 2.2 pointers.
