## Testing record

_Written before testing starts. Results and the after-launch plan are added by the 80% checkpoint. Proof is added after launch._

### Risk

**Risk tier and rationale**
<!-- Low, Medium or High, with the factors that drive it. Taken from the risk assessment -->


### Failure risks and thresholds

**Top failure risks**
<!-- 3 to 5 risks specific to this feature. Not generic ones: "cites a policy passage that doesn't support the answer", not "hallucination" -->


**Eval plan**
<!-- One row per risk: metric, grader, dataset, threshold. Thresholds are written before the first run -->

| Failure risk | Metric | Grader or check | Dataset | Threshold (set before the first run) |
| :- | :- | :- | :- | :- |
| | | | | |

**Results against thresholds**
<!-- Every metric against its threshold, recorded at the 80% checkpoint -->

| Failure risk | Grader or check | Threshold | Result | Met? | What was done if missed |
| :- | :- | :- | :- | :- | :- |
| | | | | | |

**Missed thresholds**
<!-- What was done: fixed and re-ran the full set, narrowed the design and re-scored, or recorded a risk acceptance by the PM -->


**Independent review**
<!-- Who reviewed the results -->


**Outputs read by a person**
<!-- Who read a sample of the outputs, and what they found. Needed at every tier -->


### Datasets

**Dataset name(s) tested in Agent Factory**
<!-- The name of each dataset you tested against in Agent Factory, plus a free-form description. Add one row per dataset. Where testing is described: ml-agent-service - Testing & Datasets -->


**Alternative testing**
<!-- If you didn't use Agent Factory, describe what you tested and how. Add a link if relevant -->


**Proof of testing**
<!-- For any testing that wasn't in Agent Factory: a link to the proof. It shows what was tested, what the AI answered, how each answer was scored, the date, and which version was tested -->

| Test set | Where it was run | Link to the proof | Date | Version tested |
| :- | :- | :- | :- | :- |
| | | | | |

**How the test set was made**
<!-- How the test cases were made (written by hand, generated, realistic examples checked by an expert, attack prompts) and when the set was last reviewed -->


### Data sources

**Data source checks**
<!-- For features that use RAG or a database: which data sources, their version or last update date, which data source checks were done, and their results -->


### Graders used

**Graders ticked**
<!-- Yes or No for every grader. Delete none. A table, because ticks get lost in a Google Doc -->

| Grader | Used? |
| :- | :- |
| Answer Relevancy | |
| Fairness | |
| Safety | |
| Groundedness | |
| Hallucination | |
| Contextual Relevancy | |
| Task Adherence | |
| Intent Resolution | |
| Correctness | |
| Tool Calls | |
| Agent Invoked | |
| Workflow Sequence | |
| Custom grader | |

**Graders left out, and why**
<!-- Any grader the eight questions pointed to that you didn't use, and the reason -->


**Custom grader description**
<!-- If you used custom graders, describe them -->


**Each custom grader**
<!-- One row per custom grader: its name, what it checks, what passes, what fails, the test cases it runs on, the failure risk it covers, and whether it failed an answer you know is bad -->

| Name | What it checks | What passes | What fails | Test cases it runs on | Failure risk it covers | Failed a known bad answer? |
| :- | :- | :- | :- | :- | :- | :- |
|  |  |  |  |  |  |  |

### Deterministic checks

**Scripts and rule-based checks**
<!-- For each one: what it checks, which failure risk, a link to the code, how it was tested and reviewed, and its results -->


### System prompt testing

**System prompt tests**
<!-- Which of the system prompt tests ran, and their results -->


### After-launch plan

**Link to Signals setup**
<!-- If the feature uses Signals in production: a link to the setup -->


**If you don't use Signals**
<!-- How you monitor the feature instead, with a link to it -->


**What's tested again**
<!-- One row for each test set or check: how often it runs, the pass mark, who gets the alert, and what they do next -->

| Test set or check | Where it runs | How often | Pass mark | Who gets the alert | What they do next |
| :- | :- | :- | :- | :- | :- |
|  |  |  |  |  |  |

**Reading real answers**
<!-- Who reads a sample of the answers customers get, and how often. If you're not allowed to read them, say so, and say what you'll look at instead -->


**Off switch**
<!-- How the feature is switched off or limited quickly, who can do it, when it was last tried and whether it worked, and what people do while it's off -->

| How it's switched off or limited | Who can do it | Last tried, and did it work? | What people do while it's off |
| :- | :- | :- | :- |
|  |  |  |  |

### Decision

**Good enough to go ahead?**
<!-- The PM's call, and why. Recorded at the 80% checkpoint -->


### After-launch proof

**Proof it's running**
<!-- Added after launch: a link that shows the checks running in production, the latest results against the pass marks, and the date -->

| Link that shows it running | Test set or check | Pass mark | Latest result | Met? | Date |
| :- | :- | :- | :- | :- | :- |
|  |  |  |  |  |  |

**Alerts and what was done**
<!-- Added after launch: one row for each alert or missed pass mark, with what you found, what was done, and whether the risk assessment and the testing plan were opened again -->

| Date | What happened | What you found | What was done | Risk assessment and testing plan opened again? |
| :- | :- | :- | :- | :- |
|  |  |  |  |  |

### Evidence used

**Documents read**
<!-- Each document the plan is based on -->


