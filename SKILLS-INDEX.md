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
| W7 | **[prototype-usability-evaluation-workiva](prototype-usability-evaluation-workiva/SKILL.md)** | Heuristic and design-level usability/accessibility review of prototypes and product UI (Nielsen, NN/g complex apps, Rams, GRC UX principles, WCAG-oriented at design layer) | Pairs with W8 for full WCAG conformance-style audits; includes prototype tolerance and `reference.md` expansions |
| W8 | **[wcag-accessibility-review-workiva](wcag-accessibility-review-workiva/SKILL.md)** | SC-by-SC WCAG review (pass/fail/cannot determine), PR/release gates, VPAT-style drafts; mandatory limitations and verification guidance | Normative WCAG 2.2 baseline; use W7 for broader UX heuristics first when appropriate |
| W5 | **[sync-skills-to-user](.cursor/skills/sync-skills-to-user/SKILL.md)** | Installing or refreshing Workiva skills under `~/.cursor/skills/` so they apply in every Cursor repo; user asks to sync or copy skills globally | Operational: lives under `.cursor/skills/` in this repo; copies top-level skill dirs and other `.cursor/skills/*` (except itself) with `cp -R` — does not assume `rsync` |

---

## How skills connect

The four skills reflect the Workiva product development lifecycle in sequence:

```
Discovery  →  Opportunity Proposal  →  Product Brief  →  Launch
   W4               W3                      W2            W2
                                          W1 (adoption metrics inform all stages)
```

- **W4 (Discovery)** produces the evidence and problem statement that feeds the OP
- **W3 (Opportunity Proposal)** captures the broad problem and business case, upstream of planning
- **W2 (Product Brief)** narrows the problem statement and commits to a solution after solution discovery
- **W1 (Product Adoption)** provides the measurement framework that informs success criteria at W3 and W2
- **W7 (Prototype usability evaluation)** and **W8 (WCAG accessibility review)** support design and engineering reviews; W7 emphasizes heuristics and prototype-friendly scope, W8 provides point-by-point conformance-style WCAG output

---

## Adding a new skill

See [CONTRIBUTING.md](CONTRIBUTING.md). New skills get the next `W#` number and a row in the table above.
