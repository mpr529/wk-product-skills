---
name: wk-product-brief
description: Guides PMs through writing a complete, high-quality Workiva Product Brief — from problem statement through approvals. Use when starting, drafting, reviewing, or pressure-testing any section of a Product Brief. Applies Workiva-specific process conventions including JTBD problem framing, GSM metrics, KPR standards, the Amplitude tracking plan template, and the Pre-EAP → EAP → Beta → LA → GA launch milestone framework.
---

# Workiva Product Brief

## Context

A Product Brief is the plan of record for what a team is building and why. It is not a requirements spec, a UX design document, or a strategy document — it is the connective tissue between those artifacts. A well-written Product Brief gives every person on the project team — PM, Engineering, UX, UXR, PMO — a shared understanding of the problem, the solution boundaries, how success will be measured, and what needs to happen to ship.

**Product Briefs live downstream of Opportunity Proposals.** An Opportunity Proposal makes the case for funding an initiative. A Product Brief describes how that initiative will be executed. The Objective field in Measuring Success is the explicit handshake between the two documents.

**Prototypes change what belongs here.** As prototyping capability improves, sections that can be expressed more clearly in Figma or a working prototype should be. The Product Brief documents what a prototype cannot: constraints, non-functional requirements, edge cases, instrumentation, and decisions that need a written record.

---

## When This Skill Activates

Agents use this skill when:
- A PM is starting a new Product Brief and needs structure
- Any individual section of a Product Brief is being drafted or reviewed
- A PM asks to pressure-test a problem statement, GSM metric, or KPR
- The team needs to confirm whether a section is complete enough to move to the next document status
- A reviewer is preparing feedback on a Product Brief

---

## Document Header Fields

These fields appear at the top of every Product Brief. They are metadata, not content — but they carry real operational weight.

**Project Name** — The name of the initiative as it appears in Productboard.

**Product Owner** — The PM accountable for this document. One name. Not a team.

**Document Status** — The current state of the brief. Use exactly one of:
- `Early Draft` — Structure exists, content is incomplete; not ready for feedback
- `Seeking Feedback` — Ready for reviewers; PM is actively requesting input
- `In Development` — Approved and in active build
- `In Launch` — Milestone execution underway
- `GA` — Generally Available; brief is the historical record

Status is not a formality. Reviewers use it to calibrate how much rigor to apply. A document in `Seeking Feedback` gets a different level of engagement than one `In Development`.

---

## Section 1: Goal

**What it is:** A plain-language description of what the team is building, why it's being built, and why now.

**Who reads it first:** Everyone. This is the orientation paragraph that sets context before any details. Write it for a smart colleague who has no prior context on this initiative.

**What good looks like:**
- Three questions answered in plain language: What are we building? Why does it matter? Why are we doing it now?
- No jargon, no acronyms without definition, no strategy-speak
- Short enough to read in 30 seconds

**What to avoid:**
- Don't restate the problem (that belongs in Section 2)
- Don't list features (that belongs in KPRs)
- Don't explain the business case in detail (that belongs in the Opportunity Proposal)

---

## Section 2: Problem and Solution

This is the most important section of the Product Brief. Everything else — the metrics, the requirements, the launch plan — flows from a clearly defined problem and a precisely scoped solution.

**The two parts must be written as a pair, not independently.** Read them aloud together. If they don't flow as a single thought, rewrite until they do. This is the quality test for this section.

---

### Problem Statement

**Format:**

> For [Job Executor], significant unmet needs exist in the core functional job of [job]. Specifically, when attempting to [job step] they consistently struggle to [desired outcome(s)]. These challenges frequently lead to [pain point 1], [pain point 2], [pain point 3].

**What each element means:**
- **Job Executor** — The specific persona experiencing the problem. Not a broad role ("finance users") — a specific person with a specific job ("Sustainability Managers responsible for ESG disclosure")
- **Core functional job** — The higher-order job this person is trying to get done. JTBD language: what they're trying to accomplish in their work life, not what they're trying to do in the product
- **Job step** — The specific moment in that job where the struggle happens. Be precise — this scopes the solution space
- **Desired outcome(s)** — What success looks like from the user's perspective at that job step
- **Pain points** — The real consequences of the struggle. Ground these in evidence: customer interviews, support tickets, CPX feedback, usage data. Three pain points is the target — enough to be credible, not so many that the problem feels unfocused

**Quality criteria:**
- Is the Job Executor specific enough that you could name a real customer who fits?
- Is the pain evidence-based, not assumed?
- Could a reader summarize the problem accurately after one read?

**Strong example:**

> For Sustainability Managers, significant unmet needs exist in ensuring reports align with the latest ESG frameworks. Specifically, when tagging metrics, they struggle to confirm whether their data is current and compliant. These challenges frequently lead to compliance risk, manual rework, and reduced trust in reported data.

---

### Solution Summary

**Format:** One to two sentences describing how the team plans to address the problem and why this approach helps the user achieve their desired outcome.

**What good looks like:**
- Names the specific product area or capability being introduced or changed
- Connects directly to the problem: reads as "therefore, we are doing X"
- Ends with the user outcome — what the user can now do that they couldn't before
- Plain language, no feature or technical jargon

**Quality test:** Read the Problem Statement and Solution Summary aloud as a single paragraph. If they flow naturally as one thought, the pair is working. If there's a logical gap — if the solution doesn't feel like a direct response to the problem — rewrite the solution (or reconsider whether the problem statement is scoped correctly).

**Strong example (paired with problem statement above):**

> Introduce a framework versioning indicator within Sustainability Explorer that alerts users when metrics are tagged to outdated frameworks, allowing them to confidently update and publish compliant reports.

**Why this pair works:** The problem names who struggles, where, and with what consequences. The solution names exactly what's being built, where it lives in the product, and what the user can do as a result. No gap between them.

---

## Section 3: Measuring Success

**Framework: GSM (Goal → Signal → Metric)**

GSM is the structure for connecting an outcome you want to achieve (Goal) to observable user behavior (Signal) to a specific, measurable data point (Metric). The fourth field, Target Range, defines what movement looks like in practice.

**Objective first:** Before writing GSM triplets, state the Objective — the connection back to the Opportunity Proposal and the Company OKR or Key Effort this initiative is aligned to. This is the handshake between planning and execution.

> **Objective:** [Initiative name], aligned to [OKR or Key Effort]. *(Link to Opportunity Proposal)*

---

### The GSM Fields

**Goal** — The outcome you want. Written as a specific, user-facing improvement, not a feature delivery statement.
- Weak: "Ship framework versioning"
- Strong: "Reduce compliance errors caused by outdated framework tagging"

**Signal** — The user behavior that, if observed, indicates the Goal is being achieved. This is what you'd look for in Amplitude to know things are working.
- Weak: "Users engage with the versioning indicator"
- Strong: "Users who see an outdated framework alert take corrective action within the same session"

**Metric** — The specific, quantifiable measure that captures the Signal. Name the Amplitude event or chart type wherever possible.
- Weak: "Engagement with versioning feature"
- Strong: "% of users who trigger `framework_version_alert_viewed` and subsequently complete `metric_retagged` within the same session"

**Target Range** — The expected movement, defined before launch. Use this structure:
- **Baseline:** What is the current state? (If no baseline exists, the first 30 days post-launch become the baseline — state this explicitly)
- **Direction:** Increase or decrease?
- **Magnitude:** By how much? A specific number or percentage, not "improve significantly"
- **Timeframe:** By when? Tie this to a launch milestone — e.g., "at 90 days post-GA"

---

### How Many GSM Triplets

**Target: 1 primary + 2–3 supporting + optional guardrails**

- **Primary metric** — The single most important measure of whether this initiative worked. If you can only look at one number, this is it. It should be a leading indicator of user value, not a lagging indicator of business outcome.
- **Supporting metrics** — 2–3 metrics that validate the primary is moving for the right reasons. These catch false positives (a primary metric that improves due to a confounding factor) and add texture.
- **Guardrail metrics (optional)** — Metrics that must not degrade. Use these when the initiative could inadvertently harm adjacent behaviors. Name the threshold, not just the metric.

A Product Brief with more than 5–6 total metrics is tracking too much. Beyond that threshold, you have a dashboard problem, not a success definition.

---

### Product Adoption Integration *(Forward-looking)*

Once the Product Adoption framework is established and socialized at Workiva, each GSM metric should be mapped to its adoption dimension: Activation, Engagement, Usage, Revenue Attribution, or Retention/Decay. This mapping connects Product Brief success criteria to the broader account health signal used by CPX.

For now, note which GSM metrics are **leading indicators** (they predict future outcomes) vs. **lagging indicators** (they measure past results). Leading indicators belong in the Primary and Supporting slots. Lagging indicators (revenue impact, renewal rate) are context, not success criteria for a Product Brief.

*See: [product-adoption-workiva](../product-adoption-workiva/SKILL.md)*

---

## Section 4: User Stories *(Optional)*

**Use this section when:** The initiative is new or involves cross-team coordination where unstated assumptions could lead to missed requirements. Skip it when a prototype or Figma file communicates scope more clearly than a list of stories would.

**Format:** One sentence per story:
> "As a [persona], I need to [do something], so that [outcome]."

**Prioritization:** Organize stories into two groups:
- **In scope** — stories the team is committing to address
- **Out of scope** — explicit exclusions, including future use cases the team has considered and deliberately deferred

The out-of-scope list is as important as the in-scope list. It prevents scope creep and gives the team permission to say no to requests that aren't in the brief.

**Ownership:**
- PM owns the problem definition and prioritization of stories
- UX owns the flows and interactions in Figma or the prototype
- PMs should not write step-by-step UX instructions in this section — a list of stories is the right level of detail

**Link:** Always link to the associated Figma file or prototype. Stories without a design reference are incomplete.

---

## Section 5: Key Product Requirements (KPRs)

KPRs are the plan of record for the solution. They draw the perimeter of the solution space — what's in scope, what's out, and what rules must be respected.

**When to write them:** Document requirements that cannot be expressed in a prototype, or where the prototype is not yet accurate. If a prototype exists and clearly communicates a behavior, writing it here is duplication. If a behavior has constraints a prototype can't show — compliance requirements, performance thresholds, permission rules, edge cases — it belongs here.

---

### Functional Requirements

**How to structure them:** Organize by functional area. Under each area, write precise bullet points covering:
1. What users can do (functional behaviors)
2. What the system must enforce (rules and constraints)
3. What must not happen (explicit exclusions or prohibited states)
4. What's planned but out of scope now (mark with `Future:`)

**Non-functional requirements belong here too.** Performance, security, compliance, permissions, scalability, and availability constraints are KPRs. Engineering needs these to make architectural decisions.

**Quality criteria:**
- **Standalone clarity** — A reader who skips User Stories should still understand what's being built
- **Factual, not narrative** — How the product works; not how the user feels. No empathy prose.
- **Collaboration, not design in prose** — KPRs say what must be true. Engineering and UX decide how to make it true. If your KPRs start looking like wireframes in words, you've gone too far.
- **Future bullets** — Use `Future:` to flag out-of-scope ideas that may shape how the team builds for extensibility. This is not a commitment — it's a signal to engineering about what not to close off.

**Strong example:**

```
Framework Version Display
• Users can view all versions of a framework (live and archived)
• Each version shows effective date, summary of updates, and unique identifier
• Only one version can be marked "Live"
• Framework version metadata must be retained for a minimum of 7 years
  to meet compliance and audit requirements
• Future: support side-by-side comparison of versions

Metric Tagging
• Metrics must display which framework version they are tagged to
• If a metric is tagged to a deprecated version, show a clear visual indicator
• Future: guided retagging flow to migrate metrics to the new version
```

**Why this works:** Organized by functional area. Precise and factual. Includes both functional behaviors (what users can do) and non-functional constraints (7-year retention). Marks future direction without committing to it. No UX design in prose.

**Do:** Draw the perimeter. Be precise. Organize logically. Use `Future:` bullets. Link to supporting docs. Write for clarity.

**Don't:** Duplicate UX design. Be vague. Bury priorities. Blend with strategy. Overstuff. Skip edge cases.

---

### Instrumentation

**Owner:** PM, with engineering input. The PM is accountable for writing the tracking plan.

**Tool:** Amplitude. All instrumentation at Workiva is tracked through Amplitude.

**Purpose:** The tracking plan defines the events and properties that will be used to measure the GSM metrics defined in Section 3. Every metric in the Measuring Success section must have a corresponding event or property in the tracking plan. If it can't be tracked, it can't be a metric.

**Tracking Plan Template Fields:**

Each event in the tracking plan requires the following fields:

*Event-level fields:*
| Field | Description |
|-------|-------------|
| Event Name | The name of the Amplitude event, following the team's naming convention |
| Trigger + Event Description | When the event fires and what it represents in plain language |
| Event Category | The classification of this event (e.g., navigation, engagement, submission) |
| Business Question | The specific question this event helps answer — the "why" behind the event |
| Platform Properties / Implemented? | Whether this event is currently instrumented in the platform |

*Property-level fields (one row per property per event):*
| Field | Description |
|-------|-------------|
| Property Group | The grouping this property belongs to |
| Property Type | Data type of the property (string, boolean, integer, etc.) |
| Property Name | The name of the property as it appears in Amplitude |
| Sample Values | Representative values this property can take |
| Property Description | What this property means and why it's captured |

**Recommended additions to bring to the team:**
- **Module / Product Area** — which Workiva product this event belongs to (prevents event name collisions across modules on a multi-product platform)
- **Status** — planned / implemented / deprecated (gives engineering a cleaner handoff than a binary implemented checkbox)

**Quality check:** Every GSM metric in Section 3 should map to at least one event or property in this tracking plan. Run this check before marking the brief `In Development`.

---

### LLM Evaluation *(AI/LLM features only)*

If this product brief covers a feature with an LLM component, you are responsible for completing the Automated Evaluation Framework before moving to `In Development`. The AIQG team executes the evaluation — you are not expected to run it yourself.

**As the Product Manager, you are responsible for:**
- Defining realistic prompts
- Creating high-quality "golden" answers
- Ensuring the right context is used
- Setting evaluation thresholds
- Selecting evaluation metrics
- Reviewing results and driving improvements

For the full step-by-step process, template, and metric definitions, see the [Automated Evaluation Framework User Guide](https://wiki.atl.workiva.net/spaces/DMA/pages/449646556/Automated+Evaluation+Framework+User+Guide+-+Product+Manager).

---

### Observability

**What observability is:** The ability to understand the internal health and behavior of a system from its external outputs — without asking engineering to manually dig through logs. Observability is distinct from instrumentation: instrumentation measures *user behavior* (what users do); observability measures *system health* (how the product is performing).

**Why it belongs in the Product Brief:** PMs who define observability requirements before build — not after — get products that are defensible with data, diagnosable when things break, and recoverable before customers notice. Teams that skip this step find themselves reacting to customer complaints rather than detecting and resolving issues proactively.

**Observability looks like:**
- You can answer key product questions without asking engineering to dig through logs
- You detect issues before users do, with dashboards and alerts already in place
- You know when things are broken and exactly where in the flow the failure occurs
- You can defend roadmap decisions and prioritization calls with performance data, not guesses

**PM's role:** Define what questions you need the system to be able to answer. Engineering defines how to instrument the answers. This section is a collaboration spec — not a technical implementation doc.

Work with engineering to define the metrics, events, and logs that will help you answer your performance and stability questions, so you can detect issues before customers do. Specifically:

- **Define SLIs and SLOs** where reliability matters — for example, latency targets (how fast must this respond?) and availability targets (what uptime is acceptable?). If your feature sits in the critical path of a customer's financial reporting workflow, these thresholds matter more than average.
- **Simulate usage with observability tools** — before launch, ask engineering: can we see what's happening? Do traces and logs show the right flows? Can we detect errors, edge cases, or slow performance under realistic load?
- **Set up a real-time monitoring dashboard** — define what it should show and who owns it. The dashboard should answer: is this working right now?
- **Identify silent failure conditions** — the most dangerous failures are the ones users don't report because they don't know they're happening. Ask: are there error states where the product appears functional but produces incorrect results? Define how those will be detected.
- **Define alerting thresholds** — who gets notified when something breaks, at what severity, and through what channel?

If observability requirements are complex or involve cross-system dependencies, document the requirements here and link to the engineering spec or runbook for implementation detail.

---

## Section 6: Launch Plan

The launch plan describes how the initiative will move from internal development to general availability. Workiva uses a five-stage milestone framework. The Product Brief should name the intended milestone path and call out any deviations from standard expectations.

**Standard milestone stages:**

| Stage | Goal | Key Entry Criteria | Key Exit Criteria |
|-------|------|-------------------|-------------------|
| **Pre-EAP** | Set the stage | — | Launch milestone plan; external announcement plan |
| **EAP** *(Early Adopter Program)* | Validate MVP; assess for PMF | Messaging framework draft; monetization proposal draft; UAT feedback; target customer list | List of enabled accounts; objections and resolutions documented; internal demo videos; product screenshots; CPX playbook draft |
| **Beta** | Test scalability and commercialization | Messaging framework final; monetization plan final; activation plan; partner enablement; enablement and communication plans; target customer list | List of enabled accounts; enablement kit; implementation guides; product help article (final, translated); help center / FAQ articles; WalkMe |
| **LA** *(Limited Availability)* | Same as GA, limited to specific customers | Same as GA | Same as GA |
| **GA** *(General Availability)* | Execute launch; drive adoption | All prior documentation finalized; all internal communications sent | Community page live; customer email campaigns sent |

**What to document in the Product Brief:**

1. **Intended milestone path** — Which stages will this initiative go through? Not every initiative goes through all five. State the planned path.
2. **Deviations from standard** — If any stage will look different from the standard entry/exit criteria, explain why.
3. **Above-standard CPX or Partner involvement** — If this launch requires CPX or partner support beyond the standard CPX playbook draft at EAP exit, call it out explicitly here so PMO and CPX can plan.

For full milestone guidance, refer to the Workiva Launch Milestone Guidelines.

---

## Section 7: FAQ

A running list of questions posed by the project team or stakeholders, with answers documented by the PM.

**How to use it:**
- Anyone on the project team or in a review can add a question
- The PM is responsible for answering and documenting
- Questions do not get deleted when answered — the FAQ is a record of the questions the team had and how they were resolved
- If a question reveals a gap in the brief, update the relevant section and note in the FAQ that the brief was updated

---

## Section 8: Decision Log

A chronological record of key decisions made during the project.

**Format:** Date — Decision — Rationale (optional)

**What belongs here:** Decisions that changed direction, resolved significant disagreement, or will be hard to reconstruct later. Not every decision — only the ones that matter for the record.

The Decision Log protects the team when priorities shift, personnel changes, or stakeholders revisit closed questions.

---

## Section 9: Resource Links

Links to related artifacts. Include at minimum:
- Opportunity Proposal
- Figma file or prototype
- Launch Plan wiki (when applicable)
- Any external research, data sources, or customer evidence cited in the brief

---

## Section 10: Approvers

| Name | Team / Role | Status |
|------|-------------|--------|
| [Name] | [Team], Direct Manager | Not Started / Under Review / Approved |
| [Name] | [Team], [Role] | Not Started / Under Review / Approved |

**Standard approvers:** Direct manager is always required. VP of Product or Director of Engineering are included based on initiative scope and risk. When in doubt, include them.

---

## Section 11: Project Team

| Name | Role |
|------|------|
| [Name] | Product Manager |
| [Name] | Engineering Manager |
| [Name] | Engineer(s) |
| [Name] | UX Designer |
| [Name] | UX Researcher |
| [Name] | PMO |

---

## Quality Checklist

### Before moving to `Seeking Feedback`

**Goal**
- [ ] Three questions answered: what, why, why now
- [ ] No jargon; readable by a smart colleague with no prior context

**Problem and Solution**
- [ ] Problem statement follows the JTBD format exactly
- [ ] Job Executor is specific (not a broad role)
- [ ] Pain points are evidence-based (customer interviews, support tickets, usage data)
- [ ] Solution summary is one to two sentences
- [ ] Problem + Solution read aloud as a single thought ← the quality test

**Measuring Success**
- [ ] Objective connects to the Opportunity Proposal and OKR / Key Effort
- [ ] At least one GSM triplet with Goal, Signal, Metric, and Target Range
- [ ] Primary metric is a leading indicator, not a lagging one
- [ ] Total metrics ≤ 5–6
- [ ] Every metric maps to an Amplitude event in the tracking plan

**User Stories** *(if included)*
- [ ] One sentence per story in the correct format
- [ ] In-scope and out-of-scope lists both present
- [ ] Link to Figma or prototype included

**KPRs**
- [ ] Organized by functional area
- [ ] Includes both functional behaviors and non-functional constraints
- [ ] Edge cases documented
- [ ] Future items marked with `Future:`
- [ ] Standalone: a reader who skips User Stories can understand what's being built

**Instrumentation**
- [ ] Tracking plan complete for all primary and supporting metrics
- [ ] Every GSM metric has a corresponding Amplitude event
- [ ] Business Question field completed for every event

**LLM Evaluation** *(if applicable)*
- [ ] LLM Evaluation Framework template complete (prompts, golden answers, context, thresholds, metrics)
- [ ] Template submitted to AIQG team before moving to `In Development`

**Launch Plan**
- [ ] Milestone path named
- [ ] Deviations from standard criteria called out
- [ ] Above-standard CPX or Partner needs flagged

**Housekeeping**
- [ ] Approvers listed with correct roles
- [ ] Project team complete
- [ ] Resource links populated

---

## Common Pitfalls

### Problem statement names a feature, not a problem
"Users don't have a versioning indicator" is a solution disguised as a problem. A problem statement describes a real struggle a real person has in their work — not the absence of a capability.

### Solution summary that doesn't respond to the problem
If you can swap the solution summary from one Product Brief into another and it still makes sense, it's too generic. The solution should be the unmistakable answer to this specific problem.

### GSM goals written as feature delivery statements
"Ship the framework versioning feature" is not a Goal — it's a task. Goals describe outcomes for users, not outputs from the team.

### Metrics without baselines
A target range without a baseline is a guess. If no baseline exists, the first 30 days of data become the baseline — state that explicitly so the team knows when to revisit.

### KPRs that describe the UI
"The user clicks a button in the top-right corner that opens a modal" is a wireframe in words. KPRs say what must be true, not how it should look.

### Tracking plan written after the feature is built
Instrumentation planned after engineering is complete is almost always incomplete. The tracking plan should be written — and reviewed with engineering — before development begins.

### Document status not updated
A brief that says `Early Draft` when it's actually `In Development` gives reviewers the wrong signal and erodes trust in the document as a source of truth.

---

## Related Skills

- **wk-opportunity-proposal** — For identifying the broader opportunity of the product

---

## Guiding Principles

> "The Product Brief is not the source of truth for UX design or engineering architecture. It is the source of truth for what we decided to build, why, and how we'll know if it worked."

> "A problem statement that could apply to any product at any company is not specific enough. Ground it in evidence and name the person."

> "If you can't write a Target Range, you don't yet understand the problem well enough to start building."

> "KPRs tell the team what must be true. Engineering and UX decide how to make it true. The moment KPRs start describing pixels, the PM has crossed into a lane that isn't theirs."
