# Workiva Product Skills — Index

A quick reference for all skills in this library. Each skill is a structured file that gives the agent the context to help you do PM work.

---

## Skills

| #  | Skill | Use When | Context |
|----|-------|----------|---------|
| W1 | **[product-adoption](skills/product-adoption/SKILL.md)** | Defining adoption success criteria in Opportunity Proposals or Product Briefs, reviewing at-risk accounts with CPX, instrumenting new module launches, reporting adoption health | Workiva enterprise B2B adoption framework — the product behavior layer that feeds CPX's account health score |
| W2 | **[product-brief](skills/product-brief/SKILL.md)** | Starting, drafting, reviewing, or pressure-testing any section of a Workiva Product Brief | Covers all sections: JTBD problem framing, GSM metrics, KPRs, Amplitude tracking plan, and the Pre-EAP → EAP → Beta → LA → GA launch milestone framework |
| W3 | **[opportunity-proposal](skills/opportunity-proposal/SKILL.md)** | Starting, drafting, reviewing, or pressure-testing a Workiva Opportunity Proposal before planning prioritization | Covers all four sections: Executive Summary, Prioritization Context, Product Discovery, and Mock Announcement. Upstream of the Product Brief. |
| W4 | **[product-discovery](skills/product-discovery/SKILL.md)** | Planning or running discovery, interviewing customers, synthesizing research, facilitating brainstorming, or deciding when discovery is ready for an Opportunity Proposal | Covers customer models, Product Trio, interviewing, problem distillation (WHO/WHAT/WHY + Pattern/Tension/Impact), solution discovery, facilitation, and discovery cadence |
| W5 | **[local-prototyping-workspace](skills/local-prototyping-workspace/SKILL.md)** *(draft)* | Standing up or repairing a local prototyping workspace—repo root, env checks, Cursor constraints, handoff to a running app, and troubleshooting beyond Vite-only failures | **Draft** for review; complements W6; pairs with PM skills once the app runs |
| W6 | **[set-up-dev-server](skills/set-up-dev-server/SKILL.md)** | Clean git posture, branch/PR alignment, `pnpm start` on port 8080, Cursor Simple Browser URL, and systematic Vite/dev-server troubleshooting (e.g. ts-grc monorepo) | Operational counterpart to W5 for the stash → branch choice → install → start flow |
| W7 | **[usability-evaluation](https://github.com/Workiva/ux-skills/tree/master/ux-design/claude/usability-evaluation)** | Moved to `Workiva/ux-skills`, which is now its only home | Install it from ux-skills |
| W8 | **[wcag-accessibility-review](https://github.com/Workiva/ux-skills/tree/master/ux-design/claude/wcag-accessibility-review)** | Moved to `Workiva/ux-skills`, which is now its only home | Install it from ux-skills |
| W9 | **[sync-skills-to-user](.cursor/skills/sync-skills-to-user/SKILL.md)** | Installing or refreshing this library globally: *”Sync skills to my user profile,”* cloning from GitHub, or keeping Workiva skills current in Cursor and Claude Code | Meta-skill mirrored at [.claude/skills/sync-skills-to-user/SKILL.md](.claude/skills/sync-skills-to-user/SKILL.md); copies all `SKILL.md` bundles and bundled meta-skills into **`~/.cursor/skills`** and **`~/.claude/skills`** via [`scripts/sync-skills-to-user.sh`](scripts/sync-skills-to-user.sh); does **not** assume `rsync` |
| W11 | **[data-classification](skills/data-classification/SKILL.md)** | A PM describes data concepts that need classifying into Catalog, Activity, or Data Hub — or a data idea mixes concerns across categories and needs decomposition | Decision tree and decomposition framework for Workiva's three structured data categories; helps PMs split mixed concepts and classify each part within the Evergreen architecture |
| W12 | **[amplitude-planning](skills/amplitude-planning/SKILL.md)** *(draft)* | Drafting or reviewing Amplitude analytics plans, turning GSM and business questions into events/properties, preparing PM/Engineering/COE instrumentation review | Produces a PM-owned `ANALYTICS-PLAN.md`; emphasizes GSM first, smallest valuable signal set, Workiva-safe taxonomy, and Amplitude branch/handoff |
| W13 | **[amplitude-analysis](skills/amplitude-analysis/SKILL.md)** *(draft)* | Interpreting Amplitude data, reviewing dashboards, comparing live results against an `ANALYTICS-PLAN.md`, or deciding what product action to take from analytics | Downstream companion to W12; uses the analytics plan as the contract for post-instrumentation interpretation and launch learning |
| W14 | **[evidence-review](skills/evidence-review/SKILL.md)** | Searching Workiva's UXR Research Repository for prior research before planning primary research, or checking what's already known about a problem area | Reads the UXR tracker spreadsheet live via Google Drive MCP, then runs a complementary Drive search for non-tracked content and full artifacts; integrates with the PDLC repo when detected |
| W15 | **[pillar-proposed-roadmap](skills/pillar-proposed-roadmap/SKILL.md)** | Building the proposed quarterly roadmap deck for one product Pillar from live Jira TPMO data — a month-column plan slide swimlaned by Initiative, a detail slide per Initiative, and a coverage slide naming everything left out | Four-stage pipeline (fetch → parse → summarize → render) over TPMO Initiatives and Capabilities; produces a dark Workiva-branded PPTX with C0/EAP/Beta/GA dates and brief/demo/prototype links, optionally imported into Google Slides. The library's first skill with executable scripts and tests. |
| W16 | **[pillar-final-roadmap](skills/pillar-final-roadmap/SKILL.md)** | Giving leadership a Pillar's final roadmap after the quarterly plan review — every L1/L2 milestone on its exact date with the GTM Solutions each L2 drives toward, the cross-pillar asks it delivers, and what changed since the plan | Follow-on to W15 in the Initiative Dashboard's timeline style; reuses W15's parser, asks parser, layout helpers and Slides import, and adds a Solutions/tentative-date/baseline-diff step. Optional leadership notes print with who and when. |
| W17 | **[ai-risk-assessment](skills/ai-risk-assessment/SKILL.md)** *(draft)* | Assessing an AI feature against the Shared AI Risk Rubric, screening for EU AI Act triggers, and writing a Risk Rubric Summary | **Draft** — not official Workiva policy; proposed process from *Risk-Based Governance Steps in the AI PDLC* (DMA `553818770`, v17); works standalone or inside the PDLC repo |
| W18 | **[ai-legal-infosec](skills/ai-legal-infosec/SKILL.md)** *(draft)* | Checking what to tell Legal and InfoSec early about an AI feature before building starts, drafting the outreach note, and recording their answers and Security's threat-modeling rules | **Draft** — not official Workiva policy; builds on W17 (`ai-risk-assessment`); works standalone or inside the PDLC repo |
| W19 | **[ai-testing-plan](skills/ai-testing-plan/SKILL.md)** *(draft)* | Planning AI testing scaled to the feature's risk tier, recording results against PM-set thresholds at the 80% checkpoint, writing the after-launch plan and Results Summary, and logging production proof and alerts | **Draft** — not official Workiva policy; builds on W17 and W18; works standalone or inside the PDLC repo |
| W20 | **[ai-log-fields](skills/ai-log-fields/SKILL.md)** *(draft)* | Recording an AI feature's feature ID and team ID, checking them against `ml-agent-service` `config/labels.yaml`, listing human-in-the-loop attribution (`Wk-Performed-From`), and walking through the Splunk AI Activity Audit Trail ID test | **Draft** — not official Workiva policy; works standalone or inside the PDLC repo |

---

## Agent skills (`.claude/skills/`)

General-purpose agent skills that improve how Claude collaborates with you on Workiva product work. They sync alongside the W-numbered skills and are not Workiva-specific frameworks.

| Skill | Use When | Context |
|-------|----------|---------|
| **[brainstorming](.claude/skills/brainstorming/SKILL.md)** | Exploring requirements, intent, or design before any creative work — features, components, behaviors | Pairs with W3 / W4 (Opportunity Proposal, Discovery) and discovery-mode work |
| **[grill-me](.claude/skills/grill-me/SKILL.md)** | Stress-testing a plan or design through relentless one-question-at-a-time interview | Useful for OP / Product Brief review, discovery framing, and design critiques |
| **[loading-interaction-auditor](.claude/skills/loading-interaction-auditor/SKILL.md)** | Auditing or designing loading / "thinking" states in a prototype — spinners, progress bars, AI thinking indicators | Pairs with usability-evaluation in `Workiva/ux-skills`; focuses specifically on the waiting experience and AI trust calibration |
| **[using-superpowers](.claude/skills/using-superpowers/SKILL.md)** | Foundational — instructs the agent to invoke skills proactively | Underlies how every other skill in this folder activates |
| **[verification-before-completion](.claude/skills/verification-before-completion/SKILL.md)** | Before claiming work is done — requires actually running checks rather than asserting completion | Lightweight universal guard; useful across PM, UX, and prototyping work |
| **[writing-skills](.claude/skills/writing-skills/SKILL.md)** | Authoring or improving SKILL.md files | Meta-skill for contributing to this library; see [CONTRIBUTING.md](CONTRIBUTING.md) |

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
- **W7 (usability-evaluation)** and **W8 (wcag-accessibility-review)** moved to `Workiva/ux-skills`. They support design and engineering reviews: W7 covers usability and leaves accessibility to W8.
- **W9 (sync-skills-to-user)** keeps personal copies of every skill (`~/.cursor/skills`, `~/.claude/skills`) so agents see the latest libraries without vending skills into unrelated repos
- **W11 (Data Classification)** helps PMs classify new data concepts into Catalog, Activity, or Data Hub — used during W4 discovery, W3 opportunity scoping, and W2 brief writing when structured data is introduced
- **W12 (Amplitude Planning)** turns GSM and business questions into the smallest valuable analytics plan before instrumentation
- **W13 (Amplitude Analysis)** interprets Amplitude results against the approved `ANALYTICS-PLAN.md` after events and dashboards exist
- **W14 (Evidence Review)** reads the UXR tracker spreadsheet and searches Google Drive for prior research on a problem area; feeds into W4 (Discovery) and W3 (Opportunity Proposal) by surfacing what's already known
- **W15 (Pillar Proposed Roadmap)** turns TPMO Initiative and Capability data into a stakeholder-ready proposed quarterly roadmap deck for a single Pillar; sits downstream of W3 and W2, whose briefs the capability cards link out to

---

## Adding a new skill

See [CONTRIBUTING.md](CONTRIBUTING.md). New skills get the next `W#` number and a row in the table above.
