# Workiva Product Skills — Index

A quick reference for all skills in this library. Each skill is a structured file that gives the agent the context to help you do PM work.

---

## Skills

| #  | Skill | Use When | Context |
|----|-------|----------|---------|
| W1 | **[product-adoption-workiva](product-adoption-workiva/SKILL.md)** | Defining adoption success criteria in Opportunity Proposals or Product Briefs, reviewing at-risk accounts with CPX, instrumenting new module launches, reporting adoption health | Workiva enterprise B2B adoption framework — the product behavior layer that feeds CPX's account health score |
| W2 | **[product-brief-workiva](product-brief-workiva/SKILL.md)** | Starting, drafting, reviewing, or pressure-testing any section of a Workiva Product Brief | Covers all sections: JTBD problem framing, GSM metrics, KPRs, Amplitude tracking plan, and the Pre-EAP → EAP → Beta → LA → GA launch milestone framework |
| W3 | **[opportunity-proposal-workiva](opportunity-proposal-workiva/SKILL.md)** | Starting, drafting, reviewing, or pressure-testing a Workiva Opportunity Proposal before planning prioritization | Covers all four sections: Executive Summary, Prioritization Context, Product Discovery, and Mock Announcement. Upstream of the Product Brief. |
| W4 | **[product-discovery-workiva](product-discovery-workiva/SKILL.md)** | Planning or running discovery, interviewing customers, synthesizing research, facilitating brainstorming, or deciding when discovery is ready for an Opportunity Proposal | Covers customer models, Product Trio, interviewing, problem distillation (WHO/WHAT/WHY + Pattern/Tension/Impact), solution discovery, facilitation, and discovery cadence |
| W5 | **[local-prototyping-workspace-workiva](local-prototyping-workspace-workiva/SKILL.md)** *(draft)* | Standing up or repairing a local prototyping workspace—repo root, env checks, Cursor constraints, handoff to a running app, and troubleshooting beyond Vite-only failures | **Draft** for review; complements W6; pairs with PM skills once the app runs |
| W6 | **[set-up-dev-server-workiva](set-up-dev-server-workiva/SKILL.md)** | Clean git posture, branch/PR alignment, `pnpm start` on port 8080, Cursor Simple Browser URL, and systematic Vite/dev-server troubleshooting (e.g. ts-grc monorepo) | Operational counterpart to W5 for the stash → branch choice → install → start flow |
| W7 | **[prototype-usability-evaluation-workiva](prototype-usability-evaluation-workiva/SKILL.md)** | Heuristic and design-level usability/accessibility review of prototypes and product UI (Nielsen, NN/g complex apps, Rams, GRC UX principles, WCAG-oriented at design layer) | Pairs with W8 for full WCAG conformance-style audits; includes prototype tolerance and `reference.md` expansions |
| W8 | **[wcag-accessibility-review-workiva](wcag-accessibility-review-workiva/SKILL.md)** | SC-by-SC WCAG review (pass/fail/cannot determine), PR/release gates, VPAT-style drafts; mandatory limitations and verification guidance | Normative WCAG 2.2 baseline; use W7 for broader UX heuristics first when appropriate |
| W9 | **[sync-skills-to-user](.cursor/skills/sync-skills-to-user/SKILL.md)** | Installing or refreshing this library globally: *"Sync skills to my user profile,"* cloning from GitHub, or keeping Workiva skills current in Cursor and Claude Code | Meta-skill mirrored at [.claude/skills/sync-skills-to-user/SKILL.md](.claude/skills/sync-skills-to-user/SKILL.md); copies all `SKILL.md` bundles and bundled meta-skills into **`~/.cursor/skills`** and **`~/.claude/skills`** via [`scripts/sync-skills-to-user.sh`](scripts/sync-skills-to-user.sh); does **not** assume `rsync` |
| W11 | **[data-classification-workiva](data-classification-workiva/SKILL.md)** | A PM describes data concepts that need classifying into Catalog, Activity, or Data Hub — or a data idea mixes concerns across categories and needs decomposition | Decision tree and decomposition framework for Workiva's three structured data categories; helps PMs split mixed concepts and classify each part within the Evergreen architecture |

---

## Agent skills (`.claude/skills/`)

General-purpose agent skills that improve how Claude collaborates with you on Workiva product work. They sync alongside the W-numbered skills and are not Workiva-specific frameworks.

| Skill | Use When | Context |
|-------|----------|---------|
| **[brainstorming](.claude/skills/brainstorming/SKILL.md)** | Exploring requirements, intent, or design before any creative work — features, components, behaviors | Pairs with W3 / W4 (Opportunity Proposal, Discovery) and discovery-mode work |
| **[grill-me](.claude/skills/grill-me/SKILL.md)** | Stress-testing a plan or design through relentless one-question-at-a-time interview | Useful for OP / Product Brief review, discovery framing, and design critiques |
| **[loading-interaction-auditor](.claude/skills/loading-interaction-auditor/SKILL.md)** | Auditing or designing loading / "thinking" states in a prototype — spinners, progress bars, AI thinking indicators | Pairs with W7 (Prototype usability evaluation); focuses specifically on the waiting experience and AI trust calibration |
| **[using-superpowers](.claude/skills/using-superpowers/SKILL.md)** | Foundational — instructs the agent to invoke skills proactively | Underlies how every other skill in this folder activates |
| **[verification-before-completion](.claude/skills/verification-before-completion/SKILL.md)** | Before claiming work is done — requires actually running checks rather than asserting completion | Lightweight universal guard; useful across PM, UX, and prototyping work |
| **[writing-skills](.claude/skills/writing-skills/SKILL.md)** | Authoring or improving SKILL.md files | Meta-skill for contributing to this library; see [CONTRIBUTING.md](CONTRIBUTING.md) |

### UI prototyping skills (10-skill system)

A TDD-shaped review system for UI prototyping: capture intent (RED), validate against a mistake catalog (GREEN), point at deep-dive references (REFACTOR). The orchestrator is the entry point; phase skills produce or run the artifact; reference skills load only when the catalog flags a problem. Architecture: see [docs/specs/2026-05-27-ui-prototyping-skills-design.md](docs/specs/2026-05-27-ui-prototyping-skills-design.md).

| Skill | Use When | Context |
|-------|----------|---------|
| **[ui-prototyping-review](.claude/skills/ui-prototyping-review/SKILL.md)** | Reviewing a UI prototype; being asked is-this-ready; preparing for stakeholder demo or handoff | Orchestrator. Runs the 3-phase TDD loop. Iron Law: no "ready" without `ui-intent.md` plus catalog pass. |
| **[ui-design-intentions](.claude/skills/ui-design-intentions/SKILL.md)** | Starting a new prototype; producing a `ui-intent.md`; capturing design intent before any visual work | The RED phase. 8-topic quiz, one question at a time. Bifurcates on design-system named. |
| **[ui-mistake-catalog](.claude/skills/ui-mistake-catalog/SKILL.md)** | Running a systematic UI mistake check; during the GREEN phase | The test suite. 31 universal checks plus 8 intent-driven checks. Every row cites a deep-dive. No top-N curation. |
| **[squint-test](.claude/skills/squint-test/SKILL.md)** | Validating visual hierarchy; checking whether the most important thing is the loudest | Micro-skill. Blur the prototype, list top 3 visual focal points, compare to intent priority. Modeled vs observed labeling required. |
| **[choosing-fonts](.claude/skills/choosing-fonts/SKILL.md)** | Picking a typeface; evaluating font legibility; matching font to brand archetype; pairing two fonts | Domain reference. Brand archetype to font-class table, body-font heuristics, pairing strategy ranking. |
| **[styling-text](.claude/skills/styling-text/SKILL.md)** | Styling text — sizing, weight, casing, line height, line length, paragraph spacing, editorial layouts | Domain reference. 5-size scale, SLUB / up-pop / down-pop, body rules, bold-not-active, tabular figures. |
| **[color-for-prototypes](.claude/skills/color-for-prototypes/SKILL.md)** | Choosing a palette; building color variations; designing dark mode; deciding whether to add color at all | Domain reference. Grayscale-first, six variation techniques, four palette archetypes, dark-mode-as-sibling. |
| **[layout-and-spacing](.claude/skills/layout-and-spacing/SKILL.md)** | Arranging UI elements; fixing alignment or hierarchy; deciding density; applying shadows and elevation | Domain reference. Six strategies of simplicity, productivity-vs-whitespace mapping, shadow defaults, light-from-sky. |
| **[icons-for-prototypes](.claude/skills/icons-for-prototypes/SKILL.md)** | Designing or selecting icons; matching icons to a typeface; building a brand logo with grids | Domain reference. Same-pen-as-typeface match, one family / one weight, 7-step logo process. |
| **[complex-lists-tables](.claude/skills/complex-lists-tables/SKILL.md)** | Designing a list view, table, or many-item display; reducing table complexity; specifying empty / loading states | Domain reference. 7 canonical list questions, distinguisher choice, separator-by-content-complexity, table reductions. |

---

## How skills connect

The skills reflect the Workiva product development lifecycle, with JTBD/ODI as the methodology layer:

```
                    W10 (JTBD/ODI methodology)
                   /          |          \
Discovery  →  Opportunity Proposal  →  Product Brief  →  Launch
   W4               W3                      W2            W2
                                          W1 (adoption metrics inform all stages)
```

- **W10 (JTBD/ODI)** provides the methodology for market definition, desired outcomes, and strategy — used by W4, W3, and W2
- **W4 (Discovery)** produces the evidence and problem statement that feeds the OP
- **W3 (Opportunity Proposal)** captures the broad problem and business case, upstream of planning
- **W2 (Product Brief)** narrows the problem statement and commits to a solution after solution discovery
- **W1 (Product Adoption)** provides the measurement framework that informs success criteria at W3 and W2
- **W5 (Local prototyping workspace)** and **W6 (Set up dev server)** support running product and UX prototypes locally; W6 carries the detailed git + Vite sequence, W5 adds workspace-wide setup and extended troubleshooting
- **W7 (Prototype usability evaluation)** and **W8 (WCAG accessibility review)** support design and engineering reviews; W7 emphasizes heuristics and prototype-friendly scope, W8 provides point-by-point conformance-style WCAG output. The new **UI prototyping skill system** complements both: it enforces TDD-style intent capture and a visual-craft mistake catalog before W7 / W8 are run.
- **W9 (sync-skills-to-user)** keeps personal copies of every skill (`~/.cursor/skills`, `~/.claude/skills`) so agents see the latest libraries without vending skills into unrelated repos
- **W11 (Data Classification)** helps PMs classify new data concepts into Catalog, Activity, or Data Hub — used during W4 discovery, W3 opportunity scoping, and W2 brief writing when structured data is introduced
- **UI prototyping skills (10)** form a self-contained TDD loop: `ui-prototyping-review` orchestrates `ui-design-intentions` (RED) and `ui-mistake-catalog` (GREEN); the catalog references six domain skills (`choosing-fonts`, `styling-text`, `color-for-prototypes`, `layout-and-spacing`, `icons-for-prototypes`, `complex-lists-tables`) plus the `squint-test` micro-skill and `wcag-accessibility-review-workiva` for a11y conformance.

---

## Adding a new skill

See [CONTRIBUTING.md](CONTRIBUTING.md). New skills get the next `W#` number and a row in the table above.
