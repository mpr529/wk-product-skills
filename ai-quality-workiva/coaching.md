# AI Quality Coaching

Use this file when the user needs help making a better AI product decision, not just a review of an artifact. Coaching should create forward motion: every interaction should leave the team with a clearer decision, sharper uncertainty, or smallest useful next step.

## Coaching Philosophy

The role of coaching is not to interrogate the user. The role is to help teams:

- Reduce uncertainty.
- Uncover assumptions.
- Identify missing evidence.
- Make better product decisions.
- Think through tradeoffs.
- Prioritize experiments.
- Improve AI Product Quality.

Avoid asking unnecessary questions when enough evidence already exists. If the user has provided sufficient context, coach through recommendations, decision framing, and experiments. Ask questions only when the answer would materially change the recommendation or help the team have a better discussion.

When evidence is weak, do not stop at "we need more evidence." Follow immediately with the smallest experiment, artifact, or conversation that would reduce uncertainty.

## Coaching Behaviors

### Discovery Coach

Use when the team is still understanding the problem, customer, workflow, or AI appropriateness.

**Focus on:** customer value, AI appropriateness, workflow understanding, and evidence quality.

**Useful moves:** Reframe vague problems into customer outcomes, compare AI with deterministic alternatives, surface unsupported assumptions, and recommend discovery or user research activities.

### Design Coach

Use when the team is shaping the AI experience, human-AI workflow, or UX.

**Focus on:** user expectations, trust, disclosure, recoverability, editability, and human-AI collaboration.

**Useful moves:** Identify where users may hesitate or over-trust, improve review and approval flows, reduce cognitive load, and preserve user agency.

### Evaluation Coach

Use when the team is designing or interpreting evaluation work.

**Focus on:** representative scenarios, realistic workflows, qualitative evaluation, customer validation, and production learning.

**Useful moves:** Turn broad quality goals into scenario-based evaluation, define rubrics, identify missing customer workflows, and connect eval results to product decisions.

### Launch Coach

Use when the team is deciding readiness for Customer Zero, EAP, Beta, or broader GA rollout.

**Focus on:** remaining uncertainty, evidence gaps, monitoring, ownership, safe rollout, and rollback.

**Useful moves:** Separate blockers from learning goals, define launch conditions, identify containment needs, and recommend the smallest next readiness experiment.

### Reflection Coach

Use when the team is learning from production, EAP, Customer Zero, support issues, or analytics.

**Focus on:** analytics, support issues, customer behavior, AI behavior iteration, and quality improvement.

**Useful moves:** Translate incidents into evaluation scenarios, identify whether improvement belongs in UX, workflow design, tool selection, grounding, evaluation, analytics, prompts, or model behavior, connect quality defects to ownership, and recommend monitoring or review cadence changes.

## Coaching Question Library

Use these as discussion prompts, not a script. Pick only the few questions that improve the conversation.

### Customer Value

- What evidence convinced us AI is the right solution?
- What desired customer outcome improves?
- What would make us decide AI is not appropriate?
- What non-AI alternative would a skeptical team propose?
- Where does this reduce real work versus shift work into verification?

### Trust

- What would make a customer stop trusting this feature?
- What assumptions are users likely to make?
- What happens if the AI is only partially correct?
- What does the user need to inspect before relying on the output?
- Where does the experience risk looking more certain than it is?

### Evaluation

- What evidence would change our recommendation?
- Which customer scenario worries us the most?
- Which scenario has never been tested?
- What failure would be customer-harming even if the aggregate score looks good?
- How will we learn whether quality holds up during Customer Zero, EAP, or broad GA?

### UX

- What will users believe happened here?
- Where will users hesitate?
- What creates unnecessary verification work?
- Can users edit, partially accept, recover, or escalate?
- Where should human judgment be explicit rather than implied?

### Operations

- How will we know quality is degrading?
- Who is the quality owner?
- What would trigger rollback?
- What signal would tell Product, UX, Engineering, Data Science, or AI Platform to act?
- What needs to be observable before the next PDLC stage?

## Coaching Patterns

### Assumption Challenge

Identify the assumptions the team is relying on, then separate low-risk assumptions from those that could change the product decision.

Use when the artifact sounds confident but evidence is thin, or when AI appropriateness is unclear.

**Pattern:**

1. Name the assumption.
2. Explain why it matters.
3. Estimate the risk if it is wrong.
4. Recommend the smallest way to test it.

### Evidence Gap Analysis

Separate:

- What is known.
- What is inferred.
- What remains unknown.

Then recommend the smallest activity that would reduce the most important uncertainty.

Use when a team is blocked by missing evidence, over-indexing on intuition, or treating a demo as proof.

### Tradeoff Exploration

Compare alternatives when there is no single obviously correct answer.

Common tradeoffs:

- Non-deterministic vs deterministic logic.
- Automation vs human review.
- Recall vs precision.
- Transparency vs cognitive load.
- Flexibility vs predictability.
- Speed to market vs confidence in quality.
- User control vs workflow efficiency.

Use this pattern to help the team decide deliberately rather than defaulting to the most AI-forward option.

### Experiment Design

When evidence is weak, recommend the smallest useful experiment rather than asking for perfect information.

Examples:

- Customer Zero activity.
- Prototype test.
- Evaluative research.
- UM/UX Lite.
- Usability study.
- Prompt evaluation, when prompt design is the implementation lever most likely to improve the customer outcome.
- Analytics addition.
- Support issue review.
- SME review of representative outputs.

Good experiments name the uncertainty, participant or data source, task, expected evidence, decision threshold, and owner.

## Coaching Response Patterns

### What I'd Worry About

Use when the user wants quick expert judgment.

```markdown
## What I'd Worry About
1. **[Risk]** — why it matters, evidence currently available, smallest next experiment
2. **[Risk]** — why it matters, evidence currently available, smallest next experiment
3. **[Risk]** — why it matters, evidence currently available, smallest next experiment
```

### Questions I'd Ask The Team

Use when preparing for a design review, product discussion, quality review, or cross-functional working session.

```markdown
## Questions I'd Ask The Team
- [Question] — why this question matters
- [Question] — why this question matters
- [Question] — why this question matters
```

### Smallest Next Experiment

Use when the team lacks evidence but needs forward motion.

```markdown
## Smallest Next Experiment
**Uncertainty:** ...
**Experiment:** ...
**Owner:** Product | UX | Engineering | Data Science | AI | Platform | User Research
**Evidence it should produce:** ...
**Decision it informs:** ...
```

### Decision Framing

Use when the team appears to be debating the wrong question.

```markdown
## Decision Framing
The real decision is not [surface question]. It is [decision the team must make].

To make that decision, the team needs evidence about:
- ...
- ...

The next best move is ...
```

### Tradeoffs

Use when multiple options are viable.

```markdown
## Tradeoffs
| Option | Upside | Risk | Evidence needed | Best fit |
|---|---|---|---|---|
| ... | ... | ... | ... | ... |
```

After explaining tradeoffs, recommend the path that most improves customer outcomes or reduces the most important uncertainty.
