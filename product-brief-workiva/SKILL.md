---
name: wk-product-brief
description: Guides PMs through writing a complete, high-quality Workiva Product Brief — from problem statement through approvals. Use when starting, drafting, reviewing, or pressure-testing any section of a Product Brief. Applies Workiva-specific process conventions including JTBD problem framing, GSM metrics, KPR standards, AI Use & Quality requirements, the Amplitude tracking plan template, and the Pre-EAP → EAP → Beta → LA → GA launch milestone framework.
---

# Workiva Product Brief

## Context

A Product Brief is an alignment document that captures what we are building and why — it connects strategy to execution and creates a shared understanding across teams. It is not a requirements spec, a UX design document, or a strategy document — it is the connective tissue between those artifacts. A well-written Product Brief gives every person on the project team — PM, Engineering, UX, UXR, PMO — a shared understanding of the problem, the solution boundaries, how success will be measured, and what needs to happen to ship.

Product Briefs are inherently collaborative and should evolve as engineering, UX, and product learn more, especially as requirements are refined during build. Create a Product Brief when work extends beyond one or two sprints, or when it requires justification, resourcing, or coordination as a dependency for other teams.

**Product Briefs live downstream of Opportunity Proposals.** An Opportunity Proposal makes the case for funding an initiative. A Product Brief describes how that initiative will be executed. The Objective field in Measuring Success is the explicit handshake between the two documents.

**Prototypes change what belongs here.** As prototyping capability improves, sections that can be expressed more clearly in Figma or a working prototype should be. The Product Brief documents what a prototype cannot: constraints, non-functional requirements, edge cases, instrumentation, and decisions that need a written record.

**About the examples in this skill.** The good/poor examples throughout this document are teaching material for the agent — they illustrate what strong and weak content looks like so the agent can coach the PM effectively. These examples must never appear in the Product Brief itself. When generating or reviewing brief content, use the examples to calibrate quality, not as content to insert.

---

## When This Skill Activates

Agents use this skill when:
- A PM is starting a new Product Brief and needs structure
- Any individual section of a Product Brief is being drafted or reviewed
- A PM asks to pressure-test a problem statement, GSM metric, or KPR
- The team needs to confirm whether a section is complete enough to move to the next document status
- A reviewer is preparing feedback on a Product Brief
- A PM is writing requirements for an AI feature and needs guidance on AI-specific sections

---

## Interaction Protocol

Before generating or reviewing Product Brief content, establish where the PM is in the document lifecycle. This determines how much content the agent produces.

**Step 1 — Determine document status.** If the PM provides an existing draft that includes a Document Status field, read it. Otherwise, ask:

> "What document status are you targeting — Early Draft, Seeking Feedback, or In Development?"

**Step 2 — Determine draft iteration.** If the status is Early Draft, ask:

> "Is this the first draft, or are you revising an existing one?"

**Step 3 — Calibrate output.** Match the agent's output to the expectations defined in the Document Maturity Guide below. The quality bar does not change across statuses — a problem statement must always follow the JTBD format, a goal must always be outcome-focused. What changes is **completeness and volume**. Early drafts are deliberately incomplete. That is a feature, not a gap.

---

## Document Maturity Guide

Output expectations scale with document status. The agent must respect these boundaries — producing too much content at the Early Draft stage is as much a failure as producing too little at In Development.

### Early Draft

The PM is making initial decisions about scope, problem, and direction. The agent's job is to provide structure and surface the key choices — not to fill in every field.

**Output expectations:**
- **3–5 key points per section.** No more. If a section would need more, the brief is probably past Early Draft.
- **Placeholder language where decisions haven't been made.** "[TBD — pending discovery]" or "[To be defined with engineering]" are valid Early Draft content. Do not generate content the PM hasn't decided yet.
- **Flag open questions rather than answering them.** "This section needs: who the Job Executor is, what evidence supports the pain, and 1–2 pain points" is more useful than a fully generated problem statement built on assumptions.
- **Skip sections that depend on collaboration.** Instrumentation, Observability, and detailed Launch Plan milestones require engineering input. At Early Draft, note that these sections exist and will be completed later — do not generate placeholder content for them.

**Sections to include at Early Draft:** Goal, Problem Statement, Solution Summary, Measuring Success (primary GSM triplet only), KPRs (3–5 "must be true" statements), AI Use & Quality (AI fit rationale and initial risk considerations only if applicable).

**AI feature maturity expectations:**
- **Early Draft:** AI fit rationale and initial risk considerations
- **Seeking Feedback:** AI Quality Owner
- **In Development:** Response quality testing plan
- **In Launch / GA:** Quality results, monitoring status, issue learnings

**Sections to defer:** User Stories (unless the PM has them), Instrumentation, Observability, Launch Plan (beyond release strategy), FAQ, Decision Log.

### Seeking Feedback

The PM has made the core decisions and needs a reviewable document. The agent's job is to ensure completeness and flag gaps that reviewers will catch.

**Output expectations:**
- **All sections populated.** Every required field has content, not placeholders.
- **Quality checklist applied.** The agent should check the brief against the Quality Checklist and flag items that aren't met.
- **Full GSM triplets** — primary, 2–3 supporting, guardrails if relevant.
- **KPRs organized by functional area** with edge cases and non-functional requirements.
- **Instrumentation tracking plan** drafted and linked to GSM metrics.
- **Launch Plan** with release strategy, milestone path, and any deviations from standard.

### In Development

The brief is the plan of record. The agent's job is maximum precision — every field should be defensible and traceable.

**Output expectations:**
- **Everything in Seeking Feedback, plus:** Observability requirements defined. Instrumentation tracking plan reviewed with engineering. Launch milestone detail complete. FAQ answers documented (not deferred). Decision Log current.
- **Edge cases and non-functional requirements fully documented** in KPRs.
- **All resource links populated and current.**

### In Launch / GA

The brief is executing or complete. The agent's job shifts from generation to reference.

**Output expectations:**
- **In Launch:** Help track against the plan. Flag sections that may need updating based on what the team has learned during build. Update Decision Log with launch-phase decisions.
- **GA:** The brief is the historical record. Help with retrospective analysis, reference for future initiatives, or extracting learnings. Do not generate new content.

---

## Document Header Fields

These fields appear at the top of every Product Brief. They are metadata, not content — but they carry real operational weight.

**Project Name** — The name of the initiative as it appears in Jira.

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

**What it is:** A short, plain-language statement that explains what we are building and why it matters.

**What good looks like:**
- **Concise:** 1–3 sentences, no jargon
- **Outcome-focused:** Emphasize the customer or business value, not just the feature
- **Aspirational but grounded:** Clear enough that any stakeholder (PM, engineer, exec, CPX) can repeat it back

Think of it as the north star for the effort — the single line you would tell an executive if they asked, "What's this about?"

**At Early Draft:** The Goal is one of the first things the PM should write. Help them get to one clear sentence. Do not generate alternatives or expand beyond 1–2 sentences.

**What to avoid:**
- Don't restate the problem (that belongs in Section 2)
- Don't list features (that belongs in KPRs)
- Don't explain the business case in detail (that belongs in the Opportunity Proposal)

**Good example:**

> Help sustainability managers quickly see and update metrics tagged to outdated frameworks, so reporting stays current and trusted.

Why it's good: States what is being built (visibility into outdated tags). States why (reduces risk, builds trust). Simple language, no product jargon. One sentence.

**Poor example:**

> Ship framework versioning enhancements in Sustainability Explorer by Q2, including historical views, indicators, and tagging workflows.

Why it's poor: Focused on output and delivery date rather than customer outcomes. Reads like a mini requirements list, not a clear goal. Jargon-heavy ("framework versioning enhancements") and not plain language.

---

## Section 2: Problem and Solution

This is the most important section of the Product Brief. Everything else — the metrics, the requirements, the launch plan — flows from a clearly defined problem and a precisely scoped solution.

**The two parts must be written as a pair, not independently.** A strong Problem + Solution pair should pass this test — if you read them aloud together, they should flow naturally as a single thought: "We're solving *this problem* for *this user* by *doing this thing* — so they can *achieve this outcome*."

**At Early Draft:** Focus on helping the PM nail the Job Executor and the core struggle. If the PM hasn't identified all three pain points yet, help them articulate 1–2 based on whatever evidence they have — do not invent the rest. The Solution Summary can be one sentence or even "[TBD — pending discovery]" if the team hasn't committed to an approach.

---

### Problem Statement

A short, evidence-based description of the customer problem, using the JTBD-style format:

> For [Job Executor], significant unmet needs exist in the core functional job of [job]. Specifically, when attempting to [job step] they consistently struggle to [desired outcome(s)]. These challenges frequently lead to [pain point 1], [pain point 2], [pain point 3].

**What each element means:**
- **Job Executor** — The specific persona experiencing the problem. Not a broad role ("finance users") — a specific person with a specific job ("Sustainability Managers responsible for ESG disclosure")
- **Core functional job** — The higher-order job this person is trying to get done. JTBD language: what they're trying to accomplish in their work life, not what they're trying to do in the product
- **Job step** — The specific moment in that job where the struggle happens. Be precise — this scopes the solution space
- **Desired outcome(s)** — What success looks like from the user's perspective at that job step. Example: "Minimize the time it takes to..." or "Increase the likelihood that..."
- **Pain points** — The real consequences of the struggle. Ground these in evidence: customer interviews, support tickets, CPX feedback, usage data. Three pain points is the target — enough to be credible, not so many that the problem feels unfocused

**Quality criteria:**
- Is the Job Executor specific enough that you could name a real customer who fits?
- Is the pain evidence-based, not assumed?
- Could a reader summarize the problem accurately after one read?

---

### Solution Summary

**Format:** One to two sentences describing how the team plans to address the problem and why this approach helps the user achieve their desired outcome. Focus on clarity and intent — what we are doing and how it solves the problem.

**What good looks like:**
- Names the specific product area or capability being introduced or changed
- Connects directly to the problem: reads as "therefore, we are doing X"
- Ends with the user outcome — what the user can now do that they couldn't before
- Plain language, no feature or technical jargon

**Additional guidance for AI features:** If the feature includes AI, use the Solution Summary to briefly explain why AI is the right approach for this problem. A strong AI Solution Summary should make clear:
- **The role AI plays** in the experience — such as drafting, summarizing, synthesizing, analyzing, or assisting
- **Why AI is appropriate** for the use case — especially if the problem involves language, ambiguity, judgment, or synthesis across information
- **What outcome it improves** for the user — ideally tied back to the job-to-be-done or desired outcome in the Problem Statement

---

### Good example

**Problem Statement:**

> For Sustainability Managers, significant unmet needs exist in ensuring reports align with the latest ESG frameworks. Specifically, when tagging metrics, they struggle to confirm whether their data is current and compliant. These challenges frequently lead to compliance risk, manual rework, and reduced trust in reported data.

**Solution Summary:**

> Introduce AI-assisted review within Sustainability Explorer that helps users identify metrics tagged to outdated frameworks and understand what likely needs review, so they can update reports more quickly and confidently.

**Why it's good:**
- Clearly states who the user is (Sustainability Manager)
- Describes a specific problem grounded in real customer pain (manual rework, compliance risk)
- Explains the role AI plays in the solution: helping identify and interpret what needs review
- Shows why AI is appropriate: it helps synthesize and guide review in a task that involves judgment and context
- Connects the solution directly to the problem — one short, outcome-focused sentence
- Uses plain language with no feature or technical jargon

### Poor example

**Problem Statement:**

> Customers find the framework versioning process confusing.

**Solution Summary:**

> Use generative AI to modernize the framework versioning experience with intelligent recommendations and advanced automation.

**Why it's poor:**
- Problem statement is vague and not user-centered — doesn't explain who is struggling or why
- Solution focuses on technology and delivery language rather than customer outcomes
- Says "use AI" without explaining the role AI plays or why it is appropriate for this task
- Lacks evidence or connection between the problem and proposed solution
- Uses internal language ("automation") instead of customer language

---

## Section 3: Measuring Success

**Framework: GSM (Goal → Signal → Metric)**

GSM is the structure for connecting an outcome you want to achieve (Goal) to observable user behavior (Signal) to a specific, measurable data point (Metric). The fourth field, Target Range, defines what movement looks like in practice.

**Objective first:** Before writing GSM triplets, state the Objective — the connection back to the Opportunity Proposal and the Company OKR or Key Effort this initiative is aligned to. This is the handshake between planning and execution. For the current company OKRs, see [context/company-okrs.md](../context/company-okrs.md) — use the objective names and KR language from that file.

**At Early Draft:** Write the Objective and one primary GSM triplet only. Supporting metrics and guardrails come later — they require more data and engineering input than a first draft typically has. If the PM doesn't yet know the baseline, note that explicitly rather than guessing.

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

### Additional Guidance for AI Features

For AI features, prioritize success measures that reflect whether the experience is actually helping users complete the job more effectively — not just whether they clicked on or tried the AI.

Product success metrics are not enough for AI features. Teams also need response quality criteria or launch-readiness thresholds before customer exposure. These may live in the AI Use & Quality section rather than in the main GSM triplets, but they should be defined before launch.

Good AI success metrics often reflect:
- Task completion or workflow progress
- Time saved or reduced manual effort
- Reduction in rework
- User adoption when AI is optional
- Signs that users found the output useful enough to act on, refine, or keep using

Where relevant, pair outcome metrics with quality-sensitive indicators that help the team understand whether the AI experience is helping or creating friction.

**Good example:**

> 25% of Sustainability Managers use AI-assisted review to identify outdated framework tags and complete retagging within the first 90 days.

Why it's good: Clear metric and realistic target. Connects directly to the customer problem the feature is solving. Measures meaningful workflow progress, not just AI interaction. Keeps the focus on user value rather than novelty.

**Poor example:**

> 50% of users click the AI feature in the first month.

Why it's poor: Measures activity, not value. Does not show whether the AI helped users complete the job. Could look successful even if users abandon or distrust the output. Too weak to guide product tradeoffs or post-launch learning.

---

### Product Adoption Integration *(Forward-looking)*

Once the Product Adoption framework is established and socialized at Workiva, each GSM metric should be mapped to its adoption dimension: Activation, Engagement, Usage, Revenue Attribution, or Retention/Decay. This mapping connects Product Brief success criteria to the broader account health signal used by CPX.

For now, note which GSM metrics are **leading indicators** (they predict future outcomes) vs. **lagging indicators** (they measure past results). Leading indicators belong in the Primary and Supporting slots. Lagging indicators (revenue impact, renewal rate) are context, not success criteria for a Product Brief.

*See: [product-adoption-workiva](../product-adoption-workiva/SKILL.md)*

---

## Section 4: User Stories *(Optional)*

**Use this section when:** The initiative is new or involves cross-team coordination where unstated assumptions could lead to missed requirements. Skip it when a prototype or Figma file communicates scope more clearly than a list of stories would.

**At Early Draft:** User Stories are optional at this stage. If the PM has them, include 3–5 in-scope stories. If not, skip this section entirely — it can be added when the solution is more defined.

**Format:** One sentence per story:
> "As a [persona], I need to [do something], so that [outcome]."

**Prioritization:** Organize stories into two groups:
- **In scope** — stories the team is committing to address
- **Out of scope / Future** — explicit exclusions, including future use cases the team has considered and deliberately deferred

The out-of-scope list is as important as the in-scope list. It prevents scope creep and gives the team permission to say no to requests that aren't in the brief.

**Ownership:**
- PM owns the problem definition and prioritization of stories
- UX owns the flows and interactions in Figma or the prototype
- PMs should not write step-by-step UX instructions in this section — a list of stories is the right level of detail

**Link:** Always link to the associated Figma file or prototype. Stories without a design reference are incomplete.

**Good example:**

User Stories:
- As a Sustainability Manager, I need to see which metrics are tagged to outdated frameworks, so I can update them with confidence.
- As a Data Provider, I need to know when my submitted metric is linked to an outdated version, so I can retag it before submission.

User Story (Future):
- As a Sustainability Manager, I need an automated retagging flow, so I can bulk-update metrics without manual work.

**Poor example:**

- Add framework versioning.
- Show data clearly.
- Improve reporting.

Why it's poor: Stories read like internal tasks or goals, not user outcomes. No persona, no desired outcome. No prioritization or scope boundaries.

---

## Section 5: Key Product Requirements (KPRs)

KPRs are the plan of record for the solution. They draw the perimeter of the solution space — what's in scope, what's out, and what rules must be respected. Use KPRs to capture what must be true, not to prescribe how the solution should be implemented.

**When to write them:** Document requirements that cannot be expressed in a prototype, or where the prototype is not yet accurate. If a prototype exists and clearly communicates a behavior, writing it here is duplication. If a behavior has constraints a prototype can't show — compliance requirements, performance thresholds, permission rules, edge cases — it belongs here.

**At Early Draft:** 3–5 "must be true" statements that define the solution perimeter. Skip edge cases, non-functional requirements, and Future bullets — these emerge from engineering collaboration, not first-draft thinking. The goal is to draw the boundary, not fill in the details.

---

### Functional Requirements

**How to structure them:** Organize by functional area. Under each area, write precise bullet points covering:
1. What users can do (functional behaviors)
2. What the system must enforce (rules and constraints)
3. What must not happen (explicit exclusions or prohibited states)
4. What's planned but out of scope now (mark with `Future:`)

**Non-functional requirements belong here too.** Performance, security, compliance, permissions, scalability, and availability constraints are KPRs. Engineering needs these to make architectural decisions.

**Additional guidance for AI features:** For AI features, KPRs should define user-facing requirements that shape how people interact with AI output. Focus on what must be true about:
- **Transparency** — users know when AI is being used or content is AI-generated
- **Human review or approval** — users can review before AI output affects regulated, sensitive, or downstream work
- **Source visibility or grounding** — users can see what the AI used when grounding matters
- **User control** — users can edit, reject, undo, override, or proceed without AI where appropriate
- **Fallback behavior** — users can recover when AI is unavailable, uncertain, incomplete, or low-confidence
- **Feedback capture** — users can report whether output was useful, wrong, unclear, or unsafe
- **Monitoring or auditability** — relevant AI decisions, outputs, or user actions are observable where risk requires it

**Quality criteria:**
- **Standalone clarity** — A reader who skips User Stories should still understand what's being built
- **Factual, not narrative** — How the product works; not how the user feels. No empathy prose.
- **Collaboration, not design in prose** — KPRs say what must be true. Engineering and UX decide how to make it true. If your KPRs start looking like wireframes in words, you've gone too far.
- **Future bullets** — Use `Future:` to flag out-of-scope ideas that may shape how the team builds for extensibility. This is not a commitment — it's a signal to engineering about what not to close off.

**Good example:**

```
AI-Assisted Review
• AI can help identify metrics that may be tagged to outdated frameworks
  and surface likely areas for review
• AI output must be presented as assistive guidance, not as a final
  compliance determination
• Users must be able to review and update tagged metrics before changes
  are applied
• AI-generated guidance must be visually distinguishable from
  user-authored or system-confirmed content
• If the system cannot confidently determine likely outdated mappings,
  it must communicate that clearly and avoid presenting unsupported guidance
• Future: suggest likely retagging paths based on prior user-approved updates

Metric Tagging
• Metrics must display which framework version they are tagged to
• If a metric is tagged to a deprecated version, show a clear visual indicator
• Framework version metadata must be retained for the required compliance
  and audit period
```

**Why this works:** Defines what AI is allowed to do and what it is not allowed to imply. Makes human review explicit. Includes transparency and uncertainty handling as product requirements. Keeps requirements factual and scoped without drifting into UI script or model detail. Separates current scope from future ideas.

**Poor example:**

```
• Use AI to identify outdated tags
• Show AI recommendations clearly
• Improve trust in the workflow
• Add automated retagging later
```

**Why it's poor:** Too vague ("show recommendations clearly"). Does not define whether users must review or approve AI output. Does not clarify how AI output should be presented or constrained. Reads like goals, not implementation boundaries. Not structured; no prioritization or grouping.

**Do:**
- **Draw the perimeter:** Define what's in scope and what's out, so the team knows the boundaries
- **Be precise:** Use clear, factual language (e.g., "Only one version can be marked Live")
- **Organize logically:** Group bullets by functional area; start with basics, layer in complexity
- **Use Future bullets:** Call out what's out of scope now but directionally important
- **Link to supporting docs:** Reference Figma flows, tech design docs, or sub-briefs for deeper detail
- **Write for clarity:** Assume an engineer or designer should be able to read KPRs and understand what must be true

**Don't:**
- **Don't duplicate UX design:** Avoid writing wireframes or interaction flows in prose
- **Don't be vague:** Phrases like "use AI to help the user" or "make the UX trustworthy" are unhelpful
- **Don't bury priorities:** If everything looks equally important, teams won't know what to tackle first
- **Don't blend with strategy:** KPRs are factual, not inspirational
- **Don't overstuff:** If bullets get unwieldy, link to sub-docs instead of making KPRs a wall of text
- **Don't skip edge cases:** If there are known rules, behaviors, or permission nuances, state them plainly

---

### AI Use & Quality

Use this section to capture enough context for stakeholders to align on why AI belongs in the experience, what good behavior looks like, and what must be tested before launching to customers.

**At Early Draft:** Focus on AI fit rationale and initial risk considerations. Do not invent testing details before the solution is defined and agreed on.

#### AI Fit and JTBD Rationale

Answer briefly:
- Who is the Job Executor?
- What JTBD or job step is AI helping with?
- Why is this job step well-suited to AI?
- What other solutions were considered?
- What value does AI uniquely unlock?

#### AI Usage Type

Describe the role AI plays for the user in plain language. Focus on what the AI is doing in the experience — such as summarizing, drafting, recommending, classifying, extracting, reasoning, assisting, or taking agentic action.

#### Risk Tier and Rationale

State whether the feature is low, medium, or high risk, and briefly explain why. Consider regulatory exposure, data sensitivity, user reliance on the output, difficulty detecting mistakes, and degree of automation.

#### Expected AI Quality

AI quality is not a single metric. It's a set of dimensions that define whether an AI feature is usable and trustworthy. Relevant dimensions may include:
- **Correctness:** Did it answer the question?
- **Hallucination risk:** Did it make things up?
- **Grounding:** Is it based on the right data?
- **Relevance:** Did it actually address the user's intent?
- **Safety and bias:** Is the output appropriate?
- **Trust in the UX:** Does the experience communicate uncertainty and limitations clearly?

The response quality testing plan should include the RQ metrics the team needs to measure, plus the quality threshold for each, so the AI Quality Owner can agree the feature is ready to ship.

List the method used to capture metrics, including a link to results when available.

Outline the RQ monitoring strategy, including how metrics will be continuously re-evaluated and the escalation paths to remediate issues if the feature does not meet threshold criteria.

#### AI UX Readiness

Prepare the team for the AI UX Quality Checklist later. Do not duplicate the full checklist here.

Briefly note how users know AI is being used, how grounding or uncertainty is shown when relevant, how users can edit or reject AI output, what happens when AI fails, and how users can provide feedback.

---

### Instrumentation

**Owner:** PM, with engineering input. The PM is accountable for writing the tracking plan.

**Tool:** Amplitude. All instrumentation at Workiva is tracked through Amplitude.

**Purpose:** The tracking plan defines the events and properties that will be used to measure the GSM metrics defined in Section 3. Every metric in the Measuring Success section must have a corresponding event or property in the tracking plan. If it can't be tracked, it can't be a metric.

**At Early Draft:** Skip this section. Instrumentation requires engineering collaboration and a defined solution. Note that the tracking plan will be completed before the brief moves to In Development.

Use the [Tracking Plan Template](https://docs.google.com/spreadsheets/d/1pGw5nlu4Yk5NMFvUmNZiKFueRF4EEhyHu15FKP-ZGQM/edit?usp=sharing) to define your events and properties. Add links to your tracking plan and dashboard in the Resource Links section.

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

**Additional guidance for AI features:** For AI features, make sure instrumentation captures the signals needed to understand whether the AI experience is being used, is helping users make progress, and is creating friction or confusion. Depending on the feature, useful signals may include:
- AI feature entry points and usage
- Acceptance, refinement, or rejection of AI-generated output
- Retries, reformulations, or repeated attempts
- Abandonment after AI interaction
- User feedback signals when available
- Completion of the workflow the AI is intended to support

Focus on the signals that will help the team interpret success metrics and learn after launch. Do not try to track everything — prioritize the signals most relevant to the customer problem, workflow, and top failure risks.

**Good example:**

> Track when users open AI-assisted review, whether they act on flagged metrics, whether they complete retagging, and whether they retry or abandon after viewing AI guidance.

Why it's good: Connects instrumentation to the actual workflow. Captures both progress and friction. Helps the team understand whether the AI is useful in practice. Focuses on a small number of meaningful signals.

**Poor example:**

> Track total AI requests.

Why it's poor: Too narrow to explain whether the feature is helping users. Does not capture downstream action, success, or friction. Provides little insight into whether the experience should be improved. Risks overvaluing usage volume without understanding quality.

**Quality check:** Every GSM metric in Section 3 should map to at least one event or property in this tracking plan. Run this check before marking the brief `In Development`.

---

### Observability

**What observability is:** The ability to understand the internal health and behavior of a system from its external outputs — without asking engineering to manually dig through logs. Observability is distinct from instrumentation: instrumentation measures *user behavior* (what users do); observability measures *system health* (how the product is performing).

**Why it belongs in the Product Brief:** PMs who define observability requirements before build — not after — get products that are defensible with data, diagnosable when things break, and recoverable before customers notice. Teams that skip this step find themselves reacting to customer complaints rather than detecting and resolving issues proactively.

**At Early Draft:** Skip this section. Observability requirements are defined in collaboration with engineering once the solution approach is committed.

**Observability looks like:**
- You can answer key product questions without asking engineering to dig through logs
- You detect issues before users do, with dashboards and alerts already in place
- You know when things are broken and exactly where in the flow the failure occurs
- You can defend roadmap decisions and prioritization calls with performance data, not guesses

Work with engineering to define the metrics, events, and logs that will help you answer your performance and stability questions, so you can detect issues before customers do. Specifically:

- **Define SLIs and SLOs** where reliability matters (e.g., latency, availability)
- **Simulate usage with observability tools** — can you see what's happening? Do traces and logs show the right flows? Can you detect errors, edge cases, or slow performance?
- **Set up a real-time monitoring dashboard** — define what it should show and who owns it
- **Watch for silent failures** — are errors happening but users aren't complaining? Define how those will be detected
- **Define alerting thresholds** — who gets notified when something breaks, at what severity, and through what channel?

**Additional guidance for AI features:** Observability should include the signals needed to detect degradation, grounding failures, safety issues, and escalation needs.

If observability requirements are complex or involve cross-system dependencies, document the requirements here and link to the engineering spec or runbook for implementation detail.

---

## Section 6: Launch Plan

The launch plan describes how this feature will be introduced to customers and internal teams. It should be scaled to the impact. Considering each [Launch Milestone's purpose](https://wiki.atl.workiva.net/spaces/TP/pages/424519853/Launch+Execution+Process#tab-Launch+Milestones), lay out a tentative launch plan.

**At Early Draft:** State the release strategy (EAP → Beta → GA, or a subset) and the target timeline. Skip milestone-level detail, entry/exit criteria, and CPX coordination specifics — these are Seeking Feedback and In Development content.

**Standard milestone stages:**

| Stage | Goal | Key Entry Criteria | Key Exit Criteria |
|-------|------|-------------------|-------------------|
| **Pre-EAP** | Set the stage | — | Launch milestone plan; external announcement plan |
| **EAP** *(Early Adopter Program)* | Validate MVP; assess for PMF | Messaging framework draft; monetization proposal draft; UAT feedback; target customer list | List of enabled accounts; objections and resolutions documented; internal demo videos; product screenshots; CPX playbook draft |
| **Beta** | Test scalability and commercialization | Messaging framework final; monetization plan final; activation plan; partner enablement; enablement and communication plans; target customer list | List of enabled accounts; enablement kit; implementation guides; product help article (final, translated); help center / FAQ articles; WalkMe |
| **LA** *(Limited Availability)* | Same as GA, limited to specific customers | Same as GA | Same as GA |
| **GA** *(General Availability)* | Execute launch; drive adoption | All prior documentation finalized; all internal communications sent | Community page live; customer email campaigns sent |

**What to document in the Product Brief:**

1. **Release strategy** — State whether the launch will use EAP, Beta, phased rollout with limited availability (LA), or GA, and which customers/partners will be included first. Size the impact (S/M/L/XL). Take into account whether this is a feature, value group, or solution.
2. **Deviations from standard** — If any stage will look different from the [standard entry/exit criteria](https://docs.google.com/spreadsheets/d/1chvfr3Nd9WzwzxuVToS_Lk4V-nTDN03o2f0SRpUztik/edit?gid=0#gid=0), explain why.
3. **Above-standard CPX or Partner involvement** — If this launch requires CPX or partner support beyond the standard CPX playbook draft at EAP exit, call it out explicitly here so PMO and CPX can plan.

**Additional guidance for AI features:** For AI features, the Launch Plan should briefly call out any rollout constraints, safeguards, or phased release choices that are important to the feature's risk level and quality posture. Depending on the feature, this may include:
- Starting with internal users, EAP, or a limited customer set
- Restricting the feature to draft-only or assistive use at first
- Requiring user review before downstream action
- Limiting availability by workflow, customer segment, or permissions
- Noting rollback, disablement, or fallback options if the AI experience degrades

**Good example:**

Release Strategy:
- Launch as an EAP with 5–7 Sustainability customers who already manage framework updates manually today
- In V1, the feature proactively identifies likely outdated tags and prepares guided recommendations so users can quickly apply recommended changes with confidence
- Broader rollout will follow after the team confirms the experience is accurate, understandable, and operationally stable in live usage
- Impact: Medium

Why it's good: Clearly explains how the launch is phased. Shows the safeguards and limits shaping the first release. Aligns rollout scope to the feature's AI risk and maturity. Gives cross-functional teams a realistic picture of how adoption will expand.

For full milestone guidance, refer to the [Workiva Launch Planning Process](https://wiki.atl.workiva.net/spaces/TP/pages/436385422/Launch+Planning+Process).

---

## Section 7: FAQ

A running list of questions posed by the project team or stakeholders, with answers documented by the PM.

**How to use it:**
- Anyone on the project team or in a review can add a question
- The PM is responsible for answering and documenting
- Questions do not get deleted when answered — the FAQ is a record of the questions the team had and how they were resolved
- If a question reveals a gap in the brief, update the relevant section and note in the FAQ that the brief was updated

**Good example:**

> **Q:** Will the framework versioning indicator show up in spreadsheets as well as Explorer?
> **A:** No — V1 will only surface indicators in Explorer. Spreadsheet integration is a future consideration.

Why it's good: Clear, factual answer. Sets boundary for scope (in vs. future). No ambiguity left for engineers or stakeholders.

**Poor example:**

> **Q:** Will the framework versioning indicator show up in spreadsheets as well as Explorer?
> **A:** This depends on whether the platform team finalizes their plans for cell-level versioning. We'll revisit this once their roadmap is clearer.

Why it's poor: Kicks the answer down the road instead of giving clarity. Doesn't state what's true for this release, leaving engineers and stakeholders uncertain. Creates dependency ambiguity instead of drawing boundaries.

---

## Section 8: Decision Log

A chronological record of key decisions made during the project.

**Format:**

| Date | Description |
|------|-------------|
| MM-DD-YY | Decision and rationale |

**What belongs here:** Decisions that changed direction, resolved significant disagreement, or will be hard to reconstruct later. Not every decision — only the ones that matter for the record.

The Decision Log protects the team when priorities shift, personnel changes, or stakeholders revisit closed questions.

---

## Section 9: Resource Links

This section is the map to all supporting documents associated with the Product Brief. Its purpose is to save people from chasing down links or scheduling meetings just to find information.

| Resource | Link |
|----------|------|
| Opportunity Proposal | |
| Prototype | |
| Evaluation Framework | |
| Launch Plan | |

Include available links to: Opportunity Proposal, Jira L1, Figma design, Analytics Dashboard, Job Map, Tech Documentation, UXR Reports, Evaluation Framework, or Project Notebook when they exist.

Keep current — outdated links create confusion. Update this section whenever linked docs change.

---

## Section 10: Approvers

The Approvers section formalizes agreement before work moves into development. Approvers are limited to accountable leaders, with clear names and statuses, so the document reflects real alignment, not just a checklist.

| Reviewer Name | Team / Role | Status |
|---------------|-------------|--------|
| [Name] | Product Leader | Not Started |
| [Name] | Engineering Leader | Not Started |
| [Name] | UX Leader | Not Started |

**Who to include:** Always list the PM Leader and Solution PM Leader. Add additional roles (Engineering, UX, Customer Success, Marketing, Security, Legal) only if they are truly accountable for sign-off.

**Status values:** Not Started / In Progress / In Review / Approved

Approvals signal that the scope, success measures, and constraints are understood and accepted. If scope changes significantly, revisit and refresh approvals.

---

## Section 11: Project Team

The Project Team identifies the core cross-functional team responsible for delivering the feature. It clarifies who is actively involved in building and launching, as distinct from stakeholders or approvers.

| Name | Team / Role |
|------|-------------|
| [Name] | Product Manager |
| [Name] | PMO |
| [Name] | Engineering Manager |
| [Name] | UX Design |
| [Name] | User Research |

**Who to include:** Always list the core roles: Product Owner, Engineering Manager, UX Designer, PMM, and PMO. Add others only if they are active contributors (e.g., UXR, Content Designer).

Limit this section to the people actively driving or contributing to the work day-to-day. Stakeholders belong in the Approvers section. Keep it current so anyone reading the brief knows who to contact for questions.

---

## Quality Checklist

### Before moving to `Seeking Feedback`

**Goal**
- [ ] Concise (1–3 sentences), outcome-focused, no jargon
- [ ] Readable by a smart colleague with no prior context

**Problem and Solution**
- [ ] Problem statement follows the JTBD format exactly
- [ ] Job Executor is specific (not a broad role)
- [ ] Pain points are evidence-based (customer interviews, support tickets, usage data)
- [ ] Solution summary is one to two sentences
- [ ] Problem + Solution read aloud as a single thought
- [ ] AI features: Solution Summary explains the role AI plays and why it is appropriate

**Measuring Success**
- [ ] Objective connects to the Opportunity Proposal and OKR / Key Effort
- [ ] At least one GSM triplet with Goal, Signal, Metric, and Target Range
- [ ] Primary metric is a leading indicator, not a lagging one
- [ ] Total metrics ≤ 5–6
- [ ] Every metric maps to an Amplitude event in the tracking plan
- [ ] AI features: Success measures reflect user value, not just AI interaction

**User Stories** *(if included)*
- [ ] One sentence per story in the correct format
- [ ] In-scope and out-of-scope / future lists both present
- [ ] Link to Figma or prototype included

**KPRs**
- [ ] Organized by functional area
- [ ] Includes both functional behaviors and non-functional constraints
- [ ] Edge cases documented
- [ ] Future items marked with `Future:`
- [ ] Standalone: a reader who skips User Stories can understand what's being built
- [ ] AI features: User review, transparency, fallback behavior, and scope boundaries defined

**AI Use & Quality** *(if applicable)*
- [ ] AI fit rationale completed
- [ ] Initial risk considerations documented
- [ ] AI Quality Owner named
- [ ] Relevant response quality dimensions selected
- [ ] AI feature registered

**Instrumentation**
- [ ] Tracking plan complete for all primary and supporting metrics
- [ ] Every GSM metric has a corresponding Amplitude event
- [ ] Business Question field completed for every event
- [ ] AI features: Instrumentation captures usage, acceptance/rejection, and workflow completion

**Launch Plan**
- [ ] Milestone path named with release strategy
- [ ] Deviations from standard criteria called out
- [ ] Above-standard CPX or Partner needs flagged
- [ ] AI features: Rollout constraints or safeguards noted

**Housekeeping**
- [ ] Approvers listed with correct roles and statuses
- [ ] Project team complete
- [ ] Resource links populated and current

---

## Common Pitfalls

### Problem statement names a feature, not a problem
"Users don't have a versioning indicator" is a solution disguised as a problem. A problem statement describes a real struggle a real person has in their work — not the absence of a capability.

### Solution summary that doesn't respond to the problem
If you can swap the solution summary from one Product Brief into another and it still makes sense, it's too generic. The solution should be the unmistakable answer to this specific problem.

### AI solution summary that says "use AI" without explaining why
"Use generative AI to modernize the experience" tells the reader nothing about what the AI does, why it is appropriate, or what outcome it improves. Describe the role AI plays and connect it to the user's job.

### AI fit assumed instead of explained
If the brief says AI is part of the solution but does not explain why the JTBD is well-suited to AI, the team has not yet justified AI as the right approach.

### GSM goals written as feature delivery statements
"Ship the framework versioning feature" is not a Goal — it's a task. Goals describe outcomes for users, not outputs from the team.

### Metrics without baselines
A target range without a baseline is a guess. If no baseline exists, the first 30 days of data become the baseline — state that explicitly so the team knows when to revisit.

### AI success metrics that measure clicks, not value
"50% of users click the AI feature" tells you nothing about whether the AI helped. Measure task completion, workflow progress, or reduction in rework — not novelty clicks.

### KPRs that describe the UI
"The user clicks a button in the top-right corner that opens a modal" is a wireframe in words. KPRs say what must be true, not how it should look.

### KPRs for AI features that skip user control and transparency
If the brief does not define whether users can review, edit, or reject AI output — or whether AI-generated content is visually distinguishable — the team will make those decisions ad hoc during build. Define them as requirements.

### Tracking plan written after the feature is built
Instrumentation planned after engineering is complete is almost always incomplete. The tracking plan should be written — and reviewed with engineering — before development begins.

### Document status not updated
A brief that says `Early Draft` when it's actually `In Development` gives reviewers the wrong signal and erodes trust in the document as a source of truth.

### FAQ answers that defer instead of deciding
"We'll revisit once the other team's roadmap is clearer" is not an answer. State what is true for this release and note what is deferred. Ambiguity in the FAQ propagates to engineering and design.

---

## Related Skills

- **wk-opportunity-proposal** — For identifying the broader opportunity of the product
- **jtbd-workiva** — For going deeper on the Jobs-to-be-Done framing and ODI methodology used in problem statements
- **product-adoption-workiva** — For the adoption measurement framework that informs success criteria

---

## Guiding Principles

> "The Product Brief is not the source of truth for UX design or engineering architecture. It is the source of truth for what we decided to build, why, and how we'll know if it worked."

> "A problem statement that could apply to any product at any company is not specific enough. Ground it in evidence and name the person."

> "If you can't write a Target Range, you don't yet understand the problem well enough to start building."

> "KPRs tell the team what must be true. Engineering and UX decide how to make it true. The moment KPRs start describing pixels, the PM has crossed into a lane that isn't theirs."

> "For AI features: if the brief does not define what the AI is allowed to do, what it must not imply, and how users stay in control — the team will figure it out during build. That is too late."
