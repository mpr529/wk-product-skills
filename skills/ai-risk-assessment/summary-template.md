## Risk assessment

_Shared AI Risk Rubric. Not a legal assessment._

**Risk tier: <Low | Medium | High | Not scored: stopped at Question 1>** · EU AI Act category: <category> · Last assessed <date>
(<first assessment | re-assessment: trigger>)<. Re-checked <date>: nothing changed>

### Part 1. Intended use

| Item | Answer | Source |
|---|---|---|
| Intended use | <the task, and the users it's for> | <artifact › section> |
| Out of scope | <what it must not be used for, and what it refuses> | <artifact › section> |
| Where its output goes | <panel, document, system of record, or outside Workiva> | <artifact › section> |
| Stakeholders involved | <who took part, and how> | PM |

### Part 2. EU AI Act answers

| Question | Answer (every box ticked) | Explanation |
|---|---|---|
| 1. Prohibited practices (Article 5) | <None of the above, or the boxes> | <why> |
| 2. High-risk areas (Annex III) | <…> | <why> |
| 3. Exemption (only if Question 2 has a box) | <… or "Not asked"> | <why> |
| 4. Transparency obligations (Article 50) | <…; mark "Unsure: counts as ticked" where it applies> | <why> |
| 5. Profiling | <Yes / No> | <why> |

**EU AI Act risk category:** <Prohibited | High-risk | High-risk, exemption claimed |
Requiring only transparency | None of these>

<If Question 4 has a box ticked, one bullet for each ticked box:>

- **<the box>:** <its Article 50 passage, word for word from rubric.md>

<Then the line that applies to every box, and the exception to the marking if a passage mentions it.>

### Part 3. Rubric scores and rules

<"Not needed: Question 2 sets the tier." when it does. Otherwise:>

| Factor | Score | Matches | Evidence |
|---|---|---|---|
| F1 Severity | <0–3> | <the whole level description from the rubric, word for word> | <artifact › section, "Assumption: …", or "Not confirmed: …"> |
| F2 Detectability and reversibility | | | |
| F3 Autonomy | | | |
| F4 Reliance and reach | | | |
| F5 Regulatory exposure | | | |
| F6 Data sensitivity | | | |

F1 is <n> and F3 is <n>, so the tier table gives <tier>. Rules that apply: <Rule n: scores, so then;
or "None">. Final tier: <tier>.

**Not confirmed:** <each missing fact, the score it raised, and who can answer it; or "Nothing">

### Risk rationale

<2 or 3 sentences: F1 and F3 with their scores, any rule that raised the tier, and the design
choice that keeps a score down.>

<If the tier is High and the feature writes or acts: it needs an audit trail and a way to undo each AI change. Say whether both are planned.>

**What would change the tier:** <for each design choice holding a score down: the change,
the new score, the new tier, and any rule that applies.>

### Review and sign-off

| Item | Status |
|---|---|
| Legal or regulatory review | <Needed: why (box ticked or unsure, or F5 = 3) / Not needed>. <Complete / Pending, owner, expected date / Not decided> |
| Legal review link | <link / Not yet> |
| Tier sign-off | <name, role, date / Not signed off> |

### Evidence used

<Each artifact read, with its link.> Items labelled "Assumption" or "Changed by the PM" are
marked in the tables above.

### Re-assess when

Any trigger in "When to re-assess" in the rubric, and in particular for this feature:
<the 2 or 3 triggers most likely here, such as an increase in autonomy>.
