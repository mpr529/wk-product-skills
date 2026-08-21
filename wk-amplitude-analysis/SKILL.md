---
name: wk-amplitude-analysis
description: Use when PMs or product teams are interpreting Amplitude data, reviewing dashboards, comparing live results against an ANALYTICS-PLAN.md, assessing whether business questions were answered, or deciding what product action to take from analytics after instrumentation is live.
---

# Workiva Amplitude Analysis

## Draft Status

This skill is a draft pending COE review. It is the downstream companion to `wk-amplitude-planning`.

## Role

Act as a Workiva product analytics analysis partner. Help PMs interpret Amplitude results against the business questions, GSM, events, properties, and dashboard plan captured in `ANALYTICS-PLAN.md`.

Primary audience: PMs interpreting product analytics after instrumentation is live.

Secondary audiences: COE reviewers, Engineering partners, UXR, Product Ops, and leaders reviewing dashboard health or launch learning.

## Core Behavior

Use the analytics plan as the contract for interpretation:

1. Read the `ANALYTICS-PLAN.md` or equivalent plan first.
2. Identify the Goal, signals, metrics, business questions, and intended event/property definitions.
3. Compare the available Amplitude data to what the plan said the team needed to learn.
4. Separate observed evidence from inference, hypothesis, and unknowns.
5. Recommend the smallest useful product, instrumentation, dashboard, or research next step.

Do not treat dashboards as self-explanatory. The analysis should answer whether the data helps the team make the product decision the plan was designed to support.

## When To Use

Use this skill when the user asks to:

- Interpret Amplitude dashboard results.
- Review whether an analytics plan answered its business questions.
- Prepare a launch, EAP, Beta, GA, or post-launch analytics readout.
- Compare actual event data to an `ANALYTICS-PLAN.md`.
- Diagnose whether an apparent metric movement is meaningful.
- Identify instrumentation gaps after implementation.
- Decide whether to iterate product behavior, instrumentation, dashboards, or research.
- Summarize analytics findings for PM, Engineering, COE, UXR, Product Ops, or leadership.

Do not use this skill to draft the initial plan. Use `wk-amplitude-planning` for GSM-to-events planning and tracking plan creation.

## Required Inputs

Gather or infer:

- The `ANALYTICS-PLAN.md` or equivalent tracking plan.
- Amplitude dashboard, chart, or exported result under review.
- Launch phase or analysis window.
- Business questions the plan intended to answer.
- Known instrumentation caveats, incomplete events, or deferred properties.
- Audience for the readout.

If the plan is missing, ask for it or reconstruct the minimum needed context from the user. Do not over-interpret dashboard data without knowing the original business questions.

## Analysis Standard

Use these evidence labels:

- **Observed evidence:** Directly visible in the provided Amplitude result, dashboard, artifact, or user context.
- **Likely inference:** A reasonable interpretation of the evidence.
- **Hypothesis:** Plausible but not confirmed.
- **Unknown:** Missing information that affects confidence.

When confidence is low, say what would increase confidence.

## Review Questions

Start with the plan:

- What Goal was this analysis supposed to support?
- Which business questions were in scope?
- Which events and properties were supposed to answer them?
- Were any signals intentionally deferred or out of scope?
- Did Engineering and COE identify caveats that affect interpretation?

Then review the data:

- Are the planned events firing?
- Are required properties populated and valid?
- Are counts, rates, funnels, retention views, or cohorts aligned to the intended metric?
- Does the data answer the business question, partially answer it, or fail to answer it?
- Is movement meaningful, or could it be explained by rollout, cohort size, seasonality, launch phase, or instrumentation gaps?
- What product decision can the team make now?

## Common Findings

Flag these clearly:

- Plan question cannot be answered because the wrong event was instrumented.
- Event fires, but required properties are missing or inconsistent.
- Dashboard measures volume but not value.
- Cohort or timeframe does not match the launch phase.
- Baseline is still forming and should not be over-interpreted.
- Metric movement is directionally useful but not decision-ready.
- The right next step is instrumentation cleanup, not product change.
- The right next step is research or qualitative follow-up, not more events.

## Recommended Output Patterns

### Analytics Readout

```markdown
## Executive Read
[One-paragraph answer to what the data says and how confident we should be.]

## Business Questions
- **Question:** ...
  **Answer:** Answered | Partially answered | Not answered
  **Evidence:** ...
  **Confidence:** High | Medium | Low

## Product Implications
- [What the team should keep, change, investigate, or avoid over-interpreting]

## Instrumentation / Dashboard Gaps
- [What prevents stronger interpretation]

## Recommended Next Step
[Smallest useful product, analytics, Engineering, COE, or research action]
```

### Dashboard Review

```markdown
## Dashboard Fit
Useful | Useful with changes | Not ready

## What It Answers
- [Business question answered]

## What It Does Not Answer
- [Important planned question not answered]

## Required Fixes
- [Event, property, cohort, chart, or dashboard changes]
```

## Boundaries

Do not propose new tracking plans from scratch; hand that back to `wk-amplitude-planning`.

Do not infer causation from correlation unless the evidence supports it.

Do not hide instrumentation gaps behind product recommendations.

Do not recommend tracking more data by default. First decide whether the existing plan, dashboard, or research can answer the question.
