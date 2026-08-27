---
name: opportunity-proposal-workiva
description: "Guides PMs through writing a compelling Workiva Opportunity Proposal — the pre-planning document required before an initiative can be prioritized. Use when starting, drafting, reviewing, or pressure-testing an Opportunity Proposal. Covers all four sections: Executive Summary, Prioritization Context, Product Discovery, and Mock Announcement. Upstream of the Product Brief — what gets approved here becomes the foundation for everything the Product Brief documents."
---

# Opportunity Proposal — Workiva

## Context

An Opportunity Proposal is the argument for prioritization. It is written before an initiative can be funded and placed on the roadmap — currently before annual planning cycles, though Workiva is moving toward more frequent planning cadences.

**The audience is the VP of the solution or product area.** They are reading multiple proposals competing for the same finite resources. The document needs to make its case quickly, clearly, and honestly — including what will be traded away if this initiative is funded.

**The OP is a document of hypotheses, not commitments.** It may be written before OKRs are finalized, before the problem is fully validated, and before a single solution is chosen. That is expected and appropriate. The discipline of writing the OP is what surfaces gaps in understanding early, before resources are committed.

**The OP and the Product Brief are the two halves of a complete planning record.** The OP makes the case; the Product Brief executes against it. Specific fields in each document hand off directly to the other — those handshakes are documented at the bottom of this skill.

---

## When This Skill Activates

An agent uses this skill when:
- A PM is starting or drafting an Opportunity Proposal
- Any section of an OP is being reviewed or pressure-tested
- A PM asks whether their problem statement, solution hypothesis, or confidence case is strong enough
- A PM is preparing for a planning cycle and needs to structure their initiative's argument
- A reviewer is giving feedback on an OP before VP approval

---

## The OP as an Argument

Each section of the OP serves a specific role in the overall argument for prioritization. Before writing, understand what job each section is doing:

| Section | The question it answers |
|---------|------------------------|
| Executive Summary | What is this, and why does it matter? |
| Prioritization Context | What will it cost, and what are we giving up? |
| Product Discovery | How much do we know, and how confident are we? |
| Mock Announcement | What does success look like when it ships? |

A VP who reads all four should be able to make a clear yes/no/not-yet decision. If any section leaves that decision ambiguous, it needs more work.

---

## Section 1: Executive Summary

The Executive Summary is the most important section. In a competitive planning cycle, some proposals get a full read and some get a skim. Write this section assuming it may be the only one your audience gets to.

---

### Title

Name the opportunity in terms the VP audience will immediately recognize. This is not an internal project name or a Productboard ticket title — it is a framing of the opportunity that makes the strategic value obvious.

- Weak: "ESG Framework Update Project"
- Strong: "Real-Time ESG Framework Compliance for Sustainability Managers"

---

### Overview

Two to three sentences. Cover: what this initiative does, who it's for, and the primary benefit it delivers. This is the elevator pitch — specific enough to be meaningful, short enough to read in 15 seconds.

**What good looks like:** A reader who only reads the Overview should be able to accurately summarize the proposal to a colleague. If they'd misrepresent it, the Overview needs to be more precise.

---

### Intended Audience

Name the target users and markets for this initiative. Be specific about:
- Who the users are (internal or external; customers, partners, internal teams)
- Which market segment or customer type this serves (size, vertical, geography if relevant)
- Whether this is a broad-platform initiative or targeted at a specific persona or workflow

Vague audience definitions ("Workiva users") produce vague proposals. The more specifically you can name the audience, the more credibly you can define the problem and the solution.

---

### Opportunity Definition

Name the top two to three opportunities or problems this proposal addresses. This is not a full problem statement — that belongs in Section 3. This is a quick orientation: what are the core gaps this initiative closes?

Use precise language. Each opportunity should be distinct — if two items say essentially the same thing, collapse them.

---

### Business Value

Explain why this initiative is worth doing for the business. This field answers: **"Why should we do this?"**

Cover:
- How this effort addresses the identified opportunities
- How it aligns to Workiva's core goals or strategic direction
- Relevant background data or research that supports the case (link to full sources in Additional Relevant Links in Section 2)

**Business Value is not the same as Confidence Assessment.** Business Value argues for the strategic importance of the opportunity. Confidence Assessment argues for the validity of the approach. Both must be present — they are answering different questions. In practice they sometimes blend; if that happens, verify that both questions have been answered before moving on.

---

### Confidence Assessment

Explain why this is a good idea and why the team is confident the approach is sound. This field answers: **"Why are we confident this is the right thing to do?"**

Include supporting evidence such as:
- Customer research or interview findings
- Quantitative usage or satisfaction data
- Regulatory or compliance requirements
- Security or infrastructure needs
- Competitive dynamics
- Other external drivers

A proposal without evidence in this field is an opinion, not an argument. The strength of the Confidence Assessment is often what separates proposals that get funded from those that get deferred.

---

### Definition of Success

Describe how success will be measured. How will the team know the right problem was solved and users were genuinely helped?

**Important nuance:** This field is where OKR alignment first appears in the Workiva process — but at the time an OP is written, company OKRs may not yet be finalized. This is expected. Write outcome-based language that describes what success looks like for users and the business. Be as specific as possible given what's known. For the current company OKRs, see [context/company-okrs.md](../context/company-okrs.md).

In practice, a well-written Definition of Success often *informs* the OKR development process rather than citing an OKR that already exists. That is a legitimate and common pattern — the OP shapes the planning conversation, it doesn't just respond to it.

At the Product Brief stage, the Measuring Success Objective field will connect back to this definition — by then, the OKR should be finalized and explicitly named.

**What good looks like:**
- Names a user behavior that indicates the problem is solved ("Sustainability Managers can confirm framework compliance without manual verification")
- Names a business outcome that indicates value was delivered ("Reduction in compliance-related support escalations")
- Is specific enough to be falsifiable — someone should be able to look at the outcome and say "yes, we achieved this" or "no, we didn't"

---

## Section 2: Prioritization Context

This is the reality-check section. Where Section 1 makes the case for the opportunity, Section 2 makes the case for feasibility — and honestly acknowledges the cost of saying yes.

---

### Resource Needs

List the cross-functional leaders and teams required to execute this initiative. For each, specify:
- Lifecycle phase required (discovery, development, launch, or multiple)
- Whether the need is technical or product-focused
- Estimated time commitment
- Dependencies on other teams or initiatives
- Any gaps in current capacity, or headcount requests required

Include non-engineering support if applicable: PMM, CPX, PMO, UXR, Legal, Compliance, Partner teams.

Be honest about uncertainty. If resource needs are unclear because discovery isn't complete, say so — and note what discovery work would clarify them.

---

### Trade-offs and Opportunity Costs

Name what will *not* get done if resources are allocated to this initiative.

This is the hardest field to write honestly and the most important one for a VP making resource decisions. A proposal that only argues for its own merits without acknowledging what it displaces is incomplete. The VP already knows the tradeoffs exist — the PM who names them explicitly demonstrates strategic awareness.

**What good looks like:**
- Names specific initiatives or work streams that would be deprioritized or delayed
- Explains the consequence of that deferral (not just the list)
- Does not hedge with vague language like "other backlog items" — be specific about what gets traded away

---

### Tech OKRs

Name the company or team-level OKRs this initiative supports, if known at the time of writing.

Note: This field is distinct from Definition of Success in Section 1. Definition of Success describes what success looks like for users and the product. Tech OKRs name the company-level goal structure this initiative ladders up to. They may overlap in content but serve different purposes — one is user-outcome language, the other is planning-system language.

If OKRs are not yet finalized, note that here and describe the expected OKR category this initiative will support.

For the current company OKRs, see [context/company-okrs.md](../context/company-okrs.md). Use the objective names and KR language from that file — do not paraphrase or invent OKR language.

---

### Target Quarter Completion Date

State the target quarter for completion. This is especially important for:
- Customer commitments that have been made or are being discussed
- Coordinated launches with partner teams or external announcements
- Regulatory or compliance deadlines

If no hard date exists, state the preferred quarter and the rationale.

---

### Key Risks

Name the risks that could prevent this initiative from succeeding. For each risk, include a known mitigation strategy if one exists. If no mitigation is known yet, say so — an acknowledged unknown is more credible than a gap left unflagged.

Categories to consider:
- Technical complexity or dependency risks
- Resource availability risks (key personnel, team capacity)
- Market or customer adoption risks
- Regulatory or compliance risks
- Discovery gaps (the problem or solution is not yet validated)
- Dependency on decisions or work outside this team's control

---

### Additional Relevant Links

Link to supporting artifacts:
- Research learning plans or study findings
- Competitive analysis
- Adoption metrics or product analytics
- Customer satisfaction indicators (NPS, CSAT, support ticket data)
- Any other evidence cited in the Executive Summary

This section turns the OP into a navigable record. Reviewers who want to go deeper should be able to follow the links.

---

## Section 3: Product Discovery

This section documents the current state of discovery — how much is known, and how confident the team is in what it knows. It is intentionally positioned as a snapshot, not a conclusion.

**The Phase of Discovery framing is a signal to the reader.** A proposal in problem discovery is an earlier-stage argument than one in solution discovery. The VP should calibrate their expectations accordingly — and the PM should calibrate the level of specificity in the Problem Statement and Solution Hypothesis to match the actual state of knowledge.

---

### Phase of Discovery

Name the current phase:
- **Problem discovery** — The team is still validating that the problem is real, significant, and worth solving. The Problem Statement may be directional. Solution Hypotheses are early.
- **Solution discovery** — The problem is validated. The team is exploring and testing approaches to solving it. Solution Hypotheses are more developed.

Include links to learning plans or working documents that capture ongoing discovery work.

---

### Problem Statement

If a problem statement has been written, use the JTBD format:

> For [Job Executor], significant unmet needs exist in the core functional job of [job]. Specifically, when attempting to [job step] they consistently struggle to [desired outcome(s)]. These challenges frequently lead to [pain point 1], [pain point 2], [pain point 3].

**The OP problem statement is intentionally broader than the Product Brief version.** At this stage, the PM has completed foundational problem discovery — enough to know the right user, the right job, and the core pain — but solution discovery has not yet happened. The problem statement here frames the opportunity space, not the precise scope of a solution.

The problem statement will narrow during the Product Brief process, as solution discovery sharpens understanding of the specific job step, the exact friction, and the evidence base. A broad OP problem statement that accurately reflects the current state of knowledge is more credible than a narrow one built on assumptions.

If discovery is still very early and a full problem statement cannot yet be written, state that explicitly — note what's being learned and what evidence is still needed. The Phase of Discovery field exists precisely to calibrate the reader's expectations.

The Product Brief will contain the refined, narrowed version of this problem statement, grounded in the solution discovery work that follows OP approval.

---

### Solution Hypothesis

Write one or more solution hypotheses. Multiple hypotheses are appropriate and expected at this stage — the OP is not a commitment to a specific solution.

**Format:**
> We believe [approach or capability] is a better way of working because [mechanism — what it enables or how it works differently from today].

**Strong example:**
> We believe AI-driven companions is a better way of working because these agents can automatically collect, structure, compare, and validate information, thereby producing audit-ready reports faster and with higher accuracy.

**What makes a hypothesis strong:**
- Names a specific approach (not "we'll improve the experience")
- Explains the mechanism — *why* this approach works, not just *what* it does
- Is falsifiable — there is some observable outcome that would confirm or disprove it

The Product Brief's Solution Summary is the committed version of one of these hypotheses — the one the team chose to build after discovery validated the approach.

---

## Section 4: Mock Announcement

The Mock Announcement is a press release written as if the initiative has already shipped successfully. It is the most clarifying exercise in the entire document.

If you can write a compelling headline and describe genuine customer benefits, the opportunity is real and the value proposition is clear. If the announcement reads vague or generic, the proposal is not ready — either the problem isn't specific enough, or the solution hasn't been thought through to the point of real customer impact.

This technique is borrowed from Amazon's "working backwards" method: define what you're building by writing the announcement first, then work backwards to the requirements.

---

### Announcement

Write a mock press release structured as follows:

**Headline** — One sentence that a customer would read and immediately understand the value. Not an internal project name. Not "Workiva announces new feature." A headline that names a problem solved or an outcome achieved.

- Weak: "Workiva Releases Framework Versioning Indicator"
- Strong: "Workiva Eliminates Compliance Guesswork with Real-Time ESG Framework Version Alerts"

**Date** — The target launch date or quarter, formatted as if published.

**Target Customer** — One to two sentences describing who this is for and why they care. This should match the Intended Audience in Section 1 — if it doesn't, one of them needs to be revised.

**Benefits** — Two to three specific, customer-facing benefits. Written in terms of what the customer can now do or avoid — not in terms of features added.

**Top 2–3 Customer Problems and How the Solution Addresses Them** — For each problem, a brief statement of the pain and a direct description of how the solution resolves it. This is the heart of the announcement and the clearest signal of whether the problem-solution pairing is tight.

---

### Draft Quotes

Write potential quotes from two to three voices that would appear in a real press release:
- A Workiva leader (VP, CPO, or CEO) — speaking to strategic importance or market leadership
- A customer or partner — speaking to the problem they faced and how the solution changed their work
- An internal stakeholder (optional) — CPX, Sales, or a domain expert who can speak to customer impact

Quotes do not need to be approved or real at this stage — they are drafts that clarify what champions of this initiative would say. If you cannot write a credible customer quote, it may indicate the customer value proposition needs more development.

---

### Call to Action / Next Steps

Describe how the audience engages with or gets started on this initiative. This closes the announcement and gives the OP a forward-looking orientation.

At the OP stage, the call to action is often internal — for example:
- "Teams interested in EAP participation should contact [PM] by [date]"
- "Feedback on this proposal should be directed to [PM] before [planning deadline]"
- "Discovery interviews are scheduled for [timeframe] — CPX can nominate customer participants through [channel]"

---

## The Handshake: OP → Product Brief

These fields connect directly from the Opportunity Proposal to the Product Brief. When starting a Product Brief, the PM should open the approved OP and map these explicitly:

| Opportunity Proposal | → | Product Brief |
|---------------------|---|---------------|
| Definition of Success | → | Measuring Success — Objective (link to OP; OKR should now be finalized) |
| Problem Statement (Section 3) | → | Problem Statement (refined, evidence-validated) |
| Solution Hypothesis (chosen) | → | Solution Summary (committed) |
| Resource Needs | → | Project Team |
| Target Quarter | → | Launch Plan — milestone path |
| Key Risks | → | Decision Log (risks that resolved) + Launch Plan (risks that remain) |

If the Product Brief cannot be traced back to the OP on these fields, one of two things is true: the OP was not approved before the brief was started, or the initiative has changed direction and the OP needs to be updated.

---

## Quality Checklist

### Before submitting for VP review

**Executive Summary**
- [ ] Title names the opportunity in terms the VP audience will recognize
- [ ] Overview covers what, who, and primary benefit in 2–3 sentences
- [ ] Intended Audience is specific — not "Workiva users"
- [ ] Opportunity Definition names 2–3 distinct problems (not a laundry list)
- [ ] Business Value and Confidence Assessment answer different questions — both are present
- [ ] Definition of Success is specific enough to be falsifiable

**Prioritization Context**
- [ ] Resource Needs names teams, phases, and time commitments — not just a list of functions
- [ ] Trade-offs and Opportunity Costs names specific work that will be displaced
- [ ] Tech OKRs noted (or explicitly flagged as TBD with expected category)
- [ ] Target Quarter stated with rationale
- [ ] Key Risks includes mitigation strategies where known; gaps are flagged honestly
- [ ] Supporting links are populated

**Product Discovery**
- [ ] Phase of Discovery named — reader knows how to calibrate the proposal
- [ ] Problem Statement in JTBD format (or explicitly noted as in-progress if still in problem discovery)
- [ ] At least one Solution Hypothesis with mechanism explained

**Mock Announcement**
- [ ] Headline names an outcome, not a feature
- [ ] Customer benefits are customer-language, not product-language
- [ ] Problem-solution pairs are tight — each solution directly addresses its paired problem
- [ ] At least one draft quote (customer or leadership)
- [ ] Call to action gives the reader a concrete next step

---

## Common Pitfalls

### Business Value and Confidence Assessment say the same thing
These are two different arguments. Business Value makes the case for the opportunity. Confidence Assessment makes the case for the approach. If they read as duplicates, one of them isn't doing its job.

### Trade-offs written vaguely
"Other backlog work" is not a trade-off statement. A VP making a resource decision needs to know specifically what gets deprioritized and what the consequence is. Vague trade-off language signals the PM hasn't thought through the opportunity cost.

### Problem Statement at solution-discovery maturity, problem-discovery evidence
A polished, specific problem statement built on thin evidence is more dangerous than a directional one that accurately reflects the current state of knowledge. The phase of discovery signal exists precisely to set the right expectations.

### Mock Announcement that reads like internal documentation
If the headline contains the word "functionality," "module," "workflow," or any Workiva-internal terminology a customer wouldn't use, it's been written for an internal audience. Write the announcement for the customer — then verify it still makes sense to the VP.

### Definition of Success that can't be measured
"Users will be delighted" is not a definition of success. Name a behavior, an outcome, or an indicator that would tell the team, post-launch, whether the right problem was solved.

### OP written after the decision was already made
An Opportunity Proposal written to ratify a decision that's already been made produces brittle planning artifacts. The Trade-offs and Confidence Assessment sections, in particular, will be sanitized versions of reality. VPs notice this. The OP's value is in the honest articulation of uncertainty before commitment — not the documentation of certainty after it.

---

## Related Skills

- **product-brief-workiva** — The downstream document; the Product Brief executes what the OP proposed
- **product-adoption-workiva** — For framing the Definition of Success using the five adoption dimensions
- **strategic-storytelling** — For crafting the narrative arc of the Executive Summary and Mock Announcement
- **positioning-craft** — For sharpening the Mock Announcement headline and customer benefits
- **exec-comms** — For presenting the OP to VP-level audiences
- **influence-craft** — For building the coalition needed to get an OP funded

---

## Guiding Principles

> "An Opportunity Proposal is an argument, not a description. Every field should be doing work to answer the question: why should we fund this instead of something else?"

> "The Trade-offs and Opportunity Costs field is the most honest signal of a PM's strategic maturity. The PM who can clearly name what they're giving up to fund what they're proposing is someone a VP can trust."

> "If you can't write a compelling customer quote for the Mock Announcement, the customer value proposition isn't clear enough to build from."

> "The OP may inform the OKR rather than reference it. That is not a process failure — it is the discovery process working as intended."
