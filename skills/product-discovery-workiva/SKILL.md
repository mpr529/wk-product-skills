---
name: product-discovery-workiva
description: Guides PMs through structured product discovery at Workiva — from understanding customers through problem distillation to solution discovery. Use when planning or running discovery activities, interviewing customers, synthesizing research, facilitating brainstorming sessions, or deciding when discovery is strong enough to write a Problem Statement or Solution Hypothesis in an Opportunity Proposal. Covers customer models, interviewing, problem distillation, solution discovery, facilitation, and discovery cadence.
---

# Product Discovery — Workiva

## Context

Discovery is the work of understanding whether you are solving the right problem before committing to building a solution. It explores **value, usability, feasibility, and viability**. It is focused on learning fast and iterating through customer feedback.

Delivery focuses on **scalability, reliability, performance, and maintainability**. It begins after a strong solution has been identified through discovery.

> Discovery validates the *right thing to build*. Delivery builds the *thing right*.

**Discovery is not a phase — it is a practice.** It runs alongside delivery. Teams that only do discovery at the beginning of a project and then stop are doing problem discovery, not product discovery.

**Discovery feeds the Opportunity Proposal and Product Brief.** The Phase of Discovery field in the Opportunity Proposal is a direct signal of how much discovery has been completed. A Problem Statement, Solution Hypothesis, and Confidence Assessment in an OP that are not grounded in discovery work are opinions, not evidence. This skill is how you build that evidence.

---

## When This Skill Activates

An agent uses this skill when:
- A PM is planning or running customer research or interviews
- A team is synthesizing research into a problem statement
- A brainstorming or prioritization session needs structure
- A PM is deciding whether discovery is complete enough to write an Opportunity Proposal
- A facilitated discovery session (in-person or virtual) needs an agenda
- A PM asks how to move from problem discovery to solution discovery

---

## Core Frameworks

### 1. Customer Models: Segments → Archetypes → Personas

Before discovery can produce reliable insights, the team needs a shared model of who they are learning about. Three levels of customer understanding build on each other:

**Segments** — Groups of users defined by shared observable traits (industry, company size, role, geography, product usage pattern). Segments answer: *who are the people we're studying?*

**Archetypes** — Behavioral patterns that cut across segments. An archetype describes how a type of user approaches their work — their habits, workarounds, goals, and frustrations — not just who they are demographically. Archetypes answer: *how do these people work?*

**Personas** — Fictional, data-grounded profiles that blend a segment and an archetype into a named, specific character. Personas make discovery insights tangible and memorable for the team. A persona is only as good as the research behind it. Personas answer: *who is the specific person we're building for?*

**Use this progression:** Don't start with personas. Start with segments (who exists), develop archetypes through research (how they behave), then synthesize personas when patterns are strong enough to name.

---

### 2. Interviewing

Customer interviews are the primary tool for problem discovery. They surface what customers struggle with, how they currently work, and what outcomes they're trying to achieve — information that can't be inferred from usage data alone.

**Interview Basics:**
- Ask open-ended questions — questions that start with "tell me about," "walk me through," or "what happened when..." not "do you" or "would you"
- Ask about real past experiences, not hypothetical future behavior — "tell me about the last time you filed a quarterly report" not "would you use a feature that..."
- Avoid leading questions — any question that contains the answer you're hoping to hear
- Let silence do the work — uncomfortable pauses often produce the most honest answers

**Advanced Interviewing:**
- **Layering** — follow every interesting signal with "tell me more about that" or "why did that matter to you?" until you reach the underlying motivation
- **Probing** — when a customer mentions a workaround, a tool, or a frustration in passing, stop and explore it — those asides often contain the real problem
- **Synthesizing on the fly** — at the end of an interview, reflect back what you heard: "It sounds like the hardest part is X — is that right?" This validates your understanding in real time

**Who should be in the room:** Discovery interviews are most valuable when cross-functional. When a PM, UX designer, and engineer hear the same customer conversation, they each notice different things. Build in a debrief immediately after each interview while it's fresh. See Framework 3 (Product Trio) for how to structure this.

---

### 3. The Product Trio

Discovery done by one person produces one perspective. Discovery done by the right three people produces better decisions faster — because each brings a lens the others don't have.

**The three roles:**
- **Product Manager** — evaluates business viability: is this opportunity worth pursuing? Does solving it align to company goals and make business sense?
- **UX Designer** — evaluates desirability and usability: do customers actually want this? Can they use it intuitively?
- **Engineer** — evaluates feasibility: can this be built? What are the real technical constraints and opportunities?

**The operating model:** All three participate in customer interviews together. All three synthesize research together. All three generate and critique solution concepts together. Discovery that is handed off between these roles — PM interviews, then briefs designer, who briefs engineer — loses information at every handoff and produces disconnected decisions.

**Why this matters for Workiva:** The Product Trio model means discovery is not a PM deliverable that gets thrown over a wall. It is a shared activity that creates shared understanding. Teams that discover together build together with less rework, fewer surprises, and stronger product instincts over time.

**Practical note:** Full trio participation in every interview is the ideal. When it isn't possible, rotate who attends and share interview recordings or debrief notes the same day. The debrief is non-negotiable — it is where individual observations become team understanding.

---

### 4. Problem Discovery and Distillation



Raw interview output is not a problem statement. Distillation is the work of turning observations into patterns, and patterns into a crisp, actionable problem definition.

**Problem Discovery Activities:**
- **Affinity mapping** — cluster interview observations by theme; the themes that accumulate the most observations point to the highest-frequency problems
- **Journey mapping** — trace the customer's end-to-end workflow to locate where friction occurs and where the team's product fits (or doesn't) in that workflow
- **Tension surfacing** — identify the forces pulling customers in conflicting directions (e.g., speed vs. accuracy, compliance vs. flexibility); tensions often reveal the deepest problems

**Problem Distillation — WHO / WHAT / WHY:**

After synthesis, test whether you can answer three questions with confidence:
- **WHO** is experiencing the problem? (specific persona, not "users")
- **WHAT** are they struggling to do? (specific job step, not "the product")
- **WHY** does it matter? (the consequence — compliance risk, lost time, damaged trust)

If you can't answer all three clearly, discovery isn't complete.

**Pattern + Tension + Impact:**

The strongest problem statements are built from three elements:
- **Pattern** — something that happens consistently across multiple customers ("every sustainability manager we interviewed had to manually cross-reference framework versions")
- **Tension** — a force making the pattern worse or making it hard to solve ("frameworks update mid-reporting cycle, but the tool has no versioning indicator")
- **Impact** — the consequence of the pattern and tension going unresolved ("compliance errors, rework, eroded trust in reported data")

A problem statement built from Pattern + Tension + Impact is evidence-based, not assumed.

**Reframing Feature Requests:**

Customers often present solutions, not problems. "We need a dashboard" is a solution. "Can you add a filter?" is a solution. When a feature request arrives, reframe it: *what is the customer trying to accomplish that they believe this feature would help with?* That's the real problem to discover.

---

### 5. Solution Discovery

Solution discovery begins after the problem is validated — after you have evidence (not just a hypothesis) that the problem is real, significant, and worth solving. The goal is to generate and test multiple solution directions before committing to one.

**The Mindset Shift:**
- From certainty to curiosity — treat every solution as a hypothesis, not a plan
- From building to learning — the goal of this phase is to invalidate bad ideas cheaply, not to build the right idea fully

**Key Solution Discovery Activities:**

**Crazy 8s** — A rapid ideation exercise. Each participant sketches 8 different solution concepts in 8 minutes. Forces quantity over quality and surfaces ideas that careful thinking would filter out before they're expressed. Use when the team is converging too quickly on one solution or when ideation feels blocked.

**Storyboarding** — Extend the most promising concepts from Crazy 8s into a sequence of steps showing how a user would experience the solution. Storyboards reveal gaps and friction in solution concepts before any design or engineering work begins.

**Prioritizing which solutions to explore:** Use an Impact/Effort matrix to decide which solution concepts to invest in exploring further. High impact, low effort concepts go first. Don't build the Effort axis on assumptions — ask engineering.

---

### 6. Brainstorming Techniques

Structured brainstorming produces better ideas than open discussion. Use these techniques to get more from team ideation sessions:

**SCAMPER** — A systematic prompt for generating variations on an existing idea:
- **S**ubstitute — what could be replaced?
- **C**ombine — what could be merged?
- **A**dapt — what could be borrowed from elsewhere?
- **M**odify / Magnify — what could be changed or amplified?
- **P**ut to other uses — what else could this do?
- **E**liminate — what could be removed?
- **R**everse / Rearrange — what if the order or structure changed?

**Worst Idea First** — Generate the worst possible solution to the problem deliberately, then invert each bad idea into a good one. Removes inhibition and often surfaces surprisingly useful approaches.

**Role Storming** — Generate ideas from the perspective of a specific person: "How would a customer success manager solve this?" "How would a new Workiva customer solve this on day one?" Forces the team outside their own perspective.

**6 Thinking Hats** — Structure a team discussion by assigning one thinking mode at a time: facts (white), emotions (red), caution (black), optimism (yellow), creativity (green), process (blue). Prevents the loudest voice from setting the tone and ensures all angles get time.

---

### 7. Discovery Cadence

Discovery work without a cadence becomes episodic and reactive. Structure it with recurring rhythms so it stays active alongside delivery.

**Weekly:** Set a discovery goal for the week. Run research activities (interviews, observation, usability tests). Synthesize findings as a cross-functional team. Identify what changed in your understanding.

**Sprint-based:** Frame each sprint's discovery work as: problem space exploration → insights → validate. At sprint end, share what was learned — not just what was built.

**Monthly:** Review the full body of evidence collected. Pressure-test current assumptions against what you've learned. Decide whether the problem space or solution direction needs to shift.

**Discovery Rituals** — small habits that keep the team connected to customers:
- **Assumption reviews** — regularly surface and re-examine the assumptions underlying current decisions
- **Insight share-outs** — brief team sessions where recent research findings are shared across the project team
- **Customer quote of the week** — a single verbatim customer quote shared with the team each week; keeps the customer voice present without requiring everyone to read full research reports

---

## Decision Trees: Discovery Readiness

Discovery feeds two different documents at two different levels of maturity. The readiness bar is different for each.

```
READY TO WRITE AN OPPORTUNITY PROPOSAL?
(Problem Discovery level — broad, foundational)
│
├─ Can you name a WHO? ───────────────────────NO──→ More customer model work needed
│  (specific persona, not just a segment)           (segments → archetypes → personas)
│  YES ↓
│
├─ Do you have foundational evidence ─────────NO──→ More interviews needed
│  of the WHAT?                                     (aim for 3+ interviews confirming
│  (customers struggle in this space)               the problem exists)
│  YES ↓
│
├─ Can you describe the WHY? ─────────────────NO──→ Deeper probing needed
│  (consequences — even at a high level)            (surface symptoms, not just features)
│  YES ↓
│
└─ READY TO WRITE OPPORTUNITY PROPOSAL
   Phase of Discovery: Problem Discovery
   Problem Statement: broad, foundational JTBD framing
   Solution Hypothesis: directional ("We believe X because Y")
   Note: The problem statement will be broader here than in the Product Brief.
         Solutioning happens during the Product Brief process, not before the OP.
```

```
READY TO WRITE A PRODUCT BRIEF?
(Solution Discovery level — specific, committed)
│
├─ Is the OP approved and funded? ───────────NO──→ Complete the OP process first
│  YES ↓
│
├─ Is the problem statement narrowed? ───────NO──→ More problem distillation needed
│  (specific job step, specific persona,            (run WHO/WHAT/WHY + Pattern/
│  specific evidence base)                          Tension/Impact)
│  YES ↓
│
├─ Have you explored >1 solution ────────────NO──→ Run Crazy 8s or storyboarding
│  direction with the Product Trio?                 before committing to one approach
│  YES ↓
│
├─ Can you write a Solution Hypothesis ──────NO──→ More solution discovery needed
│  with a mechanism ("because...") ?               (storyboard or prototype
│  YES ↓                                            the top concepts)
│
└─ READY TO WRITE PRODUCT BRIEF
   Problem Statement: narrowed, evidence-based JTBD (more specific than the OP)
   Solution Summary: the committed version of the chosen hypothesis
   Phase of Discovery: Solution Discovery
```

---

## Action Templates

### Template 1: Interview Moderation Guide

```markdown
# Interview Moderation Guide: [Study Name]

## Research Goal
What one question are we trying to answer through this research?
[e.g., "What makes quarterly ESG reporting painful for Sustainability Managers?"]

## Participant Profile
- Role: [specific title]
- Context: [what makes them the right person to interview]
- Recruitment criteria: [how selected]

## Warm-Up (5 min)
- Tell me about your role and what a typical week looks like.
- How long have you been in this role?
- Walk me through the last time you [relevant task].

## Core Questions (30–40 min)
[Write 5–7 open-ended questions. Prioritize the most important — you may not get to all of them.]

1. Tell me about the last time you [core job step]. What happened?
2. What was the hardest part of that process?
3. What did you do when [point of friction]?
4. Walk me through what you use today to [solve the problem they just described].
5. What would have to be different for that to feel easy?

## Probing Prompts (use throughout)
- Tell me more about that.
- Why did that matter?
- What did you do next?
- How often does that happen?
- Who else is affected when that happens?

## Close (5 min)
- Is there anything about [topic] we didn't cover that you think is important?
- Is there someone else you'd recommend we talk to?

## Post-Interview: Debrief Grid
| What surprised us | What confirmed existing beliefs | New questions raised |
|-------------------|---------------------------------|----------------------|
| [observation]     | [observation]                   | [question]           |
```

---

### Template 2: Problem Distillation — Pattern / Tension / Impact

Use this after synthesizing 3+ interviews to build toward a JTBD problem statement.

```markdown
# Problem Distillation: [Problem Space Name]

## WHO
Specific persona: [name and role]
Context: [what makes them the right user for this problem]

## WHAT (the job step where struggle occurs)
When attempting to: [specific task or job step]
They consistently struggle to: [desired outcome they cannot reach]

## WHY IT MATTERS
**Pattern:** [Something that happens consistently across multiple customers]
e.g., "Every sustainability manager we interviewed manually cross-referenced framework versions"

**Tension:** [The force making the pattern worse or hard to resolve]
e.g., "Frameworks update mid-cycle but the product has no versioning indicator"

**Impact:** [The consequence of the pattern + tension unresolved]
e.g., "Compliance errors, manual rework, eroded trust in reported data"

## JTBD Problem Statement (draft)
For [WHO], significant unmet needs exist in the core functional job of [job].
Specifically, when attempting to [WHAT/job step] they consistently struggle
to [desired outcome]. These challenges frequently lead to [Impact 1],
[Impact 2], [Impact 3].

## Evidence Base
| Interview participant | Signal observed | Direct quote |
|-----------------------|-----------------|--------------|
| [role/segment]        | [behavior]      | "[verbatim]" |
| [role/segment]        | [behavior]      | "[verbatim]" |
| [role/segment]        | [behavior]      | "[verbatim]" |

## Confidence Level
- [ ] Problem validated (3+ independent interviews confirming the pattern)
- [ ] Impact confirmed (customers named consequences unprompted)
- [ ] Feature request reframed (we are describing the problem, not a solution)
```

---

### Template 3: Solution Discovery Session

Use to structure a Crazy 8s → Storyboard → Prioritization session with the cross-functional team.

```markdown
# Solution Discovery Session: [Problem Space]

**Date:** [date]
**Participants:** PM, UX, UXR, Engineering (recommended cross-functional minimum)
**Problem statement:** [paste validated JTBD problem statement]
**Time:** 90 minutes

## Part 1: Crazy 8s (20 min)
- Each participant sketches 8 solution concepts in 8 minutes
  (1 concept per box, quick sketches — no polish)
- 10 min: each person shares their strongest 2–3 concepts
- No critique during sharing — capture everything

## Part 2: Dot Voting (5 min)
- Each participant gets 3 votes to place on concepts they find most promising
- Can place multiple votes on one concept
- Select top 3–5 concepts for storyboarding

## Part 3: Storyboarding (30 min)
For each shortlisted concept:
- Sketch the user journey: what triggers the need → what they do →
  what the solution does → what the outcome is
- Surface gaps: where does the concept break down?
- Name the core assumption: what must be true for this to work?

## Part 4: Impact / Effort Mapping (15 min)
Plot each concept on a 2x2:
- X-axis: Effort (Low → High) — get engineering input before placing
- Y-axis: Impact (Low → High) — based on how directly it addresses the problem

## Part 5: Hypothesis Formation (10 min)
For the top 1–2 concepts, write a Solution Hypothesis:
"We believe [approach] is a better way of working because [mechanism —
what it enables or how it works differently]."

## Output
- [ ] Validated problem statement
- [ ] 1–2 solution hypotheses ready for Opportunity Proposal
- [ ] Key assumptions to test before committing to build
- [ ] Next discovery step (prototype or OP)
```

---

### Template 4: Discovery Cadence Planner

```markdown
# Discovery Cadence: [Initiative / Problem Space]

## Current Phase
[ ] Problem discovery — validating the problem is real and worth solving
[ ] Solution discovery — exploring and testing approaches

## Weekly Rhythm
**Goal this week:** [one learning question]
**Research activities planned:**
- [Interview / observation / usability test] with [participant profile]
**Synthesis:** [day + who attends] — 30 min cross-functional debrief
**Output:** [what we'll update — problem distillation doc, solution concepts, OP draft]

## Sprint Rhythm
**Problem space → Insights → Validate cycle:**
- Problem exploration: [activities + owner]
- Insight synthesis: [session date + participants]
- Validation: [what we're testing + method]
- Share-out: [date + audience]

## Monthly Check
- [ ] Evidence reviewed: does the current problem statement still hold?
- [ ] Assumptions pressure-tested: what changed in our understanding?
- [ ] Direction confirmed or adjusted: are we still solving the right problem?

## Discovery Rituals
- Assumption review: [cadence + owner]
- Insight share-out: [cadence + format]
- Customer quote of the week: [who selects + how shared]

## Opportunity Proposal Readiness (check when ready)
- [ ] WHO named and validated
- [ ] WHAT confirmed across 3+ interviews
- [ ] WHY documented with Pattern + Tension + Impact
- [ ] JTBD problem statement written
- [ ] 1+ solution hypothesis formed
- [ ] Phase of Discovery: [ ] Problem Discovery [ ] Solution Discovery
```

---

### AI Prompts for Discovery Work

Use these prompts directly with an agent during discovery synthesis:

```
"Write a JTBD problem statement using this Pattern, Tension, and Impact:
[paste your Pattern/Tension/Impact notes]"

"Prioritize these solution concepts using an Impact/Effort framework.
The problem we're solving is: [paste problem statement].
The concepts are: [list concepts]"

"Draft a discovery session agenda for a 90-minute Crazy 8s and
storyboarding session. The validated problem is: [paste problem statement].
Participants: PM, UX, UXR, Engineering."

"Review this problem statement for JTBD format compliance and flag
anything that sounds like a solution, a feature request, or a gap
in the WHO/WHAT/WHY: [paste draft]"
```

---

## Quick Reference

### Discovery Checklist by Phase

**Problem Discovery — complete before moving to Solution Discovery:**
- [ ] Target persona identified (not just a segment)
- [ ] 3+ interviews completed with cross-functional team present
- [ ] WHO / WHAT / WHY answered with evidence
- [ ] JTBD problem statement drafted and pressure-tested
- [ ] Feature requests reframed into underlying problems

**Solution Discovery — complete before moving to Development:**
- [ ] Storyboards created for top 2–3 concepts
- [ ] Impact/Effort matrix completed
- [ ] 1–2 solution hypotheses written in "We believe X because Y" format
- [ ] Core assumptions named for each hypothesis
- [ ] Phase of Discovery confirmed: Solution Discovery

**Facilitation Checklist:**
- [ ] Outcome defined before building the agenda
- [ ] Agenda built backward from desired output
- [ ] Roles assigned: Facilitator, Scribe, Timekeeper
- [ ] Timeboxes set for each activity
- [ ] Virtual tools set up and tested (if remote): Miro/MURAL + video

---

## Common Pitfalls

### Starting with personas instead of research
Personas built before research are fictional in the wrong way — they reflect team assumptions, not customer reality. Build archetypes from observed behavior first, then synthesize personas from patterns.

### Asking customers what to build
"Would you use a feature that..." produces optimistic, unreliable answers. Ask about past real behavior: "Tell me about the last time you..." Customers are poor predictors of their own future behavior but reliable narrators of their past experiences.

### Stopping at one solution concept
A team that generates one solution concept in discovery has not done solution discovery — they've done solution confirmation. Crazy 8s and storyboarding exist to force the generation of alternatives before committing.

### Treating feature requests as problem statements
"We need a dashboard" is not a problem. It is a proposed solution to an unstated problem. Every feature request should be reframed into a problem before entering discovery.

### Discovery without synthesis
Interviews without synthesis produce a folder of notes, not insights. The cross-functional debrief immediately after each interview, the affinity mapping session, and the Pattern/Tension/Impact exercise are not optional steps — they are where learning happens.

### Skipping discovery to move faster
Building the wrong thing is the slowest outcome in product development. A week of discovery that prevents a quarter of misdirected delivery is not a delay — it is acceleration.

---

## The Handshake: Discovery → Opportunity Proposal → Product Brief

Discovery feeds two documents at two different levels of maturity. The problem statement broadens and then narrows across the lifecycle.

**Problem Discovery → Opportunity Proposal**

| Discovery Output | → | Opportunity Proposal Field |
|-----------------|---|---------------------------|
| Foundational research completed | → | Phase of Discovery: Problem Discovery |
| Broad JTBD problem statement | → | Problem Statement (Section 3) — intentionally higher-level at this stage |
| Directional solution hypothesis | → | Solution Hypothesis (Section 3) |
| Pattern + Tension + Impact evidence | → | Confidence Assessment (Section 1) |
| Customer quotes and interview findings | → | Additional Relevant Links (Section 2) |

**Solution Discovery → Product Brief**
*(happens after the OP is approved and funding is committed)*

| Discovery Output | → | Product Brief Field |
|-----------------|---|---------------------|
| Narrowed, evidence-based JTBD problem statement | → | Problem Statement (more specific than the OP version) |
| Committed solution (chosen from tested hypotheses) | → | Solution Summary |
| User behaviors and job steps validated in research | → | User Stories |
| Phase confirmed: Solution Discovery | → | Phase noted in OP Section 3 (updated if needed) |

---

## Related Skills

- **opportunity-proposal-workiva** — The downstream document; discovery feeds the Problem Statement, Solution Hypothesis, and Confidence Assessment
- **product-brief-workiva** — The execution document; the Problem Statement and Solution Summary in the brief are the refined, committed versions of what discovery produced
- **jtbd-workiva** — For going deeper on the Jobs-to-be-Done framing and Strategyn's ODI methodology used in problem statements — market definition, job mapping, desired outcome statements, quantitative prioritization, and strategy
- **exp-driven-dev** — For testing solution assumptions with data after discovery
- **stakeholder-craft** — For sharing discovery findings with stakeholders and getting alignment before the Opportunity Proposal

---

## Guiding Principles

> "Discovery validates the right thing to build. Delivery builds the thing right. Confusing the two produces products that are well-built but wrong."

> "A problem statement built from Pattern + Tension + Impact is evidence. A problem statement built from assumptions is a guess with good formatting."

> "Customers are experts on their problems. They are not experts on solutions. Ask them about their work, not your product."

> "If a feature request arrived before discovery began, reframe it before acting on it. The feature is a proposed answer to a question nobody has asked yet."

> "The cross-functional team that does discovery together builds better products than the team that receives discovery findings as a handoff."
