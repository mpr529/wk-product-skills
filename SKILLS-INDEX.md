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
| — | **[sync-skills-to-user](.cursor/skills/sync-skills-to-user/SKILL.md)** *(meta; mirrored at [.claude/skills/sync-skills-to-user/SKILL.md](.claude/skills/sync-skills-to-user/SKILL.md))* | Installing or refreshing this library locally: *“Sync skills to my user profile,”* syncing from GitHub, or making Workiva skills available in every Cursor and Claude Code project | Copies all `*/SKILL.md` bundles and bundled meta-skills into **`~/.cursor/skills`** and **`~/.claude/skills`** via [`scripts/sync-skills-to-user.sh`](scripts/sync-skills-to-user.sh). Not a PM workflow skill. |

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

---

## Adding a new skill

See [CONTRIBUTING.md](CONTRIBUTING.md). New skills get the next `W#` number and a row in the table above.
