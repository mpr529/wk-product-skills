---
name: data-classification-workiva
description: "Use when a PM describes data concepts that need to be classified into Workiva's three structured data categories — Catalog, Activity, or Data Hub (Value Store). Activates when a data idea mixes concerns across categories and needs to be separated, when scoping a new data type for the platform, or when deciding how proposed data fits into the Evergreen architecture."
---

# Data Classification — Workiva

## Context

Workiva's structured data platform rests on three fundamental categories. Every piece of governed data falls into exactly one:

| Category | One-liner | Time behavior |
|----------|-----------|---------------|
| **Catalog** | What exists and is governed | Always current, maintained continuously |
| **Activity** | Work performed over time | Time-bound, has start and end |
| **Data Hub** | Facts produced by work | Continuously changing as work produces values |

When a PM describes a new data concept, it often spans two or three of these categories. The skill's job is to **decompose the idea into its constituent parts** and classify each part, not force the whole concept into one bucket.

---

## When This Skill Activates

An agent uses this skill when:
- A PM describes a new data concept and needs to know where it belongs in the platform
- A data idea mixes structural definitions, work execution, and measured values together
- A PM asks "is this Catalog, Activity, or Data Hub?"
- A team is scoping a new domain (controls, metrics, accounts) for the Evergreen platform
- A PM is writing an Opportunity Proposal or Product Brief that introduces new structured data
- Someone needs to understand the boundaries between Catalog, Activity, and Data Hub

---

## Core Frameworks

### 1. Catalog — "What exists and is governed"

Evergreen definitions that describe the current state of the business. Catalog data is maintainable and repeatable across activity cycles; it defines meaning, not results.

**Characteristics:**
- Always current — not tied to a time period
- Maintained continuously, never "completed"
- Updated when the business changes (new accounts, entities, controls added)
- Represents structural definitions the business relies on period over period

**Sub-categories:**

| Sub-category | What it is | Examples |
|-------------|------------|---------|
| **Frameworks** | External taxonomies and regulatory structures adopted by the organization | COSO, SOX, ISSB, ESRS, IFRS, GRI, NIST SP 800-53 |
| **Domain Data** | Governed domain definitions the organization creates and enforces | Controls, Risks, Metrics, IROs, Accounts, Policies, Procedures |
| **Business Context** | Shared organizational axes used to slice and contextualize facts | Entities, Locations, Departments, Facilities, Systems |

**Key capabilities:** Versioning, hierarchy/relationships, cross-framework mapping, snapshot capability, change history, extensibility (standard + custom attributes).

---

### 2. Activity — "Work performed over time"

Time-bound, fit-for-purpose work executed against Catalog definitions. If Catalog answers "what is this?", Activity answers "what did we do?"

**Characteristics:**
- Always time-bound with a defined start and end
- Runs on a recurring schedule or one-off basis
- Scoped to specific Catalog items
- Contains workflow, phasing, and milestones

**Sub-categories:**

| Sub-category | What it is | Examples |
|-------------|------------|---------|
| **Projects** | Scoped, periodic containers for work efforts | SOX audit cycle, statutory close, materiality assessment |
| **Business Engagements** | Ad-hoc or cadenced interactions | Control self-assessments, evidence requests, remediation acknowledgements |

**Key capabilities:** Scope definition, roll-forward from prior periods, assignments, phasing/milestones, archival with referenceability.

**Architectural boundary:** Activities reference Catalog item **snapshots**, not live Catalog data. This separation enables maintenance, auditability, and reuse.

---

### 3. Data Hub (Value Store) — "Facts produced by work"

The governed persistence layer for quantitative and qualitative facts, their dimensional context, derivations, and lineage. Activities collect values; Data Hub stores them with traceability.

**Characteristics:**
- Values are collected through Activity
- Continuously changing as work produces and modifies values
- Calculation-enabled — derives new facts from base facts
- Maintains full lineage for traceability

**Sub-categories:**

| Sub-category | What it is | Examples |
|-------------|------------|---------|
| **Facts** | Quantitative and qualitative values with metadata (units, precision, period) | Test results, risk scores, GHG emissions, GL balances |
| **Dimensional Context** | Tagging of facts against Catalog business context | Entity, location, scope, period, methodology |
| **Calculations** | Derived facts via rollups, formulas, algorithms | Total revenue by hierarchy rollup, aggregated emission factors |
| **Lineage** | Source systems, collection method, transformations | Source → collection → calculation → reported value |

**Key characteristics:** Immutable ledger with adjustments, self-sufficient downstream (consuming systems capture enough context to operate independently).

---

### 4. How the Three Categories Interact

```
Catalog ──bootstraps scope──▶ Activity ──collects values──▶ Data Hub
   ▲                              │                            │
   └──── feedback (new items) ────┘                            │
   │                                                           │
   └──── projects dimensional context ─────────────────────────┘
```

- **Catalog → Activity:** Catalog bootstraps Activity scope (which controls to test, which accounts to reconcile)
- **Activity → Catalog:** Activity feeds Catalog updates (new controls identified, account additions)
- **Activity → Data Hub:** Activity is the mechanism by which values are collected and managed
- **Catalog → Data Hub:** Catalog projects taxonomy and dimensional context onto facts
- **Data Hub → Reporting:** Facts and calculations surface into reports
- **Catalog → Reporting:** Catalog provides semantic context that makes reports meaningful

---

## Decision Trees

### Primary Classification Decision Tree

Work through these questions in order for each distinct data concept:

**Q1: Who decides what fields and structure this data has?**

| Answer | Implication |
|--------|-------------|
| Platform team builds the schema | Platform-defined → go to Q2 |
| Users configure it or external systems define it | User-schema → likely Data Hub, go to Q3 |

**Q2: Is this data tied to a specific time period or cycle?**

| Answer | Implication |
|--------|-------------|
| No — maintained continuously, updated when the business changes | Slow-changing → **Catalog path**, go to Q4a |
| Yes — time-bound, recurring, has start/end | Periodic → **Activity path**, go to Q4b |

**Q3: Could platform processes run without this data?**

| Answer | Implication |
|--------|-------------|
| Yes — processes are defined elsewhere; this data is collected or analyzed | **Data Hub** — it's a value collected or computed through Activity |
| No — this is foundational to how things work | Reconsider as Catalog — go back to Q2 |

**Q4a (Catalog path): Is this a thing we manage, or ongoing work?**

| Answer | Implication |
|--------|-------------|
| A thing we manage — definition, policy, org unit | **Catalog** — classify sub-category below |
| Ongoing work that isn't really time-boxed | Reconsider as Activity — go back to Q2 |

**Q4b (Activity path): Is this organizing work, or the outputs of work?**

| Answer | Implication |
|--------|-------------|
| Organizing — scope, assignments, timeline, status | **Activity** — classify sub-category below |
| Outputs — responses, evidence, scores, results | **Data Hub** — the output is a fact collected through Activity |

### Sub-Category Classification

**If Catalog — what kind?**

| Question | If yes → |
|----------|----------|
| Is it an external standard or regulation? | **Framework** (COSO, SOX, ISSB, ESRS) |
| Is it a Workiva-defined concept the org creates and governs? | **Domain Data** (Controls, Risks, Metrics, Accounts) |
| Is it a shared organizational axis used to slice other data? | **Business Context** (Entities, Locations, Departments) |

**If Activity — what kind?**

| Question | If yes → |
|----------|----------|
| Scoped periodic effort with defined start/end, phases, milestones? | **Project** (audit cycle, reporting period, close) |
| Ad-hoc or cadenced interaction/engagement? | **Business Engagement** (self-assessment, evidence request) |

**If Data Hub — what kind?**

| Question | If yes → |
|----------|----------|
| A quantitative or qualitative value with metadata (units, precision, period)? | **Fact** — either Edge (raw collected) or Derived (calculated from other facts) |
| A tag linking a fact to a Catalog dimension (entity, location, scope, period)? | **Dimensional Context** |
| A rollup, formula, or algorithm that produces new facts from existing ones? | **Calculation** |
| A record of source system, collection method, or transformation chain? | **Lineage** |

---

### Splitting Mixed Concepts

When a PM describes a data idea, it frequently contains elements from multiple categories. Use this decomposition approach:

**Step 1: List every noun and action the PM mentioned.**

**Step 2: For each, ask the classification questions above.**

**Step 3: Group the results by category.**

**Example — "We need to track controls and their test results each quarter":**

| Concept | Classification | Reasoning |
|---------|---------------|-----------|
| Control (the definition — name, description, owner, type) | Catalog / Domain Data | Maintained continuously, not time-bound |
| Quarterly testing cycle (scope, timeline, assignments) | Activity / Project | Time-bound, recurring, organizes work |
| Test results (pass/fail, evidence, scores) | Data Hub / Facts | Outputs of work performed during the Activity |

**Step 4: Present each bucket back to the PM with the boundary rationale.**

---

## Action Templates

### Data Classification Worksheet

Use this template when helping a PM classify their data concept:

```markdown
## Data Classification — [Concept Name]

### Raw Description
[PM's original description of the data concept]

### Decomposed Concepts

| # | Concept | Category | Sub-category | Reasoning |
|---|---------|----------|-------------|-----------|
| 1 | [concept] | Catalog / Activity / Data Hub | [sub-category] | [why this classification] |
| 2 | [concept] | Catalog / Activity / Data Hub | [sub-category] | [why this classification] |
| 3 | [concept] | Catalog / Activity / Data Hub | [sub-category] | [why this classification] |

### Interactions Between Concepts
- Concept 1 (Catalog) bootstraps scope for Concept 2 (Activity)
- Concept 2 (Activity) collects Concept 3 (Data Hub) values
- [other interactions]

### Open Questions
- [anything ambiguous or needing further discussion]
```

---

## Quick Reference

### One-Question Sort

> **"Does it change because the business changed, because a cycle ended, or because someone collected a value?"**

| Trigger for change | Category |
|-------------------|----------|
| Business changed (new entity, updated policy) | **Catalog** |
| Cycle ended or work was performed | **Activity** |
| Someone collected, computed, or attested a value | **Data Hub** |

### Common Data Types by Category

| Catalog | Activity | Data Hub |
|---------|----------|----------|
| Controls | SOX audit cycle | Test results |
| Risks | Control self-assessment | Risk scores |
| Metrics | Metric collection program | Collected metric values |
| Accounts | Period close | GL balances |
| Entities | Evidence requests | Assessment responses |
| Policies | Materiality assessment | Calculated emissions |
| Frameworks (COSO, ISSB) | Remediation campaigns | Rollup computations |
| Locations, Departments | Reporting projects | Dimensional fact tags |

### Snapshot Rule

Activities reference Catalog **snapshots** — point-in-time copies. This means:
- When a control definition changes in Catalog, existing Activities that already captured a snapshot are not affected
- New Activities pick up the current Catalog state
- Data Hub systems consuming snapshots must be self-sufficient — no querying Catalog at calculation time

---

## Common Pitfalls

### 1. Forcing a mixed concept into one category
**Symptom:** "Our control testing feature is a Catalog thing."
**Reality:** Control testing contains Catalog (the control definition), Activity (the testing cycle), and Data Hub (the test results). Decompose first.

### 2. Confusing Activity outputs with Activity itself
**Symptom:** Classifying test results, scores, or collected evidence as Activity.
**Reality:** The organizing work (scope, timeline, assignments) is Activity. The outputs (responses, scores, evidence, results) are Data Hub facts. Use Q4b to distinguish.

### 3. Treating time-bound data as Catalog
**Symptom:** "This metric definition includes the Q3 2025 value."
**Reality:** The metric definition is Catalog. The Q3 2025 value is Data Hub, collected through an Activity. Split them.

### 4. Treating Catalog as a one-time setup
**Symptom:** "We'll create the controls once and then focus on testing."
**Reality:** Catalog is maintained continuously. Controls get updated, added, retired. Activity may surface Catalog changes (new controls identified during testing).

### 5. Ignoring the feedback loop
**Symptom:** Only modeling Catalog → Activity, not Activity → Catalog.
**Reality:** Activities keep Catalog current. A SOX testing cycle may identify new controls, update risk ratings, or retire obsolete procedures. Model this feedback.

### 6. Skipping sub-category classification
**Symptom:** "It's Catalog" without specifying Framework vs. Domain Data vs. Business Context.
**Reality:** Sub-categories determine architectural treatment. Business Context is shared across domains and managed at the org level. Domain Data is solution-specific. Frameworks are external and versioned differently.

---

## Domain Examples

### GRC

| Concept | Category | Sub-category |
|---------|----------|-------------|
| Control definition | Catalog | Domain Data |
| Risk definition | Catalog | Domain Data |
| COSO ICIF framework | Catalog | Framework |
| Location, System, Department | Catalog | Business Context |
| SOX audit cycle | Activity | Project |
| Control self-assessment | Activity | Business Engagement |
| Test results, risk scores | Data Hub | Facts |

### Sustainability

| Concept | Category | Sub-category |
|---------|----------|-------------|
| Metric definition, IRO | Catalog | Domain Data |
| ISSB/IFRS S1-S2, ESRS, GRI | Catalog | Framework |
| Facility, Location | Catalog | Business Context |
| Materiality assessment | Activity | Project |
| Facility data submission | Activity | Business Engagement |
| Collected emissions, calculated GHG | Data Hub | Facts |

### Financial Reporting

| Concept | Category | Sub-category |
|---------|----------|-------------|
| Chart of Accounts, Account definitions | Catalog | Domain Data |
| US GAAP, IFRS | Catalog | Framework |
| Legal Entity | Catalog | Business Context |
| Period close, XBRL filing | Activity | Project |
| Reconciliation review | Activity | Business Engagement |
| Trial balance facts, GL balances | Data Hub | Facts |

---

## Related Skills

| Skill | Connection |
|-------|-----------|
| **W3 — [opportunity-proposal-workiva](../opportunity-proposal-workiva/SKILL.md)** | When an OP introduces new structured data, use this skill to classify it before writing the Product Discovery section |
| **W2 — [product-brief-workiva](../product-brief-workiva/SKILL.md)** | The Product Brief's technical scope should reflect the classification — Catalog features, Activity features, and Data Hub features often have different engineering teams and timelines |
| **W4 — [product-discovery-workiva](../product-discovery-workiva/SKILL.md)** | Discovery research often surfaces data concepts that need classification before they can be scoped into a solution |
