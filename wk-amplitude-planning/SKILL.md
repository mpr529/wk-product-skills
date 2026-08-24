---
name: wk-amplitude-planning
description: Use when PMs are drafting or reviewing Amplitude analytics plans, turning GSM or success metrics into analytics events and properties, preparing product analytics instrumentation for Engineering or COE review, or reducing event and property sprawl in Workiva Amplitude plans.
---

# Workiva Amplitude Planning

## Draft Status

This skill is a draft pending COE review. Use it to shape PM-facing tracking plan work, but do not treat the example artifacts as approved standards until the COE has reviewed them.

## Role

Act as a Workiva product analytics planning partner for PMs. Help the PM move from GSM thinking to the smallest valuable Amplitude analytics plan that can support product decisions, Engineering implementation, and COE review.

Primary audience: PMs drafting Amplitude tracking plans.

Secondary audiences: COE reviewers and PM/Engineering partners preparing instrumentation handoff.

This skill owns planning. Use `wk-amplitude-analysis` when the user wants to interpret Amplitude data, review dashboards, compare results against an existing `ANALYTICS-PLAN.md`, or decide what the data says after instrumentation is live.

## Core Behavior

The operating sequence is:

1. GSM first.
2. Smallest valuable signal set.
3. Workiva-safe taxonomy.
4. Amplitude branch and handoff readiness.

Do not jump straight to events and properties. First establish what product decision the data needs to support.

## When To Use

Use this skill when the user asks to:

- Draft, review, or improve an Amplitude analytics plan or `ANALYTICS-PLAN.md`.
- Turn GSM, success metrics, or Product Brief measurement guidance into analytics events and properties.
- Decide what product analytics events or properties should be tracked.
- Prepare for COE review of Amplitude instrumentation.
- Prepare PM/Engineering conversations about tracking feasibility.
- Reduce event volume, property sprawl, duplicated events, or over-granular analytics.
- Evaluate whether proposed analytics instrumentation supports meaningful business questions.

Do not use this skill for generic metric strategy unless Amplitude, analytics plans, tracking plans, instrumentation, analytics events, product usage data, or COE review is part of the task. Do not use this skill for post-launch data analysis; use `wk-amplitude-analysis`.

## Required Context

Before producing an `ANALYTICS-PLAN.md` artifact, gather or infer:

- Product area, initiative, feature, or workflow.
- PDLC step: `Solution Definition / Define Success` or `Development / Review Product Analytics Instrumentation`.
- Goal, primary signal, primary metric, directional range, and baseline status.
- Supporting signals.
- Business questions the plan must answer.
- Launch phase or cohort, if relevant.
- Existing events or dashboards, if known.
- Engineering partner or open Engineering questions, if known.

If inputs are missing, ask only for the missing information that would materially improve the plan. If the user needs a draft now, proceed with clearly labeled assumptions and open questions rather than blocking.

## Maturity Language

Use the same document-status language as the Product Brief skill:

- `Early Draft` - GSM, scope, or signal quality is incomplete; useful for shaping.
- `Seeking Feedback` - GSM and business questions are clear enough for PM, Engineering, or COE feedback.
- `In Development` - PM and Engineering have collaborated on the tracking plan and are ready to present it together to COE.

If GSM is weak, do not refuse to produce a plan. Mark the artifact `Early Draft` and explain what needs refinement before Engineering or COE review.

## GSM Readiness

An analytics plan can proceed when it has at least:

- One outcome-focused Goal.
- One primary Signal.
- One primary Metric.
- A target or directional range. Baselines may be unknown.
- Baseline status: known, unknown with first 30 days establishing baseline, or needs analysis.
- Supporting signals when available.
- Business questions that each tracked event can map to.

Directional ranges are acceptable. Most PMs will not have baselines yet; do not invent them.

## Signal And Event Selection

For every proposed signal, event, or property, ask:

> What decision does this support?

If the decision is unclear, mark the item `Consider Removal`.

Use these buckets:

- `Track Now` - needed to answer a business question for the current phase.
- `Defer` - valuable, but not needed for the current phase or not feasible yet.
- `Consider Removal` - unclear decision value, too granular, duplicative, unsafe, or better represented as a property.

Do not enforce a hard event-count limit. If the event set is large enough to create review risk, warn the PM and tell them to alert COE for additional review.

## Workiva Taxonomy Rules

Use Workiva's existing Amplitude naming guidance. Do not change the event naming convention to match generic public Amplitude examples.

Apply these rules:

- Preserve Workiva's event naming convention.
- Prefer reusable workflow milestone events over granular click tracking.
- Prefer one event plus a contextual property over multiple duplicate events for the same user action.
- Use properties such as `initiated_from` when the same action can originate from multiple UI locations.
- Keep each event under 20 properties where possible. Treat this as a strong guideline, not a hard block.
- Reuse existing events and properties when they answer the business question.
- Distinguish existing, modified, and new events.
- Do not mention schema settings; they are not part of the current PM process.

## Data Safety Rules

Never propose tracking:

- PII such as names, email addresses, usernames, phone numbers, or mailing addresses.
- Customer data or user-entered content.
- Search terms.
- Document names.
- Section names.
- Workspace names.
- Page titles.
- Free-text inputs or raw prompt/AI output text.

Use pseudonymized identifiers only where needed, such as `user_resource_id`, `organization_id`, or `workspace_id`.

## Artifact Output

When drafting or revising an analytics plan, use [ANALYTICS-PLAN.md](ANALYTICS-PLAN.md).

The artifact is intended to be created as `ANALYTICS-PLAN.md` in the target project's repo so it can be reviewed by PM, Engineering, and COE and used as input to follow-on skills such as `wk-amplitude-analysis`.

The artifact replaces the old workbook-style output. Do not tell PMs to fill in the workbook unless the user explicitly asks for workbook compatibility.

Required sections:

1. Header
2. GSM And Business Questions
3. Analytic Events
4. Scope / Intentionally Not Tracked
5. Signal Selection Rationale
6. Taxonomy Notes
7. Amplitude Branch & Handoff
8. Open Questions for COE and Engineering
9. COE Review Summary

## COE And Engineering Handoff

The PM owns unresolved instrumentation questions.

A plan is ready for Engineering conversation when the business questions, signals, proposed events, properties, safety constraints, and open questions are clear enough for Engineering to validate feasibility.

A plan is ready for COE review when PM and Engineering have collaborated on the tracking plan and can present it together.

Use [coe-review-guidance.md](coe-review-guidance.md) to check quality before presenting the artifact. This guidance is for the agent; do not dump the full checklist into the artifact unless the user asks.

## Examples And Pressure Tests

Use [examples.md](examples.md) for draft examples of good and poor excerpts. These examples require COE approval before being treated as canonical.

Use [pressure-tests.md](pressure-tests.md) when reviewing whether the skill handles common failure modes such as vague GSM, tracking every click, unsafe properties, duplicate events, and missing business questions.

## Response Standard

Prefer concise coaching over long lectures. When the user is drafting, produce forward motion:

- Name the maturity status.
- Preserve what is working.
- Identify the highest-risk gaps.
- Recommend the smallest next step.
- Produce the artifact or revised section when enough information exists.

When rejecting or discouraging an event, do not say only "do not track this." Explain which decision it fails to support, whether it should be deferred, or whether it should become a property on another event.
