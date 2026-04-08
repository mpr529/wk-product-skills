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
| W10 | **[jtbd-workiva](jtbd-workiva/SKILL.md)** | Defining a market around a core functional job, building job maps, writing or reviewing desired outcome statements, quantifying needs with the Opportunity Algorithm, performing outcome-based segmentation, or formulating innovation strategy | Strategyn's ODI methodology applied at Workiva — market definition, job mapping, desired outcomes, quantitative prioritization, segmentation, and the JTBD Growth Strategy Matrix. Underpins the JTBD problem framing used across W2, W3, and W4. |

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
- **W7 (Prototype usability evaluation)** and **W8 (WCAG accessibility review)** support design and engineering reviews; W7 emphasizes heuristics and prototype-friendly scope, W8 provides point-by-point conformance-style WCAG output

---

## Adding a new skill

See [CONTRIBUTING.md](CONTRIBUTING.md). New skills get the next `W#` number and a row in the table above.
