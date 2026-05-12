---
name: jtbd-workiva
description: "Guides PMs through applying Strategyn's Outcome-Driven Innovation (ODI) methodology at Workiva — from defining a market around a core functional job through desired outcome statements, quantitative need prioritization, outcome-based segmentation, and innovation strategy. Use when defining or reviewing a market definition, building a job map, writing or pressure-testing desired outcome statements, analyzing Importance/Satisfaction survey data, performing outcome-based segmentation, or formulating growth strategy. Underpins the JTBD problem framing used in Opportunity Proposals, Product Briefs, and Discovery."
---

# Jobs-to-be-Done & Outcome-Driven Innovation — Workiva

## Context

Jobs-to-be-Done (JTBD) is the theory that customers hire products and services to get a "job" done — to make progress in a specific circumstance. Outcome-Driven Innovation (ODI), developed by Strategyn, is the structured methodology that operationalizes JTBD into a repeatable, data-driven innovation process.

At Workiva, the JTBD problem statement format is already embedded in the Product Brief (W2), Opportunity Proposal (W3), and Discovery (W4) skills:

> For [Job Executor], significant unmet needs exist in the core functional job of [job]. Specifically, when attempting to [job step] they consistently struggle to [desired outcome(s)]. These challenges frequently lead to [pain point 1], [pain point 2], [pain point 3].

This skill goes deeper. Where the other skills use the JTBD problem statement as an output format, this skill teaches the full ODI methodology that produces the inputs: how to define the market, map the job, write valid desired outcome statements, quantify needs, segment by outcomes, and formulate strategy. The rigor here makes the problem statements in W2, W3, and W4 evidence-based rather than intuitive.

**What this skill covers vs. the others:**
- **This skill (W10)** — The ODI methodology: market definition, job mapping, desired outcomes, quantitative prioritization, segmentation, strategy
- **Discovery (W4)** — The qualitative research practice (interviews, synthesis, problem distillation) that feeds outcome capture
- **Opportunity Proposal (W3)** — The planning argument that uses the JTBD problem statement; the market definition and key unmet outcomes from this skill strengthen the OP's evidence case
- **Product Brief (W2)** — The execution document where the problem statement and solution are committed

---

## When This Skill Activates

An agent uses this skill when:
- A PM is defining or reviewing a market around a core functional job
- A PM is building or reviewing a job map for a core functional job
- Desired outcome statements are being written, reviewed, or pressure-tested
- Quantitative survey data (Importance/Satisfaction) needs to be analyzed using the Opportunity Algorithm
- Outcome-based segmentation is being performed or evaluated
- Innovation strategy is being formulated using the JTBD Growth Strategy Matrix
- A PM asks whether a problem statement is grounded in valid JTBD methodology

---

## Core Frameworks

### 1. JTBD Core Principles

These principles underpin everything in this skill:

- Customers hire products and services to get a "job" done — to make progress in a specific circumstance
- Jobs have functional, social, and emotional dimensions
- Focus innovation on the job, not the product or technology — core jobs are stable over time
- JTBD seeks causality: why customers choose solutions, rooted in getting the job done better or cheaper
- Competition includes anything customers hire for the same job
- The "job" is the unit of analysis

---

### 2. ODI Market Definition

**Definition:** A group of people (job executors) + the core functional job they are trying to get done.

This is the foundation. An incorrect market definition undermines every subsequent ODI step.

**What makes it valid:**
- **Customer-centric** — defined around people and their job, not a product or technology
- **Solution-independent** — does not name a specific tool, platform, or method
- **Stable** — the job persists even as solutions evolve
- **Right level of abstraction** — not so narrow it limits the solution space, not so broad it loses focus

**Abstraction guidance:**

| Too narrow (solution-centric) | Right level (job-centric) | Too broad |
|------|------|------|
| "Market for XBRL tagging software" | "Controllers preparing consolidated financial statements for regulatory filing" | "Market for enterprise software" |
| "Market for Wdesk documents" | "Sustainability Managers ensuring ESG reports comply with current frameworks" | "People doing compliance" |

**Connection to other skills:** The market definition populates the "Job Executor" and "Core functional job" fields in the JTBD problem statement used across W2, W3, and W4.

**Quality check:** Can you name a real Workiva customer who fits the job executor definition? If not, it is too abstract or too hypothetical.

---

### 3. Job Mapping

**Purpose:** Deconstruct the core functional job into constituent steps — what the customer is trying to accomplish at each stage. The job map provides the structure for uncovering desired outcomes.

**Principle:** A job map describes what needs to get done (objectives), not how it is currently done (actions, tools, workarounds). It is distinct from a journey map or process map. It represents an idealized pathway through the job.

**Universal Job Stages (Strategyn):**

| Stage | What the customer tries to do | Workiva example: "Prepare and file a consolidated statutory report" |
|-------|------|------|
| **Define** | Determine objectives, plan, assess resources | Determine which entities require statutory filings this period, identify applicable jurisdictions |
| **Locate** | Gather necessary inputs, materials, information | Collect trial balance data and supporting schedules from each entity |
| **Prepare** | Set up the environment, organize inputs | Configure the reporting workspace, map entity data to the statutory template |
| **Confirm** | Verify readiness before execution | Verify data completeness and reconcile intercompany balances |
| **Execute** | Perform the core functional job | Generate the statutory financial statements and apply required XBRL tags |
| **Monitor** | Oversee progress, detect problems | Track filing deadlines and review status across entities |
| **Modify** | Make adjustments based on monitoring | Resolve review comments and correct data discrepancies |
| **Conclude** | Finish the job (cleanup, storage, follow-up) | Submit filings to regulators, archive the workspace, confirm receipt |

**Quality check:** Does the map flow logically from Define through Conclude? Are all steps described as objectives (not actions or tool-specific tasks)? Is it comprehensive — no major step missing? Use the table above as a checklist.

---

### 4. Customer Roles

Customers are not monolithic. Different roles have distinct desired outcomes, and successful innovation often addresses needs across multiple roles.

| Role | Definition | Workiva example |
|------|-----------|----------------|
| **Job Executor** | The end user performing the core functional job | Sustainability Manager preparing the ESG disclosure report |
| **Product Lifecycle Support Team** | Handles consumption chain jobs: install, configure, maintain, integrate, dispose | Workiva platform admin who configures workspaces, manages permissions, handles integrations |
| **Buyer (Purchase Decision Maker)** | Makes the financial decision; focuses on ROI, cost, risk | VP of Finance or CFO evaluating Workiva's ROI against renewal cost |

When capturing desired outcomes, consider all relevant roles. Ask: are needs related to consumption chain jobs (setup, maintenance, integration) and financial outcomes (cost justification, ROI) represented alongside the job executor's functional needs?

---

### 5. Desired Outcome Statements

Desired outcome statements are the metrics customers use to measure success and value when executing a job step. They are not features, benefits, solutions, or vague requirements. They define what "perfect" execution looks like and provide clear, unambiguous instructions for innovation teams on how to create value.

**Scope:** A comprehensive set covers 50–150+ outcomes for a core functional job, spanning all dimensions of potential improvement. This includes outcomes for related jobs, emotional jobs, and consumption chain jobs.

#### Structure and Syntax

**Format:** `Verb (direction) + Metric (unit of measure) + Object of Control + Contextual Clarifier (optional)`

| Element | What it is | Example |
|---------|-----------|---------|
| Verb | Direction of improvement: Minimize or Increase | Minimize |
| Metric | The unit of measure (time, likelihood, number, predictability) | the time it takes to |
| Object of Control | The thing being measured, within the customer's scope | reconcile a data discrepancy across linked documents |
| Contextual Clarifier | Optional scope narrowing | when preparing a quarterly filing |

**Strong examples:**
- "Minimize the time it takes to reconcile a data discrepancy across linked documents"
- "Increase the predictability of identifying all required disclosure updates when a framework version changes"
- "Minimize the likelihood that a data change in one entity fails to propagate to dependent reports"

#### Characteristics of Valid Statements

Every desired outcome statement must be:

- **Measurable and controllable** — a conceptually measurable metric related to an aspect influenced by design
- **Solution-independent** — describes the desired end-state, not features, technology, or methods (the "what," not the "how")
- **Unambiguous** — clear, precise meaning; no jargon, no subjective terms
- **Stable over time** — tied to the fundamental job, not to a current product version
- **Actionable** — provides clear direction for development

#### Advanced Syntax Rules

These rules are non-negotiable for a statement to be considered valid for quantitative analysis.

**Rule 1: Transitive Verbs.** All verbs in a "Minimize the time it takes to..." statement must be transitive — they require a direct object to complete their meaning.

- Incorrect: "Minimize the time it takes to recover from errors"
- Correct: "Minimize the time it takes to resolve an error"

**Rule 2: Direct Action-Object Relationship.** The verb phrase must describe a direct action taken upon a noun. Phrases that describe cause-and-effect ("result in") or states of being ("lack confidence") are invalid.

- Incorrect: "Minimize the likelihood that changes to the plan result in errors"
- Correct: "Minimize the likelihood that changes to the plan introduce errors into the system"

**Rule 3: No Vague Adjectives or Adverbs.** Terms like "incomplete," "insufficient," "ready," and "simple" are not objectively measurable and are therefore invalid.

- Incorrect: "Minimize the likelihood that audit history is incomplete"
- Correct: "Minimize the likelihood that required audit history is not recorded"
- Incorrect: "Minimize the time it takes to make data audit-ready"
- Correct: "Minimize the time it takes to verify the data against the supporting evidence"

#### Common Pitfalls

| Pitfall | Bad example | Principle violated | Corrected example |
|---------|------------|-------------------|-------------------|
| Includes solution/feature | "Need an auto-link feature between documents" | Solution-independence | "Minimize the time it takes to propagate a data change to all dependent documents" |
| Vague/subjective metric | "Make the reporting workflow easier to use" | Measurable, Unambiguous | "Minimize the time it takes to learn how to set up a new reporting workspace" |
| Not measurable | "Improve the audit experience" | Measurable (this is a business goal, not a job metric) | Focus on specific metrics: "Minimize the time it takes to locate supporting evidence for a flagged line item" |
| Ambiguous language | "Reduce reporting errors" | Unambiguous | "Minimize the likelihood of a data entry error when inputting entity-level adjustments" |
| Describes an action | "Ability to link cells across documents" | Solution-independence | "Minimize the time it takes to propagate a data change to all dependent documents" |
| Too narrow context | "Minimize the time it takes to tag UK HMRC iXBRL filings" | May be too restrictive if the job applies to all jurisdictions | "Minimize the time it takes to tag a filing to the required taxonomy" |
| Combines multiple metrics | "Minimize the time and effort required to prepare audit evidence" | One metric per statement | Separate: "Minimize the time it takes to compile audit evidence" AND "Minimize the number of manual steps required to compile audit evidence" |

**Connection to other skills:** Desired outcomes feed the "desired outcome(s)" field in the JTBD problem statement. The qualitative research that captures these outcomes is covered by the Discovery skill (W4) — structured interviews, observation, probing for metrics at each job step.

---

### 6. Quantifying Needs — The Opportunity Algorithm

Qualitative research identifies outcomes; quantitative research determines which outcomes represent the best innovation opportunities.

#### Survey Design

A structured survey is administered to a representative sample of job executors. Statistical validity is essential — sample sizes of 150–600+ are often recommended, especially when segmentation is planned.

Each desired outcome statement is rated on two dimensions:

- **Importance:** How important is achieving this outcome? (Scale 1–5 or 1–10)
- **Satisfaction:** How satisfied are you with achieving this outcome via current solutions? (Scale 1–5 or 1–10)

#### The Opportunity Algorithm

```
Opportunity Score = Importance + max(0, Importance - Satisfaction)
```

- `Importance` and `Satisfaction` are average scores from the survey
- `max(0, Imp - Sat)` ensures the score is driven by Importance but boosted significantly when there is an unmet need gap (Importance > Satisfaction)
- The formula focuses attention on underserved needs

#### The Opportunity Landscape

Plot outcomes on a scatter chart with Importance on the Y-axis and Satisfaction on the X-axis. The resulting zones reveal the market's opportunity structure:

| Zone | Position | What it means | Strategic implication |
|------|----------|--------------|---------------------|
| **Underserved** | Top-left (High Imp, Low Sat) | Important outcomes not well served by current solutions | Primary target for Differentiated or Dominant strategy |
| **Table Stakes** | Top-right (High Imp, High Sat) | Important and already well served | Must meet or exceed current satisfaction — do not regress |
| **Overserved** | Bottom-right (Low Imp or High Sat) | Satisfied beyond what matters | Potential for cost reduction, simplification, Disruptive strategy |
| **Lower Priority** | Bottom-left (Low Imp, Low Sat) | Neither important nor well served | Lower priority for investment |

The distribution of outcomes across zones reveals market maturity: a market with many outcomes in the top-left is ripe for differentiation; a market clustered in the top-right is mature and may be ripe for disruption.

---

### 7. Outcome-Based Market Segmentation

#### Principle

Averaging Importance and Satisfaction scores across all respondents hides meaningful variation. Customers often disagree on which outcomes are most important and least satisfied. Outcome-based segmentation groups customers based on similar patterns in their Importance/Satisfaction ratings — segmenting by needs, not demographics.

This differs fundamentally from traditional segmentation (demographics, psychographics, firmographics, behaviors), which often fails to predict specific unmet needs accurately.

#### Method

- Uses the quantitative survey data (Importance/Satisfaction ratings per outcome)
- Statistical techniques (Factor Analysis, Cluster Analysis) identify groups with similar response patterns
- Aims for segments that are homogeneous within (similar unmet needs) and heterogeneous between (distinct need patterns)

#### Value

- Reveals "hidden" segments often missed by traditional methods — a source of competitive advantage
- Highly actionable: allows targeted solutions, value propositions, and marketing for specific unmet needs
- Resulting segments are typically statistically valid, distinctive, actionable, reachable, and defensible

#### Quality check for segmentation

- Was segmentation performed on outcome ratings (Importance/Satisfaction patterns), not demographics or behaviors?
- Can you describe what specific unmet outcomes differentiate each segment?
- Do the segments' Opportunity Landscapes look meaningfully different from one another?
- Does each segment suggest a distinct innovation target?

---

### 8. Innovation Strategy — JTBD Growth Strategy Matrix

Integrate all preceding insights — job, outcomes, opportunities, segments — to make informed strategic decisions.

#### Strategic Fit

Three types of fit must align:

- **Product-Segment Fit** — Match products (existing or new) to the needs of specific outcome-based segments
- **Product-Strategy Fit** — Select the appropriate growth strategy type based on the segment's opportunity profile (underserved vs. overserved)
- **Product-Market Fit** — Define which specific, prioritized unmet outcomes the product aims to satisfy significantly better than alternatives for the target segment

#### JTBD Growth Strategy Matrix (Strategyn)

| Strategy | Target condition | Approach | Primary goal |
|----------|-----------------|----------|-------------|
| **Differentiated** | Underserved customers (significant unmet needs) | Superior performance, often higher price | Address important, unsatisfied needs better than alternatives |
| **Dominant** | All customer types (significant unmet needs broadly) | Superior performance AND lower price | Address needs better and more affordably |
| **Disruptive** | Overserved customers / non-consumers | Simpler, cheaper solution meeting basic needs | Address basic needs affordably, target non-consumption |
| **Discrete** | Customers in specific situations lacking alternatives | Tailored solution for niche contexts | Fill situational gaps |
| **Sustaining** | Customers whose needs are mostly met | Incremental improvements to existing products | Maintain market position, minor enhancements |

#### Outcome-Driven Ideation

Prioritized unmet outcomes become direct input for focused ideation. Concentrate brainstorming on generating solutions that specifically address the targeted metrics. This constraint increases the likelihood of impactful ideas by eliminating open-ended "what should we build?" sessions.

---

## Decision Trees

### Evaluating a Market Definition

1. Does it name a specific group of job executors (not a broad demographic)?
2. Does it name a core functional job (not a product, technology, or activity)?
3. Is the job described at the right level of abstraction — specific enough to scope the solution space, broad enough not to presuppose an approach?
4. Could you name a real Workiva customer who fits this definition?

If any answer is "no," the market definition needs revision before proceeding.

### Evaluating a Desired Outcome Statement

Apply these checks in order:

1. **Structure:** Does it follow `Verb + Metric + Object + Contextual Clarifier`?
2. **Direction verb:** Is the verb Minimize or Increase (not a neutral or ambiguous verb)?
3. **Transitive verb:** Does the action verb in the phrase take a direct object? (Rule 1)
4. **Direct action:** Does the verb phrase describe a direct action on a noun, not a cause-and-effect or state of being? (Rule 2)
5. **No vague modifiers:** Are all adjectives and adverbs objectively measurable — no "easy," "simple," "incomplete," "ready"? (Rule 3)
6. **Solution-independent:** Does the statement avoid naming features, tools, or technologies?
7. **Single metric:** Does the statement measure exactly one thing?
8. **Unambiguous:** Would two different readers interpret it the same way?

If any check fails, provide the specific rule reference, explain the violation, and suggest a corrected statement.

### Interpreting an Opportunity Landscape

1. Where do most outcomes cluster? (Top-left = underserved market; top-right = mature market; scattered = mixed)
2. Which specific outcomes sit in the top-left (underserved) zone? These are the primary innovation targets.
3. Are there outcomes in the top-right (table stakes) that current solutions already serve well? These must not regress.
4. Are there outcomes in the bottom-right (overserved) zone? These may indicate opportunity for simplification or disruption.
5. Does the overall pattern suggest a Differentiated, Dominant, Disruptive, or Sustaining strategy?

### Selecting a Growth Strategy

1. What does the target segment's Opportunity Landscape look like?
2. Are the primary opportunities underserved (top-left) or overserved (bottom-right)?
3. For underserved: Differentiated (premium, superior performance) or Dominant (superior AND cheaper)?
4. For overserved: Disruptive (simpler, cheaper, good enough for basic needs)?
5. For niche/situational: Discrete (tailored for a specific context)?
6. For mostly-met needs: Sustaining (incremental improvement)?
7. Does the chosen strategy align with the data, or is it aspirational?

---

## Action Templates

### Market Definition

```
Market: [Group of job executors] trying to [core functional job]

Example: Sustainability Managers trying to ensure ESG reports comply with current disclosure frameworks
```

### Job Map

```
Core Functional Job: [name]
Job Executor: [name]

| Stage    | What the customer tries to accomplish |
|----------|---------------------------------------|
| Define   |                                       |
| Locate   |                                       |
| Prepare  |                                       |
| Confirm  |                                       |
| Execute  |                                       |
| Monitor  |                                       |
| Modify   |                                       |
| Conclude |                                       |
```

### Desired Outcome Statement

```
[Minimize / Increase] the [metric: time, likelihood, number, predictability, etc.]
  [object of control: what is being measured]
  [contextual clarifier: when/where this applies (optional)]

Example: Minimize the time it takes to reconcile a data discrepancy across linked documents
  when preparing a quarterly filing
```

### Opportunity Score Calculation

```
For each desired outcome:

  Avg Importance: ___
  Avg Satisfaction: ___
  Gap: Importance - Satisfaction = ___
  Opportunity Score: Importance + max(0, Gap) = ___

Rank all outcomes by Opportunity Score (highest = greatest opportunity)
```

### Strategy Formulation

```
Target Segment: [name, defined by shared unmet outcome patterns]
Key Unmet Outcomes (top Opportunity Scores in this segment):
  1. [outcome] — Score: ___
  2. [outcome] — Score: ___
  3. [outcome] — Score: ___

Growth Strategy Type: [Differentiated / Dominant / Disruptive / Discrete / Sustaining]
Rationale: [Why this strategy fits the segment's opportunity profile]

Product-Segment Fit: [How the product addresses this segment's needs]
Product-Market Fit: [Which specific unmet outcomes the product will satisfy better than alternatives]
```

---

## Quick Reference

### Desired Outcome Statement Checklist

- [ ] Follows `Verb + Metric + Object + Clarifier` structure
- [ ] Uses Minimize or Increase as the direction verb
- [ ] Action verb is transitive (takes a direct object)
- [ ] Verb phrase is a direct action, not cause-and-effect or state of being
- [ ] No vague adjectives or adverbs (easy, simple, incomplete, ready, sufficient)
- [ ] Solution-independent — no features, tools, or technologies named
- [ ] Single metric per statement
- [ ] Unambiguous — two readers would interpret it the same way
- [ ] Measurable — could conceptually be quantified
- [ ] Stable — would still be valid if the product changed entirely

### Job Map Completeness Checklist

- [ ] All eight stages represented (Define, Locate, Prepare, Confirm, Execute, Monitor, Modify, Conclude)
- [ ] Each step is an objective, not an action or tool-specific task
- [ ] Flows logically from beginning to end
- [ ] Comprehensive — no major step missing
- [ ] Solution-independent — does not name current tools or workarounds

### Segmentation Validation Checklist

- [ ] Based on Importance/Satisfaction rating patterns, not demographics or firmographics
- [ ] Segments are homogeneous within (similar unmet needs)
- [ ] Segments are heterogeneous between (distinct need patterns)
- [ ] Each segment has clearly differentiated unmet outcomes
- [ ] Segment descriptions are actionable — they suggest distinct innovation targets

### Strategy Coherence Checklist

- [ ] Target segment is defined by outcome patterns, not demographics
- [ ] Selected growth strategy type matches the segment's opportunity profile
- [ ] Key unmet outcomes are identified with Opportunity Scores
- [ ] Product-Segment, Product-Strategy, and Product-Market Fit are articulated
- [ ] Strategy is data-driven, not aspirational

---

## Common Pitfalls

### Defining the market around a product instead of a job
"The market for Wdesk users" is a product definition, not a market definition. ODI requires defining the market around the core functional job. Ask: what job are these people trying to get done, independent of any specific tool?

### Writing outcome statements that embed solutions
"Need an auto-link feature between documents" is a feature request, not an outcome. Rephrase to focus on the customer's goal: "Minimize the time it takes to propagate a data change to all dependent documents."

### Using vague or subjective language in outcomes
"Make reporting easier" is not measurable. Specify the metric: time, likelihood, number of steps, predictability. Ask: how would the customer know if this outcome improved?

### Combining multiple metrics in one statement
"Minimize the time and effort required to prepare audit evidence" measures two things. Separate into: "Minimize the time it takes to compile audit evidence" and "Minimize the number of manual steps required to compile audit evidence."

### Skipping quantification and relying on qualitative gut feel
Qualitative research identifies outcomes; it does not prioritize them. Without Importance/Satisfaction data and Opportunity Scores, prioritization is opinion. The Opportunity Algorithm exists to replace intuition with evidence.

### Segmenting by demographics instead of outcome patterns
Traditional segments (company size, industry, role title) often fail to predict which outcomes are unmet. Two controllers at different-sized companies may have identical unmet needs; two controllers at the same company may have different ones. Segment by what customers need, not who they are.

### Choosing a Differentiated strategy for an overserved market
If outcomes cluster in the bottom-right of the Opportunity Landscape (overserved), a premium differentiation strategy is misaligned. The data is pointing toward disruption (simpler, cheaper, good enough). Let the landscape guide strategy selection.

### Treating the job map like a process map
A job map describes what the customer is trying to accomplish, not how they currently do it. "Open Wdesk and click File > Import" is a process step. "Gather the required financial data from source systems" is a job step. The job map should survive a complete change in tooling.

---

## Related Skills

- **product-discovery-workiva (W4)** — Discovery produces the qualitative research (interviews, observation) that feeds outcome capture. The JTBD problem statement in W4 uses the market definition and desired outcomes from this skill. Start with W4 for research practice, use this skill (W10) for the ODI methodology that structures what you capture.
- **opportunity-proposal-workiva (W3)** — The OP's Problem Statement uses the JTBD format. The market definition and key unmet outcomes from this skill strengthen the OP's evidence case and Confidence Assessment.
- **product-brief-workiva (W2)** — The Product Brief's Problem Statement and Solution Summary are the committed, narrowed versions of what this skill produces at the strategy level. GSM metrics in the brief should trace back to the desired outcomes prioritized here.
- **product-adoption-workiva (W1)** — Adoption metrics (Activation, Engagement, Retention) can serve as lagging indicators that validate whether the targeted unmet outcomes were actually addressed in production.

---

## Guiding Principles

> "The job is the unit of analysis, not the product. Products come and go. The job persists."

> "A desired outcome that names a solution is not an outcome — it is a feature request in disguise."

> "If you cannot write a valid desired outcome statement for a job step, you do not yet understand the job well enough to innovate against it."

> "Quantitative data does not replace qualitative insight — it prioritizes it. You need both: interviews to discover outcomes, surveys to rank them."

> "Segment by what customers need, not who they are. Demographics describe people. Outcome patterns describe opportunities."
