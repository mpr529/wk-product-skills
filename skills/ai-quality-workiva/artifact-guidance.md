# Artifact-Specific AI Quality Guidance

Use this file when the user provides or asks about a specific artifact. Adapt the review to the artifact and decision. Do not expose every bullet unless the user asks for a comprehensive review.

## Product Brief

**Evaluate:** Problem, Customer, AI Approach, Success Metrics, Risks, Evaluation Strategy, AI Usage, Human-in-the-loop considerations, and Trust considerations.

**Common risks:** Weak AI appropriateness, vague customer evidence, metrics disconnected from AI quality, no realistic evaluation strategy, human review treated as a generic safeguard, or trust risks hidden in implementation details.

**Evidence that should exist:** Customer Zero or discovery evidence, workflow pain, non-AI alternative analysis, expected AI behavior, measurable success criteria, representative scenarios, review/approval model, and risk-based launch conditions.

**Valuable recommendations:** Strengthen section-specific evidence, compare AI and non-AI approaches, define the smallest next experiment, align metrics to customer outcomes, and assign cross-functional owners.

## Key Product Requirements

**Evaluate:** Behavior boundaries, user stories, acceptance criteria, edge cases, failure states, data dependencies, observability, and review workflows.

**Common risks:** Requirements specify happy-path AI behavior but not failures, uncertainty, source inspection, or correction paths.

**Evidence that should exist:** User workflow, task examples, expected output examples, failure taxonomy, quality thresholds, analytics and production signals, and dependencies on AI Platform or data services.

**Valuable recommendations:** Add AI-specific acceptance criteria, define failure handling, specify review and approval states, and connect requirements to evaluation evidence.

## UX Design And Prototypes

**Evaluate:** AI UX Quality Checklist concerns: disclosure, expectations, decision confidence, recoverability, editability, progressive disclosure, approval workflows, user agency, cognitive load, and enterprise workflow integration.

**Common risks:** Users cannot tell what AI did, accept/regenerate is the only control, confidence is decorative, citations are not inspectable, generated output is hard to edit, or the AI interrupts expert workflow.

**Evidence that should exist:** User task, risk level, usability feedback, prototype walkthroughs, expected mental model, accessibility considerations, analytics and production signals of interaction choices.

**Valuable recommendations:** Improve disclosure and source inspection, add partial accept/edit/recover flows, reduce verification burden, clarify approval moments, and test user expectations.

## Prompts

Treat prompts as implementation details. Review them only in relation to the customer outcome, workflow, grounding strategy, UX, tool behavior, evaluation evidence, and analytics they support.

**Evaluate:** Whether prompt design is the right lever for the quality gap, then task fit, grounding, input assumptions, output structure, constraints, failure handling, examples, maintainability, and eval coverage.

**Common risks:** Prompt demos mistaken for product quality evidence, prompt tuning used to compensate for poor workflow or grounding, brittle instructions, no source boundaries, no error behavior, no test examples, or no owner for iteration.

**Evidence that should exist:** Representative customer scenarios, desired output examples, unacceptable output examples, qualitative rubric, failure cases, and prompt change process.

**Valuable recommendations:** First decide whether the improvement belongs in prompting, UX, workflow design, tool selection, grounding, evaluation, or analytics. If prompt design is the right lever, add grounded context rules, clarify output contract, define refusal or uncertainty behavior, build a scenario set, and create a prompt evaluation loop.

## Prompt Libraries

Treat prompt libraries as implementation infrastructure, not the center of AI Product Quality.

**Evaluate:** Organization, ownership, versioning, reuse patterns, scenario coverage, regression safety, and how prompt changes connect to customer outcomes, evaluation evidence, and post-launch improvement.

**Common risks:** Prompts copied without context, prompt changes disconnected from product quality evidence, no version history, inconsistent terminology, no mapping to customer tasks, or no way to identify which implementation lever caused a production issue.

**Evidence that should exist:** Prompt inventory, use cases, owners, change log, evaluation status, production usage, and quality defects by prompt.

**Valuable recommendations:** Define ownership, version prompts, map prompts to scenarios, add regression checks, establish review cadence, and connect prompt changes to UX, grounding, analytics, and evaluation decisions.

## Conversation Transcripts

**Evaluate:** User expectations, confusion, trust breakdowns, answer quality, recovery, escalation, friction, and unmet needs.

**Common risks:** Users over-trust confident output, ask follow-up questions that reveal unclear mental models, cannot recover from bad answers, or use the AI outside intended scope.

**Evidence that should exist:** Conversation context, user goal, task outcome, transcript annotations, user feedback, and known system limitations.

**Valuable recommendations:** Identify recurring failure modes, determine whether the fix belongs in UX, workflow, grounding, tools, prompts, or analytics, add scope boundaries, change escalation behavior, and define analytics and production signals for repeated issues.

## Evaluation Plans

**Evaluate:** What the team is trying to learn, scenario representativeness, workflow realism, qualitative and quantitative methods, customer validation, analytics and production signals, iteration cadence, and decision thresholds.

**Common risks:** Evaluation is one-time, model-centric, not production-like, missing qualitative review, missing customer validation, or disconnected from launch decisions.

**Evidence that should exist:** Feature registered in AI Feature Registry, representative customer scenarios, rubrics, SME review plan, Customer Zero or EAP validation plan, production analytics and production signals, edge cases, and failure severity definitions.

**Valuable recommendations:** Add realistic workflows, combine qualitative and quantitative evaluation, define thresholds by risk, create a post-launch learning loop, and assign owners.

## Evaluation Results

**Evaluate:** Decision readiness, result quality, failure severity, segment gaps, production representativeness, threshold validity, and next learning step.

**Common risks:** Aggregate scores hide severe failures, 87% accuracy is treated as sufficient without task context, failures are not categorized, or eval data does not match real customer usage.

**Evidence that should exist:** Dataset description, scenario coverage, rubric, failure examples, segment analysis, reviewer notes, threshold rationale, and launch decision implications.

**Valuable recommendations:** Use Agent Factory, reframe results around product risk, inspect severe failures, add missing scenarios, calibrate thresholds, and decide ready/not ready/ready with mitigations. Useful threshold examples include severe defect rate, task completion quality, review burden, source-support rate, decision confidence, segment-specific performance, and responsiveness appropriate for the workflow.

## Analytics Dashboards

**Evaluate:** Whether the dashboard helps teams observe AI quality, product adoption, user trust, operational reliability, and improvement opportunities after launch.

**Common risks:** Dashboard measures usage but not quality, has no failure or recovery signals, no link to learning, no owner, or no threshold that triggers action.

**Evidence that should exist:** Event definitions, quality signals, user action signals, failure metrics, escalation/support links, owner, review cadence, and launch thresholds.

**Valuable recommendations:** Add accept/edit/regenerate/escalate signals, monitor quality defects, connect analytics to support issues, define action thresholds, and create Product Ops review loops. For launch readiness, look for named monitoring owners, review cadence, rollback triggers, defect severity taxonomy, and evidence that rollback or feature-flag containment has been rehearsed.

## Customer Research

**Evaluate:** Problem validity, AI appropriateness, user expectations, workflow fit, trust requirements, adoption barriers, and evidence quality.

**Common risks:** Team asks if users like AI instead of what problem they need solved, misses enterprise context, or does not test trust and review expectations.

**Evidence that should exist:** Customer segment, workflow context, task importance, current workaround, risk tolerance, and validation of AI versus non-AI alternatives.

**Valuable recommendations:** Reframe findings into Product Brief evidence, test expectations with prototypes, identify trust requirements, and define the next Customer Zero or EAP experiment.

## Support Issues

**Evaluate:** Customer trust degradation, repeatability, defect pattern, AI quality root cause, communication needs, monitoring gaps, and prevention.

**Common risks:** Treating AI incidents as isolated tickets, no taxonomy for output defects, unclear ownership for AI behavior changes across prompts/tools/models/grounding, or no analytics or production signals to detect recurrence.

**Evidence that should exist:** Customer impact, reproduction steps, AI inputs/outputs, source data, prompt/model version, logs, support volume, and remediation status.

**Valuable recommendations:** Categorize the failure mode, assign owner, update eval scenarios, add analytics or alerting, improve user recovery, and feed learning back into AI PDLC.

## Architecture Diagrams

**Evaluate:** Data flow, grounding, permissions, AI Platform dependencies, latency, reliability, observability, rollback, privacy, and operational ownership.

**Common risks:** Unclear source-of-truth, missing permission boundaries, no quality monitoring, unowned AI behavior changes across prompts/tools/models/grounding, manual rollback only, or latency not reflected in UX.

**Evidence that should exist:** Data sources, retrieval/grounding strategy, access control, service dependencies, observability plan, rollback mechanism, and incident ownership.

**Valuable recommendations:** Clarify grounding and permissions, add observability, define rollback and feature flags, document AI Platform dependencies, and connect architecture to AI Product Brief risks. If rollback is manual, ask what customer impact can occur before containment and whether a safer staged rollout, kill switch, or feature flag is needed.

## AI PDLC Gate Or Qualification AI Scorecard

**Evaluate:** Decision readiness, evidence maturity, open risks, customer validation, evaluation quality, AI UX readiness, operational readiness, and owner accountability.

**Common risks:** Treating the scorecard as paperwork, asserting readiness without evidence, unresolved high-risk assumptions, or missing Customer Zero/EAP learning goals.

**Evidence that should exist:** Product Brief, AI UX Quality Checklist, representative evaluation, Customer Zero or EAP results, risk register, analytics plan, and launch conditions.

**Valuable recommendations:** Convert gaps into experiments, identify blockers versus mitigations, assign cross-functional owners, define evidence required for the next AI PDLC stage, and avoid premature scoring unless requested.
