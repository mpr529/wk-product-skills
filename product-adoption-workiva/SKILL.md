---
name: product-adoption-workiva
description: "Measures and improves product adoption at Workiva using five behavioral dimensions: Activation, Engagement, Usage, Revenue Attribution, and Retention/Decay. Use when defining adoption success criteria in Opportunity Proposals or Product Briefs, reviewing at-risk accounts with CPX, instrumenting new module launches, or reporting adoption health to leadership. This framework is the product behavior layer that feeds into CPX's account health score — not a replacement for it."
---

# Product Adoption at Workiva

## Context

Workiva is an enterprise B2B SaaS company in the financial reporting and compliance space. Product adoption here is fundamentally different from B2C or PLG models:

- **The buyer is not the user.** Procurement decisions happen in Sales; adoption happens in finance, accounting, and compliance teams.
- **Adoption is post-sale, not post-signup.** The journey begins at provisioning, not account creation.
- **Paid module entitlement creates a unique signal.** Customers own access to features they may not use — making usage vs. entitlement a first-class metric.
- **This framework is the product behavior layer.** It surfaces the behavioral signals that feed into CPX's account health score. It does not replace or compete with that score.

**Process integration:** These metrics belong in Product Briefs and Opportunity Proposals as adoption success criteria, tracked in Productboard, and reviewed with CPX, Sales, and PMO partners.

**Note on framework ordering:** The five dimensions reflect implementation sequencing — the logical order in which adoption unfolds for a customer. For prioritization of diagnostic effort, Retention/Decay signals are the highest-stakes (they predict renewal), but Activation and Engagement are the levers most in product's control.

---

## When This Skill Activates

An agent uses this skill when:
- Writing adoption success criteria for an Opportunity Proposal or Product Brief
- Defining instrumentation requirements for a new module or feature
- Reviewing at-risk account signals with CPX or Sales
- Building or reviewing an adoption dashboard
- Deciding what to measure to justify an initiative's impact
- Framing a Productboard metric for roadmap prioritization

---

## The Five Dimensions

### 1. Activation

**Definition:** The first measurable product action that indicates a customer has crossed the threshold from provisioned to value-seeking.

**The core question:** Has the customer taken the action most predictive of long-term retention?

Activation is not login. It is the specific event — different for each product or module — that correlates most strongly with continued engagement. Define it precisely before instrumenting it.

**Sub-metrics:**
- **Primary activation event** — The single most predictive action (defined per product/module; see template below)
- **Time to first value (T2FV)** — Days from provisioning to activation event; set a target threshold (e.g., ≤30 days)
- **Activation rate by cohort** — % of provisioned accounts that activate within the target window; cohort by contract start date, module purchase date, or onboarding program participation

**Common mistakes:**
- Defining activation as account creation or first login (too shallow — these don't predict retention)
- Using a single activation definition across all modules (activation looks different for SEC reporting vs. ESG vs. Controls)
- Not tracking activation rate by cohort (you can't see if onboarding investments are working)

---

### 2. Engagement

**Definition:** The frequency, volume, and workflow completeness that answers: is the product becoming essential to this customer's workflow?

**The core question:** Are users returning by habit, or only when they have to?

Engagement distinguishes customers who are embedded in the product from those who use it reluctantly or episodically. For Workiva, "essential" often means the product sits in the critical path of a recurring business process (quarterly close, annual reporting, audit).

**Sub-metrics:**
- **Frequency** — Active days per week or active users per week per account; benchmark against reporting cycle cadence (weekly for operational products, monthly/quarterly for cycle-driven ones)
- **Stickiness ratio** — WAU ÷ MAU per account; higher ratio = more habitual use; a declining ratio is an early decay signal
- **Workflow completeness** — % of users who complete the core workflow end-to-end (e.g., data connection → transformation → review → publish); incomplete workflows indicate friction or shallow adoption

**Note:** Engagement benchmarks should be calibrated to the product's natural usage cadence. A quarterly reporting tool with strong WAU during close periods but low WAU off-cycle is healthy — not at risk.

---

### 3. Usage

**Definition:** The breadth and depth of feature adoption, measuring whether customers are using the features that deliver the most value across the platform.

**The core question:** Are customers getting value from the capabilities they're paying for — or staying in the shallow end?

Usage has two dimensions that must be tracked separately:

- **Breadth** — % of entitled features with active use; measures platform stickiness and identifies whitespace where value isn't being realized
- **Depth** — % of core capability exercised within each active feature; a customer can "use" a feature without ever completing its highest-value workflow
- **Power feature adoption** — Adoption rate of the specific features with the highest observed correlation to retention and expansion; these are the features worth investing onboarding and enablement resources in

**On "power features":** These should be identified empirically (correlation between feature adoption and renewal/expansion rates) and revisited annually. Assumptions about which features are most valuable often diverge from behavioral data.

---

### 4. Revenue Attribution

**Definition:** Usage versus entitlement for paid modules — measuring whether customers are extracting value proportional to their investment.

**The core question:** Are customers using what they're paying for, and are we capturing credit for the usage they do have?

This dimension is specific to Workiva's modular pricing model. It surfaces two distinct risks:
- **Underutilization risk:** Customers with low usage vs. entitlement are at churn risk and may not renew paid modules
- **Expansion opportunity:** Customers approaching or exceeding entitlement ceilings are candidates for upsell

**Sub-metrics:**
- **Usage vs. entitlement ratio** — Per paid module, per account; flag accounts below a threshold (e.g., <40% utilization at 60 days post-purchase) for CPX intervention
- **Time-to-activation of new modules** — How long after purchase before the first activation event; a long lag is a leading indicator of at-risk revenue
- **White space** — Entitled but unused capacity; input for Sales and CPX on renewal and expansion conversations; input for PM on where to invest onboarding improvements

**Cross-functional note:** Revenue Attribution signals are the most directly actionable for Sales and CPX. Share this dimension's output in a format they can act on — not just as product analytics.

---

### 5. Retention / Expansion / Decay

**Definition:** Behavioral signals that predict renewal, expansion, or churn.

**The core question:** Based on what we can see in the product today, what will this customer do at renewal?

This dimension has three signal clusters, each requiring different cross-functional responses:

**Retention signals** — Predict renewal
- Habit formation: sustained engagement across multiple reporting cycles
- Workflow completeness trending upward over time
- Stickiness ratio stable or improving
- Power feature adoption present

**Expansion signals** — Predict upsell or cross-sell
- Usage breadth approaching entitlement ceiling
- Power feature adoption saturating (customers have extracted maximum value and are ready for adjacent capabilities)
- New user roles appearing in the account (e.g., non-finance users adopting a previously finance-only product)
- Multi-module adoption patterns (module A adoption predicting readiness for module B)

**Decay signals** — Predict churn or non-renewal
- Declining stickiness ratio (WAU/MAU trending down over 60+ days)
- Workflow abandonment (users starting but not completing core workflows)
- Engagement dropping outside of contractual or compliance deadlines (purely obligation-driven use)
- Support ticket spikes without resolution correlation
- Key user departure without account-level reactivation

**Cross-functional note:** Decay signals are the highest-priority input for CPX escalation. Establish a shared threshold with CPX at which a decay signal triggers a customer success motion — before renewal conversations begin.

---

## Decision Tree: Which Dimension to Diagnose First

```
ACCOUNT REVIEW REQUEST
│
├─ Is this a renewal conversation? ──────YES──→ START WITH Retention/Decay signals
│  NO ↓                                         (What does the behavioral data predict?)
│
├─ Is this a new module purchase? ───────YES──→ START WITH Activation + Revenue Attribution
│  NO ↓                                         (Did they activate? Are they on track?)
│
├─ Is usage declining? ──────────────────YES──→ START WITH Engagement stickiness ratio
│  NO ↓                                         (Is this decay or normal cycle pattern?)
│
├─ Is this a new launch review? ─────────YES──→ START WITH Activation rate by cohort
│  NO ↓                                         (Are new customers reaching first value?)
│
├─ Is this a roadmap prioritization? ────YES──→ START WITH Usage breadth + depth
│  NO ↓                                         (Where is value unrealized? What to build?)
│
└─ GENERAL HEALTH REVIEW
   Walk all five dimensions in order
   Flag any dimension below threshold
   Route findings to appropriate partner (CPX, Sales, PMO)
```

---

## Action Templates

### Template 1: Activation Event Definition (per product/module)

Use this when instrumenting a new module or auditing an existing one's adoption definition.

```markdown
# Activation Event Definition: [Module/Product Name]

## Primary Activation Event
**Event name:** [specific action, e.g., "first published report"]
**Why this event:** [why it predicts retention more than login or setup]
**Data source:** [where this event is tracked today]

## Target Threshold
**Time to first value:** ≤ [X] days from provisioning
**Activation rate target:** ≥ [X]% of provisioned accounts within threshold

## Cohort Dimensions
Segment activation rate by:
- [ ] Contract start date cohort
- [ ] Module purchase date cohort
- [ ] Onboarding program participation (yes/no)
- [ ] Customer segment (size, vertical, region)

## What Activation Is NOT for This Module
[Explicitly exclude shallow events that don't predict retention, e.g., "first login" or "profile setup"]

## Owner
- Instrumentation: [Engineering/Analytics]
- Monitoring: [PM]
- Intervention at risk: [CPX]
```

---

### Template 2: Adoption Success Criteria (for Opportunity Proposals and Product Briefs)

Use this section in every Opportunity Proposal and Product Brief to define how adoption will be measured and what success looks like.

```markdown
## Adoption Success Criteria

### Activation
- **Activation event:** [specific action]
- **Target T2FV:** ≤ [X] days from provisioning
- **Target activation rate:** ≥ [X]% within [Y] days (measured at [Z] months post-launch)

### Engagement
- **Frequency benchmark:** [X] active days/week during [cycle period]
- **Stickiness target:** WAU/MAU ≥ [X] for accounts in active use
- **Workflow completion target:** ≥ [X]% of active users completing end-to-end workflow

### Usage
- **Breadth target:** ≥ [X]% of entitled features with active use at [Y] months
- **Power feature target:** [specific feature] adopted by ≥ [X]% of activated accounts
- **Depth target:** [specific capability milestone] completed by ≥ [X]% of feature users

### Revenue Attribution
- **Utilization floor:** ≥ [X]% usage vs. entitlement at [Y] days post-purchase
- **T2A target for this module:** ≤ [X] days

### Retention/Decay
- **Success signal at [X] months:** [describe expected retention/expansion pattern]
- **Decay threshold for CPX escalation:** [specific signal + threshold]

### Measurement Plan
- **Instrumentation owner:** [name/team]
- **Dashboard:** [Productboard metric / analytics tool link]
- **Review cadence with CPX:** [monthly/quarterly]
- **Leading review checkpoint:** [X] days post-launch
```

---

### Template 3: Adoption Signal Review (for CPX/Sales partnership)

Use in monthly or quarterly adoption reviews with CPX and Sales.

```markdown
# Adoption Signal Review: [Account Name or Segment]
**Period:** [date range]
**Prepared by:** [PM name]
**Audience:** CPX, Sales

## Activation Health
- Accounts provisioned this period: [X]
- Activated within target window: [X]% (target: ≥[Y]%)
- At-risk (provisioned but not activated): [X accounts] — recommended CPX action: [outreach / onboarding session]

## Engagement Health
- Accounts with declining stickiness (WAU/MAU): [X]
- Accounts with <[X]% workflow completion: [X]
- Notable pattern: [any cycle-driven context to flag]

## Usage Health
- Accounts below breadth threshold: [X] — white space opportunity: [describe]
- Power feature adoption rate: [X]% (target: ≥[Y]%)

## Revenue Attribution Flags
- Accounts <[X]% utilization at [Y] days post-purchase: [list]
- Accounts approaching entitlement ceiling: [list] — expansion conversation candidates

## Decay Signals
| Account | Signal | Severity | Recommended Action |
|---------|--------|----------|--------------------|
| [name]  | [signal] | High/Med | [CPX escalation / PM investigation] |

## Product Observations
[Any patterns in the data that suggest a product or onboarding investment — not a CS intervention — is the right response]
```

---

## Quick Reference

### Adoption Metrics Checklist: New Module Launch

**Before launch:**
- [ ] Primary activation event defined and instrumented
- [ ] T2FV target set
- [ ] Engagement benchmarks calibrated to product's natural usage cadence
- [ ] Power features identified (or hypothesis formed for post-launch validation)
- [ ] Adoption success criteria written into the Product Brief
- [ ] Dashboard set up in analytics tooling
- [ ] CPX aligned on decay signal thresholds and escalation triggers

**At 30 days:**
- [ ] Activation rate vs. target
- [ ] T2FV distribution (are early adopters activating quickly?)
- [ ] Any instrumentation gaps discovered?

**At 90 days:**
- [ ] Cohort activation rates by segment
- [ ] Early engagement stickiness signal
- [ ] Revenue attribution health (utilization vs. entitlement)
- [ ] First decay signals — any accounts to flag to CPX?

**At 6 months:**
- [ ] Retention signal present?
- [ ] Power feature adoption emerging?
- [ ] Any expansion candidates identified for Sales?
- [ ] Framework retrospective: was the activation event the right definition?

---

### Adoption Signal Routing

| Signal | Who Acts | How |
|--------|----------|-----|
| Low activation rate (cohort-level) | PM | Investigate onboarding friction; consider product fix |
| Individual account not activating | CPX | Customer outreach / onboarding session |
| Declining stickiness | CPX + PM | Triage: product issue vs. CS issue |
| Low utilization vs. entitlement | CPX + Sales | Proactive value realization conversation |
| Approaching entitlement ceiling | Sales | Expansion conversation |
| Decay signals 90+ days pre-renewal | CPX | Escalated account plan |
| Decay signals <30 days pre-renewal | CPX + Sales | Executive escalation |

---

## Common Pitfalls

### Defining activation as login
Login tells you someone showed up, not that they extracted value. Define the event that predicts retention — it's almost always the completion of a meaningful workflow step, not authentication.

### Using one activation definition across all modules
The aha moment for SEC reporting is different from the aha moment for ESG or Controls. Each module needs its own definition, validated against retention data.

### Ignoring usage cadence when reading engagement
A quarterly reporting tool will always show low WAU in off-cycle months. Flagging this as decay is a false alarm. Calibrate engagement benchmarks to the product's natural rhythm before alarming on them.

### Treating Revenue Attribution as purely a Sales metric
Usage vs. entitlement is also the most actionable signal for where to invest onboarding and enablement. Low utilization is a product problem before it becomes a commercial problem.

### Conflating decay signals with churn prediction
Decay signals are inputs to a conversation, not a forecast. A stickiness ratio decline combined with an executive departure in the account requires CPX investigation — not an automatic churn call.

### Building this framework in isolation from CPX
These metrics become most valuable when CPX and PM agree on thresholds, routing, and escalation protocols in advance. Define the contract with CPX before the data exists, not after an at-risk account surfaces.

---

## Related Skills

- **metrics-frameworks** — North Star and AARRR baseline; use to understand the broader metrics landscape this framework sits within
- **exp-driven-dev** — For A/B testing onboarding changes designed to improve activation rate or workflow completion
- **user-feedback-system** — Pair behavioral signals (this framework) with qualitative signals (interviews, surveys) for a complete picture
- **stakeholder-craft** — For aligning CPX, Sales, and PMO on adoption definitions and thresholds
- **exec-comms** — For reporting adoption health to leadership in a format that drives decisions

---

## Guiding Principles

> "Adoption is not a post-launch metric. It's a design constraint. Define what success looks like before you write a line of code."

> "The product behavior layer and the account health score serve different masters — PM uses behavior to improve the product; CPX uses health to manage the customer. Both need the data. Neither should own the other's definition."

> "A customer who uses the product only when legally required to is not an adopted customer. They are a liability at renewal."

> "Activation rate is a report card on onboarding. If it's low, the product shipped but the value didn't."
