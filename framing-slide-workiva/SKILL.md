---
name: wk-framing-slide
description: Generates structured project framing slides using Workiva's problem-focused template format. Use when starting projects, creating project proposals, presenting to stakeholders, or when the user mentions "framing slide", "project framing", "problem statement slide", or needs to communicate project context. Follows the When/Who/Why/So What structure with OKR and metrics integration.
---

# Workiva Project Framing Slide

## Context

A framing slide is the foundational document that establishes shared understanding of a project's purpose, scope, and impact before detailed planning begins. It answers the essential questions stakeholders need to evaluate and support an initiative: What problem are we solving? Who is affected? Why does this matter? What will success look like?

**Framing slides precede detailed project work.** They are used in stakeholder presentations, project kickoffs, and approval processes to establish context and alignment. A well-crafted framing slide enables informed decision-making about resource allocation, priority, and approach.

**Two primary template formats are available:**

1. **Problem-focused template** (When/Who/Why/So What) — Best for user-facing problems and product initiatives
2. **Project-focused template** (Team/Problem/Outcome/OKRs) — Best for internal process improvements and operational initiatives

---

## When This Skill Activates

Agents use this skill when:

- Starting a new project and need to establish context and alignment
- Creating project proposals or stakeholder presentations
- User asks for a "framing slide", "project framing", or "problem statement slide"
- Preparing for project kickoffs or approval meetings
- Need to communicate project context clearly and concisely
- Converting informal project ideas into structured presentations

---

## Information Gathering Protocol

**CRITICAL: Never guess or hallucinate project details.** Always gather complete information from the user before generating content.

### Required Information for All Templates

**Project Basics:**

- Project name and brief description
- Target timeline/launch date
- Team or department leading the initiative

**Problem Definition:**

- Specific problem being addressed
- Who experiences this problem (personas, roles, stakeholders)
- Current pain points and their consequences
- Why this problem needs solving now (urgency factors)

**Solution and Impact:**

- Proposed approach or solution direction
- Expected outcomes and benefits
- Success metrics and measurement approach
- Stakeholder impact (customers, partners, employees, Workiva)

### Template-Specific Information

**For Problem-Focused Template:**

- ICP (Ideal Customer Profile) details with tier classification (Gold/Silver/Bronze)
- Buyer personas (CFO, CAE, etc.) with tier classification
- User roles (Internal Audit, External Audit) with tier classification
- JTBD (Jobs to be Done) context if available
- Regional/market scope (North America, EMEA, etc.)
- Market segment (MidMarket, Enterprise, etc.)

**For Project-Focused Template:**

- Team composition and roles
- Technical constraints or dependencies
- Risk assessment and mitigation strategies
- Next steps and timing details

### Information Gathering Process

1. **Start with available context** — Use any project information already provided
2. **Identify gaps systematically** — Compare available info against required fields
3. **Ask targeted questions** — Request only missing critical information
4. **Offer informed suggestions** — Suggest realistic options based on Workiva context, but always confirm with user
5. **Validate completeness** — Ensure all template sections can be populated before generating

**Example clarifying questions:**

- "What specific problem does this project address?"
- "Who are the primary users/stakeholders affected?"
- "What's driving the urgency to solve this now?"
- "How will you measure success?"
- "What's your target timeline?"

---

## Template 1: Problem-Focused Format

Use this template for user-facing problems, product initiatives, and customer-impacting projects.

### Structure

**Header:**

- Project Name (with Metal/Strategic designation if applicable)
- Target launch date (e.g., "Q1 2026")

**Left Column:**

**When**

- Target launch date: [Specific quarter/date]

**Who**

- ICP: [Name] (Gold) and [Name] (Bronze/Silver)
- Buyer: [Role] (Gold) and [Role] (Silver)
- User Role: [Role] (Gold) and [Role] (Bronze)
- JTBD: [Job description] (Gold)
- Region: [Geographic scope] (Gold) and [Region] (Platinum)
- Market: [Market segment]

**Why**

- Plain language description of why this is an important problem to solve.

**Why Now**

- Plain language description of why we need to solve this problem now (vs later or never).

**Right Column:**

**So What**

- How does this matter to:
  1. Customers
  2. Partners
  3. Employees
  4. Workiva
  5. Other stakeholders

**How Will We Wow Them**

- 1. Customers
- 1. Partners
- 1. Employees
- 1. Other stakeholders

**Second Page (Optional):**

**OKR**

- [Specific experience metric]: [Target number] signed contracts for GRC CM / AE solutions

**Goal, Signals & Metrics**

- Metric, target, and why it matters. Specify measurable KPIs for team to track progress

---

## Template 2: Project-Focused Format

Use this template for internal improvements, operational initiatives, and process-focused projects.

### Structure

**Header:**

- Project Title: [Name] • [Phase]

**Left Column:**

**Team**

- [Team/Department name]
- [Additional context about team composition]

**Problem Statement**

- [Brief description of current state problem]
- [Detailed explanation of the problem, including current pain points and their impact]

**Right Column:**

**Project Outcome**

- [High-level description of what success looks like]
- [Additional context about expected benefits and improvements]

**Target User**

- [Primary user/beneficiary]
- [Additional context about who benefits from this solution]

**Next Steps / Timing**

- [Immediate next actions and timeline]

**Bottom Section:**

**OKRs/KPIs/Objectives**

- [Specific goal or objective]
- [Additional objectives if applicable]

**Measure**

- [How success will be measured]
- [Quantitative and qualitative measures]

**Impact**

- [Expected positive outcomes and benefits]
- [Broader organizational impact]

**Risk**

- [Key risks and potential challenges]
- [Mitigation strategies if known]

---

## Content Guidelines

### Writing Principles

**Clarity and Conciseness**

- Use plain language accessible to all stakeholders
- Avoid jargon, acronyms without definition, or technical terminology
- Keep bullet points concise and scannable
- Write for executives who need to make decisions quickly

**Evidence-Based Content**

- Ground problem statements in real evidence: customer feedback, support tickets, usage data, market research
- Cite specific sources when possible
- Quantify impact where data is available
- Avoid assumptions or hypothetical scenarios

**Stakeholder Alignment**

- Frame benefits in terms relevant to each stakeholder group
- Connect to broader company OKRs and strategic initiatives
- Address "what's in it for me" for each audience
- Anticipate and address potential objections

### Tier Classifications (Problem-Focused Template)

Use Workiva's standard tier system:

- **Gold**: Primary/highest priority segment
- **Silver**: Secondary priority segment  
- **Bronze**: Tertiary priority segment
- **Platinum**: Premium/strategic segment (when applicable)

### Metrics and Success Criteria

**Good metrics are:**

- Specific and quantifiable
- Tied to user outcomes, not just feature usage
- Measurable within reasonable timeframes
- Connected to broader business objectives

**Examples:**

- "Reduce time to complete SOX testing by 30%"
- "Increase user activation rate from 60% to 75%"
- "Achieve 85% user satisfaction score in post-implementation survey"

---

## Quality Checklist

### Before Finalizing Content

**Problem Definition**

- Problem is specific and evidence-based
- Stakeholder impact is clearly articulated
- Urgency/timing rationale is compelling
- Solution approach is appropriate to problem scope

**Stakeholder Alignment**

- All relevant stakeholder groups are identified
- Benefits are framed appropriately for each group
- Potential objections are anticipated and addressed
- Connection to company strategy is clear

**Metrics and Success**

- Success metrics are specific and measurable
- Metrics connect to user outcomes, not just outputs
- Timeline for measurement is realistic
- Baseline data or estimation approach is identified

**Presentation Quality**

- Content is concise and scannable
- Language is accessible to all stakeholders
- Visual hierarchy supports quick comprehension
- All required template sections are complete

---

## Output Format

Important: Generate the framing slide content in clean markdown format with clear section headers and consistent formatting. Structure the output to be easily copyable into presentation software.

**Example output structure:**

```markdown
# Project Name (Metal)
*Target launch date: Q1 2026*

## When
Target launch date: Q1 2026

## Who
• ICP: Name (Gold) and Name (Bronze)
• Buyer: CFO (Gold) and CAE (Silver)
[etc.]

## Why
[Problem description]

## Why Now
[Urgency rationale]

## So What
How does this matter to:
1. Customers: [Impact]
2. Partners: [Impact]
[etc.]
```

---

## Common Pitfalls to Avoid

### Problem Definition Issues

- **Vague problem statements** — "Users struggle with reporting" vs. "Sustainability Managers spend 40+ hours manually reconciling ESG data across 15+ systems for quarterly reports"
- **Solution disguised as problem** — "Users don't have a dashboard" vs. "Users cannot quickly identify which controls are failing"
- **Assumptions without evidence** — Always ground problems in real data or feedback

### Stakeholder Misalignment

- **Generic benefits** — "Improves efficiency" vs. "Reduces month-end close time from 10 days to 6 days"
- **Missing stakeholder groups** — Consider all affected parties: users, buyers, IT, compliance, etc.
- **Unclear value proposition** — Each stakeholder should understand their specific benefit

### Metrics and Success Issues

- **Vanity metrics** — "Increased usage" vs. "Reduced time to complete audit procedures"
- **Unmeasurable goals** — "Better user experience" vs. "User satisfaction score >4.0/5.0"
- **No baseline** — Always establish current state for comparison

### Presentation Problems

- **Information overload** — Framing slides should be digestible in 2-3 minutes
- **Technical jargon** — Write for the least technical person in the room
- **Missing context** — Always explain why this matters now

---

## Related Skills

- **wk-product-brief** — For detailed project planning after framing is approved
- **wk-opportunity-proposal** — For business case development and funding requests

---

## Guiding Principles

> "A framing slide should enable any stakeholder to understand the project's purpose and importance in under 3 minutes."

> "Ground every problem statement in evidence. If you can't cite the source of the problem, you don't yet understand it well enough to solve it."

> "Frame benefits in the language each stakeholder cares about. CFOs care about efficiency and risk. Users care about their daily work getting easier."

> "The best framing slides answer the unasked question: 'Why should I care about this project?'"

