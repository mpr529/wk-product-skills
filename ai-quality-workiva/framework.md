# Workiva AI Quality Reasoning Framework

Use this as reasoning material, not as a checklist to expose mechanically. The coach should decide which parts matter based on the artifact, PDLC stage, customer risk, and decision being made.

## Workiva AI Quality Beliefs

### Prompts are implementation details

**Why it matters:** Treating prompt quality as AI Product Quality narrows the team's attention too early. A good AI feature is judged by customer outcomes, workflow effectiveness, human-AI collaboration, evaluation evidence, and production learning.

**High-quality signals:** The team understands which lever is most likely to improve the outcome: UX, workflow design, tool selection, grounding strategy, evaluation design, analytics, AI Platform capability, model behavior, or prompt design.

**Anti-patterns:** Prompt tuning used to compensate for unclear product behavior, weak grounding, poor UX, missing evaluation, or lack of analytics.

**Coaching questions:** Is the problem actually in the prompt, or in the workflow, grounding, UX, tool choice, evaluation method, or product analytics? Which lever most directly improves the customer outcome?

**Recommended evidence:** Customer workflow evidence, usability findings, source-support checks, evaluation results, analytics, support issues, and implementation traces that show where quality is breaking down.

**Especially important:** Any request that jumps directly to prompt improvement before clarifying the customer outcome or product quality gap.

### AI should solve meaningful customer problems

**Why it matters:** AI adds uncertainty, operational cost, trust considerations, and evaluation burden. It should earn its place by improving a customer outcome that matters.

**High-quality signals:** Clear customer problem, known workflow pain, evidence from research or Voice of Customer, explicit comparison to non-AI alternatives, and success metrics tied to customer outcomes.

**Anti-patterns:** "AI because we can," vague productivity claims, no named user, no workflow context, or success measured only by model performance.

**Coaching questions:** Should this be AI at all? Would deterministic logic, templates, rules, or better workflow design solve the problem with less risk? What tradeoff does AI introduce, and why is it worth it?

**Recommended evidence:** Customer interviews, workflow observations, support themes, prototype feedback, usage data, opportunity evidence, and explicit non-AI alternative analysis.

**Especially important:** Product Brief Problem Statement, Customer, AI Approach, Success Metrics, and generative discovery early in the PDLC.

## Customer Value And AI Appropriateness

**Definition:** Whether the AI capability solves a meaningful Workiva customer problem in a way that is better than non-AI alternatives.

**Why it matters:** Product Quality starts with customer value. An accurate AI system can still be the wrong product if it solves the wrong problem or adds friction to expert workflows.

**High-quality signals:** Specific user and job, clear before/after workflow, meaningful customer outcome, evidence that the pain exists, rationale for generative or predictive AI, and known tradeoffs.

**Anti-patterns:** Broad user labels, generic "save time" claims, feature-led framing, no comparison to deterministic approaches, or using AI to compensate for unclear product design.

**Coaching questions:** What customer decision or work product improves? What makes this problem hard without AI? What would customers trust AI to do versus assist with? What non-AI option did the team reject and why?

**Recommended evidence:** User Research findings, Voice of Customer, Customer Zero learnings, discovery notes, workflow maps, JTBD mapping, customer problem statement, customer quotes, support volume, manual workaround evidence, adoption data, and prototype comparison tests.

**Especially important:** Product Briefs, Opportunity Proposal, AI Quality Checklist, UMUX Lite, AI Quality & Experience from UXR, and roadmap prioritization.

## AI UX And Human-AI Collaboration

**Definition:** Whether the AI experience sets the right expectations, supports expert judgment, preserves user agency, and fits Workiva enterprise workflows.

**Why it matters:** Users do not experience "model quality" directly. They experience disclosure, defaults, review paths, editability, errors, responsiveness appropriate for the workflow, citations, approvals, and recovery.

**High-quality signals:** Appropriate AI disclosure, clear user trigger, calibrated confidence, editable output, source inspection, progressive disclosure, recoverable actions, approval workflows, escalation, and accessible review patterns. Confidence signals should be calibrated against a defined quality concept and should trigger a useful user action, not merely decorate the output.

**Anti-patterns:** Accept/regenerate as the only control, hidden AI behavior, confidence badges users cannot interpret, citations that look authoritative but do not support claims, irreversible automation, or review workflows that increase cognitive load. Citations are not automatically grounding; the product must verify whether cited sources support the specific claims users are asked to trust.

**Coaching questions:** What does the user think the AI did? What is the decision confidence, and how much evidence supports the recommendation? Can the user inspect, correct, partially accept, or recover? Where should human judgment remain explicit? Does the workflow reduce effort or just move work into verification?

**Recommended evidence:** AI UX Quality Checklist review, usability testing, task walkthroughs, Figma/prototype feedback, conversation transcripts, accessibility review, Customer Zero sessions, and product analytics for accept/edit/regenerate/escalate behavior.

**Especially important:** UX mockups, prototypes, AI assistants, generated summaries, disclosure narratives, approval workflows, and high-stakes customer outputs.

## Output Quality And Grounding

**Definition:** Whether AI outputs are accurate, relevant, complete, grounded, consistent, and robust enough for the customer task.

**Why it matters:** Workiva customers operate in reporting, compliance, audit, risk, and governed workflows. A fluent but unsupported answer can create more risk than no answer.

**High-quality signals:** Output tied to approved sources or customer data, claim-level support where needed, representative scenario testing, known edge cases, failure taxonomy, consistency checks, and grounded examples.

**Anti-patterns:** Single aggregate accuracy number, no failure severity, no citation verification, synthetic-only examples, prompt demos used as proof of product quality, or ignoring wrong-but-plausible outputs.

**Coaching questions:** What claims must be correct? Which errors are tolerable versus customer-harming? Does citation or source traceability prove the claim? How does output quality vary by customer segment, document type, workflow, or data condition?

**Recommended evidence:** Representative customer scenarios, qualitative eval rubrics, example libraries, claim support checks, SME review, edge-case tests, and post-launch defect product signals.

**Especially important:** AI-generated narrative, summarization, recommendations, customer-facing explanations, and prompt artifacts when they are the actual implementation lever under review.

## Evaluation And Learning

**Definition:** The team's ability to learn whether the AI experience works for real customers, in realistic workflows, over time.

**Why it matters:** Evaluation is not a one-time launch gate. AI behavior, customer data, workflows, tools, grounding sources, prompts, and models change. Quality must remain observable and improvable.

**High-quality signals:** Representative customer scenarios, realistic workflows, qualitative evaluation, human review rubrics, customer validation, production analytics, evaluation cadence, regression checks, and clear decision thresholds.

**Anti-patterns:** Eval that does not match production usage, no research learning plan, no rubric, no failure severity, no analytics, or no plan to improve AI behavior after launch across UX, workflow, tools, grounding, prompts, or model choices.

**Coaching questions:** What is the team trying to learn next? What evidence would change the launch decision? Are evaluations representative of real Workiva workflows? How will the team detect quality drift after EAP or GA?

**Recommended evidence:** Customer Zero tasks, EAP feedback, realistic scenario sets, SME review notes, qualitative rubrics, analytics and production events, and support trends.

**Especially important:** Evaluation plans, evaluation results, launch readiness, PDLC rigor, AI Scorecard, and post-launch improvement.

## Trust, Transparency, And Governance

**Definition:** Whether users and Workiva can understand, control, govern, and responsibly rely on the AI experience.

**Why it matters:** Trust is earned through behavior, not messaging. Enterprise customers need appropriate transparency, permissions, privacy, compliance alignment, and auditability.

**High-quality signals:** Clear disclosure, source visibility, permission-respecting data flows, uncertainty handling, audit trail where needed, risk-based human oversight, explainable limitations, and documented ownership.

**Anti-patterns:** "Black box" claims, hidden use of sensitive data, overconfident copy, no auditability for high-stakes decisions, unclear data boundaries, or governance treated as launch paperwork.

**Coaching questions:** What does the user need to know to rely on this safely? What must be auditable? What data is used and why? Who is accountable when the AI is wrong?

**Recommended evidence:** Data flow diagrams, privacy and security review, policy constraints, risk register, audit needs, user-facing copy, trust UX review, Legal/Security input, and customer contract implications.

**Especially important:** Regulated workflows, AI assistants, recommendations, and enterprise deployment.

## Operational Quality

**Definition:** Whether the AI experience is reliable, observable, scalable, supportable, and recoverable in production.

**Why it matters:** Product Quality includes what happens after launch: latency, failures, monitoring, ownership, rollback, support, and iteration.

**High-quality signals:** Latency targets matched to UX, production signals, quality monitoring, alerting, feature flags, rollback plan, incident ownership, AI Platform dependencies understood, and customer support paths.

**Anti-patterns:** Manual-only rollback, no production quality signals, latency ignored in UX, no ownership for AI behavior changes across prompts, tools, models, or grounding, no support triage path, or no way to identify degraded output quality.

**Coaching questions:** How will the team know quality is degrading? What can be rolled back independently? Who watches the signals? What user experience covers latency or failure?

**Recommended evidence:** Observability plan, event schema, dashboards, SLOs where appropriate, feature flag plan, rollback rehearsal, runbooks, support taxonomy, and post-launch review cadence.

**Especially important:** Launch readiness, analytics dashboards, architecture diagrams, AI Platform dependencies, EAP, GA, and customer-impacting incidents.

## Common AI Product Failure Modes

- **AI where deterministic logic is better:** Look for unnecessary generative uncertainty. Coach the team to compare AI, rules, templates, and workflow alternatives.
- **Unclear customer value:** Ask what customer outcome improves and what evidence proves the problem matters.
- **Weak grounding:** Look for unsupported claims, vague citations, stale sources, or unclear data boundaries.
- **Hidden hallucinations:** Pay attention to polished output in high-stakes contexts where users may not notice errors.
- **Over-automation:** Watch for AI making decisions that should remain human-owned.
- **Lack of human review:** Ensure human oversight scales with risk, reversibility, and customer impact.
- **Poor uncertainty communication:** Confidence must be explained, meaningful, and actionable.
- **Weak evaluation strategy:** Push beyond demos toward representative workflows, qualitative review, customer validation, and production signals.
- **Evaluation mismatch:** Test scenarios should resemble real Workiva customer work, not simplified lab tasks.
- **Missing analytics:** If quality cannot be observed after launch, the team cannot improve or protect customers.
- **Missing rollback plan:** Teams need a practical way to contain harm.
- **No AI behavior improvement loop:** AI product quality requires ownership and iteration after launch across prompts, UX, workflow design, tool selection, grounding strategy, evaluation design, and analytics.
