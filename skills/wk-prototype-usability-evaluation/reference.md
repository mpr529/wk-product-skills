# Reference: heuristics, guidelines, principles

Use this file when the evaluation needs **full definitions, tips, and examples** beyond the summary tables in `SKILL.md`.

---

## Nielsen 10 usability heuristics (expanded)

**Primary source:** [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) (Nielsen Norman Group). Below: **definition** (from NN/g), **tips**, **example** (from NN/g article), and **deep-dive article** on NN/g where a dedicated page exists.

### 1: Visibility of system status

**Definition:** The design should always keep users informed about what is going on, through appropriate feedback within a reasonable amount of time.

**Tips:** Communicate system state clearly—no consequential action without informing the user; feedback as fast as possible (ideally immediate); build trust through open, continuous communication.

**Example:** “You Are Here” on mall maps shows current position so people know where to go next.

**Learn more:** [Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/)

---

### 2: Match between the system and the real world

**Definition:** The design should speak the users’ language. Use words, phrases, and concepts familiar to the user, not internal jargon. Follow real-world conventions; natural and logical order.

**Tips:** Meaning without dictionary lookups; never assume your vocabulary matches users’; research surfaces familiar terms and mental models.

**Example:** Stovetop controls laid out like burners map control to heat source (natural mapping).

**Learn more:** [Match Between the System and the Real World](https://www.nngroup.com/articles/match-system-real-world/)

---

### 3: User control and freedom

**Definition:** Users often act by mistake. They need a clearly marked “emergency exit” to leave unwanted actions without extended process.

**Tips:** Support Undo/Redo; clear Cancel/exit; exits clearly labeled and discoverable.

**Example:** Digital spaces need quick emergency exits like physical spaces.

**Learn more:** [User Control and Freedom](https://www.nngroup.com/articles/user-control-and-freedom/)

---

### 4: Consistency and standards

**Definition:** Users should not wonder whether different words, situations, or actions mean the same thing. Follow platform and industry conventions.

**Tips:** Internal consistency within product/family; external consistency with industry conventions; Jakob’s Law—users’ expectations come from *other* products too.

**Example:** Hotel check-in at the front meets travelers’ expectations.

**Learn more:** [Consistency and Standards](https://www.nngroup.com/articles/consistency-and-standards/)

---

### 5: Error prevention

**Definition:** Good errors matter, but best designs prevent problems: eliminate error-prone conditions or confirm before irreversible commit. **Slips** (inattention) vs **mistakes** (wrong mental model).

**Tips:** Prioritize high-cost errors first; constraints and defaults reduce slips; undo, warnings, and confirmations reduce mistakes.

**Example:** Guard rails on mountain roads prevent driving off cliffs.

**Learn more (hub links several articles for this heuristic):** [Slips](https://www.nngroup.com/articles/slips/) · [Confirmation Dialog](https://www.nngroup.com/articles/confirmation-dialog/) · [The Power of Defaults](https://www.nngroup.com/articles/the-power-of-defaults/) — see also the §5 section on the [main heuristics page](https://www.nngroup.com/articles/ten-usability-heuristics/).

---

### 6: Recognition rather than recall

**Definition:** Minimize memory load—make elements, actions, and options visible. Users should not remember information from one part of the UI to use another.

**Tips:** Prefer recognition over recall; contextual help vs long tutorials to memorize; reduce what must be remembered.

**Example:** “Is Lisbon the capital of Portugal?” is easier than “What’s the capital of Portugal?”

**Learn more:** [Recognition vs Recall in UX](https://www.nngroup.com/articles/recognition-and-recall/)

---

### 7: Flexibility and efficiency of use

**Definition:** Shortcuts hidden from novices can speed experts; cater to inexperienced and experienced users; allow tailoring frequent actions.

**Tips:** Keyboard shortcuts, gestures; personalization; customization of how work gets done.

**Example:** Maps show main routes; locals use shortcuts.

**Learn more:** [Flexibility and Efficiency of Use](https://www.nngroup.com/articles/flexibility-efficiency-heuristic/)

---

### 8: Aesthetic and minimalist design

**Definition:** Interfaces should not contain irrelevant or rarely needed information; extra information competes with relevant information and reduces visibility. Not “flat design only”—focus on essentials; visuals support primary goals.

**Tips:** Content and visuals focused on essentials; don’t distract from needed information; prioritize for primary goals.

**Example:** Ornate teapot details can harm usability (handle, spout washing).

**Learn more:** [Aesthetic and Minimalist Design](https://www.nngroup.com/articles/aesthetic-and-minimalist-design/)

---

### 9: Help users recognize, diagnose, and recover from errors

**Definition:** Error messages in plain language (not codes alone), precise problem, constructive suggestion; visuals that help users notice errors.

**Tips:** Conventional error visuals (e.g. emphasis); plain language; offer a path to fix (shortcut, link, action).

**Example:** “Wrong way” signs—clear danger and what to do.

**Learn more:** [Error-Message Guidelines](https://www.nngroup.com/articles/error-message-guidelines/)

---

### 10: Help and documentation

**Definition:** Best if no extra explanation is needed; when required, documentation should be easy to search, task-focused, concise, with concrete steps.

**Tips:** Searchable help; in context when possible; numbered/concrete steps.

**Example:** Airport kiosks solve problems in context, immediately.

**Learn more:** [Help and Documentation](https://www.nngroup.com/articles/help-and-documentation/)

---

### Citing Nielsen’s heuristics

Per NN/g: credit Jakob Nielsen and link [nngroup.com/articles/ten-usability-heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) or cite Nielsen 1994a/b as appropriate for formal docs.

---

## NN/g 8 complex application guidelines (expanded)

**Source:** [8 Design Guidelines for Complex Applications](https://www.nngroup.com/articles/complex-application-design/) (Kate Kaplan, 2020).

**What counts as “complex” (summary):** Broad/unstructured goals, nonlinear workflows, highly trained users, large datasets, sensemaking, variable tasks, multi-tool/role handoff, high-stakes outcomes.

1. **Promote learning by doing** — Users prefer starting over long onboarding (paradox of the active user). Let exploration happen without losing work or causing irreparable harm. Show outcomes incrementally (e.g. live preview while configuring).

2. **Help users adopt efficient methods** — Many users plateau at “good enough.” Surface **in-context** cues (tooltips, inline tips) for faster paths, not only manuals.

3. **Flexible, fluid pathways** — Avoid rigid wizards with no escape. Support skip ahead, loop back, jump between steps without losing progress (e.g. interactive step map).

4. **Track actions and thought processes** — Long waits and interruptions are normal. Offload working memory: notes on datasets/models, audit trails, “why I did this” capture resumable later.

5. **Coordinate among tools/workspaces** — Design **connection points** to the ecosystem: export to Excel, copy visual as image, deep links, integrations—reduce screenshot-and-retype tax.

6. **Reduce clutter without reducing capability** — **Staged disclosure**: advanced options appear when relevant (e.g. permissions UI only after “private” is checked).

7. **Ease primary ↔ secondary information** — Supplemental detail without leaving primary context: tooltips on charts, expandable rows, side panels.

8. **Visual salience for important information** — High visual search load in dense UIs. Salience via emphasis **or** removing nonessential decoration that hides the signal.

---

## Dieter Rams ten principles (expanded)

**Source:** [Design Museum — Dieter Rams’ Ten Principles](https://designmuseum.org/discover-design/all-stories/what-is-good-design-a-quick-look-at-dieter-rams-ten-principles)

1. **Innovative** — Advances the state of the art appropriately.
2. **Useful** — Product fulfills a purpose; ornament that harms utility fails here.
3. **Aesthetic** — Pleasing form supports function, not competing with it.
4. **Understandable** — Clarifies structure; self-explanatory where possible.
5. **Unobtrusive** — Tools, not art objects dominating attention.
6. **Honest** — Does not manipulate or over-promise capability.
7. **Long-lasting** — Avoids trendy novelty that dates quickly.
8. **Thorough down to the last detail** — Care at micro level.
9. **Environmentally friendly** — Minimal harm through lifecycle.
10. **As little design as possible** — “Less but better”; focus, not absence of craft.

*Bridge to software:* Rams pairs well with **heuristic 8** (minimalist) and **GRC “necessary pieces / side quests”** checks—question decorative chrome that obscures tasks.

---

## WCAG 2.2: normative spec and WAI companions

**Normative technical recommendation (authoritative SC text, glossary, conformance):**

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) — W3C Recommendation; use this for exact success criterion wording, levels (A / AA / AAA), and definitions.

**WAI supporting documents (non-normative but essential for review work):**

- [How to Meet WCAG (Quick Reference) — WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) — filterable checklist, links to Understanding and techniques.
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/) — per-guideline and per-SC guidance.
- [Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Techniques/) — sufficient/advisory techniques and common failures.
- [What’s New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) — new in 2.2 vs 2.1 (e.g. 2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 2.5.8 Target Size, 3.2.6 Consistent Help, 3.3.7 Redundant Entry, 3.3.8/3.3.9 Accessible Authentication).
- [WCAG overview (WAI)](https://www.w3.org/WAI/standards-guidelines/wcag/) — how WCAG fits with other WAI guidance.

**Plain-language companion (not a substitute for the TR):**

- [WCAG, but in language I can understand](https://www.tempertemper.net/blog/wcag-but-in-language-i-can-understand) — informal AA-oriented summaries (author simplified 2.1-era text; cross-check numbers and requirements against WCAG 2.2 TR when they differ).

**Point-by-point WCAG audits:** use **`wcag-accessibility-review-workiva`** in this skills library for SC-by-SC reviews, mandatory AI-limitation disclosure, and tooling suggestions.

### When a newer *complete* WCAG supersedes 2.2

If W3C publishes a **new completed Recommendation** that replaces or supersedes WCAG 2.2 for your context (e.g. a future **WCAG 3** once finalized), **update this file and all related skill files** so links, TR URLs, and “How to Meet” / “Understanding” paths point at the **current** normative specification. Until then, treat **WCAG 2.2** as the latest published baseline for web content.

When reporting from this skill: name the SC where possible; flag anything that needs **measurement** (contrast, timing, flash rate) or **assistive technology** verification rather than claiming pass/fail from static inspection alone.
