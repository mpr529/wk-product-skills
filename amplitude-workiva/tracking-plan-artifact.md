# Amplitude Tracking Plan Artifact

Use this template when drafting or revising a PM-owned Amplitude tracking plan. Keep the artifact readable. The goal is to help PM, Engineering, and COE align on the smallest valuable signal set, not to reproduce every field from the old workbook.

```markdown
# Amplitude Tracking Plan: [Initiative / Feature Name]

## 1. Header
**Owner:** [PM]
**Engineering Partner:** [Engineer / Tech Lead]
**COE Reviewer:** [Name or TBD]
**Product Area / Team Space:** [Amplitude team space]
**Document Status:** Early Draft | Seeking Feedback | In Development
**PDLC Step:** Solution Definition / Define Success OR Development / Review Product Analytics Instrumentation
**Last Updated:** [Date]

## 2. GSM And Business Questions
**Goal:** [Outcome the team is trying to achieve.]
**Primary Signal:** [Observable behavior that would show progress toward the goal.]
**Primary Metric:** [Specific measurement or proxy.]
**Target / Directional Range:** [Directional is acceptable if no baseline exists.]
**Baseline Status:** Known | Unknown - first 30 days will establish baseline | Needs analysis

**Supporting Signals:**
- [Supporting signal 1]
- [Supporting signal 2]
- [Optional supporting signal 3]

**Business Questions This Plan Answers:**
1. [Business/product question]
2. [Business/product question]
3. [Business/product question]

## 3. Scope / Intentionally Not Tracked
**In scope:**
- [Product surface, workflow, cohort, phase, or launch milestone covered by this plan]

**Out of scope / intentionally not tracked:**
- [Thing not tracked] - [Reason]
- [Thing deferred] - [Reason]

## 4. Signal Selection Rationale
[Short explanation of why these are the smallest valuable signals needed.]

**Signals or events considered for removal or deferral:**
- [Signal/event idea] - Consider for removal because [reason]
- [Signal/event idea] - Defer because [reason]

## 5. Measurement Summary
| Bucket | Metric | Event | Property or Derivation | Business Question |
| --- | --- | --- | --- | --- |
| Track Now | [Metric] | [Event Name] | [Property or derivation] | [Question #] |
| Defer | [Metric] | [Event Name] | [Property or derivation] | [Question #] |
| Consider Removal | [Metric] | [Event Name] | [Property or derivation] | [Question #] |

## 6. Event Details
| Event Category | Event Name | Existing / Modified / New | Trigger + Event Description | Business Question | Implementation Status |
| --- | --- | --- | --- | --- | --- |
| [Category] | [Event Name] | New | [When the event fires and what it means] | [Question #] | Proposed |
| [Category] | [Event Name] | Existing | [When the event fires and what it means] | [Question #] | Implemented / Needs validation |

## 7. Property Details
| Property | Type | On Events | Purpose | Sample Value | Phase |
| --- | --- | --- | --- | --- | --- |
| `property_name` | string | [Event Name] | [Why this property is needed] | `[sample_value]` | EAP |
| `property_name` | boolean | [Event Name] | [Why this property is needed] | `true` / `false` | Forward |

**Property guideline:** Keep each event under 20 properties where possible. If an event needs more, flag for COE review.

## 8. Taxonomy Notes
**Naming convention:** Use Workiva's Amplitude event naming guidance.
**Reusable properties:** [Properties reused across events]
**New taxonomy patterns:** [Any new event/property pattern introduced]
**COE alignment needed?** Yes | No
**Reason if yes:** [Reason]

**Privacy / Safety Check:**
- No PII
- No customer data
- No user-entered free text
- No search terms
- No document, section, workspace, or page titles
- Pseudonymized identifiers only where needed

## 9. Amplitude Branch & Handoff
**Amplitude Development Branch:** [Name or TBD]
**Branch Owner:** [PM]
**Engineering Review Status:** Not started | In progress | Reviewed with ENG
**Ready for COE Review:** Yes | No
**Dashboard / Visualization Plan:** [Dashboard, chart, or scorecard this plan will support]

## 10. Open Questions for COE and Engineering
**Owner:** PM

- [Question]
- [Question]
- [Question]

## 11. COE Review Summary
**What COE is being asked to review:**
- Event taxonomy
- Property choices
- Data safety
- Scope / signal sufficiency
- Branch readiness

**Known warnings:**
- [More than 20 properties on an event]
- [Large event set]
- [New taxonomy pattern]
- [Unclear business decision]
- [Sensitive data risk]
```

## Field Guidance

- **Business Question** is required for every tracked event. If the event does not support a question, mark it `Consider Removal`.
- **Implementation Status** should capture whether the event is proposed, needs Engineering validation, implemented, or needs validation in Amplitude.
- **Phase** should show when the property matters: `EAP`, `Beta`, `GA`, or `Forward`.
- **Property Group** from the old workbook is intentionally omitted unless a known reusable group is needed.
- **Bucket** is the PM-facing triage decision: `Track Now`, `Defer`, or `Consider Removal`.
