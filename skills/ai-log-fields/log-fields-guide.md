<!-- The wording matches the wiki page "Required AI Log Fields Adopted by All Teams". When that page changes, change this file too. -->

# Required AI log fields: the guide

Use this wording exactly. How to choose a feature ID and team ID is on the wiki page "Feature ID and Team Id" (AKH space). Don't repeat it here.

## What this step is

Every AI feature sends the same required fields in its logs. With the same fields everywhere, one view can show which AI feature did something, which team owns it, and whether the AI was involved in each change it made.

This guidance covers four things:
- Where you log your feature ID and team ID, so every feature's IDs can be pulled together.
- The required fields.
- How the AI attribution header reaches the Activity Log, including when a person takes a step in the middle of the AI's work.
- A test you run as soon as your feature shows up in dev, to check that your IDs and the header come through.

How to choose your feature ID and team ID is on the existing page "Feature ID and Team Id" (530844003). This page doesn't repeat it.

PMs confirm the IDs and run the test. Engineering applies the IDs and the header.

**In plain words:** every time the AI does something, our systems write a short note about it in the logs. The required fields are the parts of that note every team fills in the same way: which feature the AI was working for (the feature ID), which team owns it (the team ID), and, when the AI changes something, a stamp that says the AI was involved (the AI attribution header). When every team writes the note the same way, anyone can see which AI features are running, who owns them, and what the AI changed.

**What you do as the PM:**
- Write down your feature ID and team ID once they show up in dev.
- For each point where a person steps in, ask engineering one question: does the app pass the AI stamp on?
- Run the ID test on the dashboard, and write down the result.

### Words you'll see

| Word | In plain words |
| :- | :- |
| Log | The record our systems keep of what happened, one line per event |
| Feature ID | The feature's name tag in the logs, like `agentic_chat`. Every agent in the feature uses the same one |
| Team ID | The owning team's name tag in the logs, like `grc` |
| Header | A label that travels with each request one service sends another, like the address on an envelope. Engineering's code adds it. You never type it |
| AI attribution header | The stamp that says "the AI was involved". Its technical name is Wk-Performed-From |
| Human step | A point where the AI stops and a person does something: approves an action, answers a question, or applies a draft |
| Correlation ID | A tracking number for one AI run, like a parcel tracking number. Every service the run reaches logs the same number |
| Session ID | A number that ties every turn of one AI conversation together, including the turns after a person answers |
| Service or delegated token | The kind of sign-in one service uses to call another, for itself or for a person. Only these can carry the AI stamp. If an app uses the person's own sign-in, the stamp doesn't count |
| Activity Log | The history customers see of who did what in their workspace. Performed By shows the person. Performed Via shows the AI |
| Dev and production | Dev is the test environment where your team builds. Production is where customers use the feature. Each production region (US, EU, APAC, CA) keeps its own logs |
| Governance file | The feature's governance record in the AI PDLC |
| The AI service's list of valid IDs | The list of feature IDs and team IDs the AI service knows. Engineering looks after it |
| AI Activity Audit Trail | A dashboard in Splunk that follows one AI run through the logs and shows whether the fields came through |

## Where you log your IDs

There's no ID when building starts. You log it as soon as your code starts sending it, or it first shows up in dev.

**In plain words:** you write the IDs down once, in the governance file, as soon as they show up in dev. The AI service keeps its own list of IDs it knows, so the spelling there has to match yours exactly.

| When | What happens | Where it's written down |
| :- | :- | :- |
| Building starts | No ID yet. The log fields section says "Not sent yet" | The governance file in the AI PDLC |
| The code starts sending the ID, or it first shows up in dev | The PM records the feature ID and team ID. The AI PDLC skill checks the spelling against the AI service's list of valid IDs | The governance file. If an ID is missing from the AI service's list, engineering usually adds it there. A PM can too, using the skill's draft |
| First run in dev | The PM runs the ID test and records the result | The governance file |
| Before the gating meeting | The ID test has passed in dev | The governance file |
| After launch | The PM runs the ID test once in each production region the feature is on in | The governance file |
| The feature changes (a new agent, a new human step, a new service it writes to) | The PM runs the ID test again and updates the section | The governance file |

**Two places, two jobs:**
- **The governance file in the AI PDLC** is where the PM logs the feature ID and team ID together, with the feature's agents, its human steps and its test results. It's the one place that pairs each feature with its team.
- **The AI service's list of valid IDs** is the engineering list. The skill checks every ID against it. Engineering usually adds an ID that's missing, and a PM can too.

**How it gets pulled together:** every feature records the same section in the same format. So the AI PDLC can list every feature's IDs in one place, compare them with what the logs and the LaunchDarkly allow list show, and track adoption team by team.

### The log fields section of the governance file

```yaml
ai_log_fields:
  feature_id: your_feature_id        # exactly as sent in X-Workiva-Feature-ID
  team_id: your_team_id              # exactly as sent in X-Workiva-Team-ID
  status: seen_in_dev                # not_sent_yet | seen_in_dev | seen_in_production
  first_seen_in_dev: 2026-12-14
  in_ai_service_list: yes            # both IDs are in the AI service's list of valid IDs
  agents:
    - name: your-agent-name
  human_steps:
    - kind: app_runs_tool            # approval | question | app_runs_tool | ai_drafts_person_applies
      what: The app saves the item the AI proposed
      passes_header: yes             # yes | no | not_confirmed | not_needed
  id_test:
    - date: 2026-12-14
      environment: dev
      correlation_id: 00000000-0000-0000-0000-000000000000
      result: pass                   # pass, or what failed
```

## The required fields

| Field | What it is | Who sets it | Required |
| :- | :- | :- | :- |
| Feature ID | Which product feature the AI is working for. Sent in the `X-Workiva-Feature-ID` header or set as `feature_id` in the stored agent configuration | Engineering | Required |
| Team ID | The team accountable for the feature. Sent in the `X-Workiva-Team-ID` header or set as `team_id` in the stored agent configuration | Engineering | Required |
| Wk-Performed-From | Marks a change as made by the AI: `workiva-ai` for the AI service, `mcp:<client name>` for the MCP gateway | The AI service and the MCP gateway set it on their own calls. An app that makes a change on the AI's behalf must pass it on | Required on every change the AI makes |
| Wk-Performed-From-Id | Which registered app made the change, as its OAuth client ID (`ml-agent-service` for the AI service) | Same as Wk-Performed-From | Required with Wk-Performed-From |
| Agent name | Which agent ran. Sent in `X-Workiva-Agent-Name` or taken from the stored agent configuration | Engineering | Optional |
| Feature version | Which version of the feature ran. Sent in `X-Workiva-Feature-Version` | Engineering | Optional |
| Correlation ID | Ties one request together across every service it reaches | Set for you | Set for you |
| Session ID | Ties every turn of one AI conversation together, including after a person answers | Set for you | Set for you |

**Spelling matters.** `my_feature` and `my-feature` are two different IDs. Use the exact spelling in the AI service's list of valid IDs, in the code and in the governance file.

**In plain words:** you don't set any of these fields yourself. Engineering does. Your job is to check that the feature ID and team ID are right, and that they match what's written in the governance file.

**Questions to ask engineering:**
- What feature ID and team ID does our code send?
- Are both in the AI service's list of valid IDs? If not, can you add them?
- Does every agent in our feature send the same feature ID?

## How the AI attribution header flows

**In plain words:** when the AI changes something, for example it updates a document, the change is stamped "the AI was involved". The stamp travels with the request, like a label on a parcel. When the AI service makes the change itself, the stamp is always there. When your app makes the change for the AI, for example after the person clicks Insert, your app has to copy the stamp over. If it doesn't, the Activity Log shows only the person, and nobody can tell the AI was involved.

1. A person asks the AI to do something.
2. When the AI service calls another service to make a change, it adds Wk-Performed-From and Wk-Performed-From-Id.
3. The service that makes the change copies them into the activity record.
4. The Activity Log shows the change with the person under Performed By and the AI under Performed Via.

**The rule that matters:** only a service token or a delegated token can carry the header. If an app makes the call with the person's own token, the header doesn't count, and the record shows only the person.

### When a person takes a step in the middle

| Human step | Who makes the change | Does the AI attribution arrive? | What the team does |
| :- | :- | :- | :- |
| **Approval:** the person approves an action the AI asked to take | The AI service | Yes. The AI service adds the header as usual | Nothing extra. A decline shows in the AI service logs with the outcome "denied" |
| **Question:** the AI asks the person for more information | No change is made at this step | Not needed | Nothing extra. The AI carries on with the same run after the answer |
| **App runs the tool:** the AI asks the app to run a tool, and the app makes the change | The app | Only if the app passes it on | The app sends Wk-Performed-From and Wk-Performed-From-Id, with a service or delegated token, when it makes the change |
| **AI drafts, person applies:** the AI writes a draft and the person clicks Insert or Apply | The app | Only if the app passes it on | It depends on how the draft is stored. If the change comes from the AI's draft, the app passes the header on, so the record shows the AI was involved |

The last two are where the header most often gets lost, because the app makes the change, not the AI service.

**What to ask for each kind of step:**
- **Approval:** nothing to ask. The AI service makes the change and stamps it.
- **Question:** nothing to ask. Nothing changes at this step.
- **App runs the tool:** "When the app makes this change for the AI, does it pass the AI stamp on, with a service or delegated token?"
- **AI drafts, person applies:** "When the person clicks Insert or Apply, does the app pass the AI stamp on, with a service or delegated token?"

**Correlation IDs when a person steps in:** when the person answers or approves, or the app reports back, that message gets its own correlation ID. The AI's work after that, and its activity records, stay on the turn's first correlation ID. Use that first ID in the ID test. The session ID links them all.

## The ID test

Run it the first time your feature runs in dev, then once in each production region after launch, and again when the feature changes.

**In plain words:** the test checks the note your feature left in the logs. You run your feature once, find that run on the dashboard, and look at six panels. Each panel answers one question, like "does the log know which team owns this?"

| Step | What to do |
| :- | :- |
| 1. Run your feature | Run it once in dev. If it has human steps, do one run that goes through each of them |
| 2. Open the dashboard | Open the AI Activity Audit Trail dashboard, choose the environment, and set the time range to cover your run |
| 3. Pick your run | Type your feature ID. The dashboard lists your feature's 10 most recent runs, with the team ID, agent, session ID and how many answers or approvals the session had. Click your run. The list shows each run's first correlation ID, so it's the right ID for a run with a human step. You can also paste a correlation ID from the Activity Log's See Details instead |
| 4. Check the results | Use the table below |
| 5. Record the result | Add the date, environment, correlation ID and result to the governance file |

**Dashboard link (dev, last 24 hours):** https://search.splunk.workiva.net/en-US/app/search/ai_activity_audit_trail?form.env=kinesis-wk-dev&form.t.earliest=-24h&form.t.latest=now

To open it with your feature's runs already listed, add `&form.fid=` and your feature ID to the end of the link.

| Environment | Choose | What it is |
| :- | :- | :- |
| Dev | kinesis-wk-dev | The test environment where your team builds |
| Production US | kinesis-harbour-prod | Where customers in the US use the feature |
| Production EU | kinesis-harbour-prod-eu | Where customers in Europe use the feature |
| Production APAC | kinesis-prod-apac | Where customers in Asia Pacific use the feature |
| Production CA | kinesis-prod-ca | Where customers in Canada use the feature |

### What a pass looks like

| Panel | What it tells you | Pass | If not |
| :- | :- | :- | :- |
| Feature ID | The logs know which feature the AI was working for | Your feature ID, spelled exactly as in your governance file | Blank: the code isn't sending it. Different: the spelling doesn't match. Engineering fixes the header or the stored configuration |
| Team ID | The logs know which team owns it | Your team ID, spelled exactly as in your governance file | Blank or different: engineering fixes the header or the stored configuration |
| Performed from (set by the AI service itself) | The AI service stamped its own work | `workiva-ai` | This is the AI service's own label. It shows even when the header didn't reach other services, so always check the next three panels |
| Services the AI called that missed the header | Every service the AI called got the stamp | 0 | Panel 5 shows which service. Engineering checks that the tool calling that service sends the header |
| 5. Services the AI's work reached | The stamp reached every service the AI's work touched | Every service shows OK or EXPECTED | WARN: the header didn't reach that service. PARTIAL: it reached it only some of the time |
| 6. Every activity record stored for this request | Every change saved in this run shows the AI was involved | Every record shows OK | CHECK: the app that called the AI wrote this record, usually at a human step. Find it in the Activity Log by its event ID and check that Performed Via shows the AI. WARN: the header didn't reach the service, so the record probably shows only the person |

**If you get stuck:**
- **No runs are listed:** check the environment, and set the time range to cover your run, for example the last 7 days. The feature has to have run in that window.
- **The dashboard asks you to sign in:** it's in Splunk. Sign in with Okta.
- **A panel doesn't pass:** copy the correlation ID and send it to engineering, with the name of the panel.

## Technical details

- **Label headers:** `X-Workiva-Feature-ID`, `X-Workiva-Team-ID`, and the optional `X-Workiva-Agent-Name` and `X-Workiva-Feature-Version`. Labels can also come from the request body or the stored agent configuration. The order is body, then stored configuration, then header.
- **The AI service's list of valid IDs:** `config/labels.yaml` in ml-agent-service, also returned by `GET /api/v0/labels` and shown in Agent Factory. To add an ID, open a pull request that adds the value to the list. No code change is needed. Engineering usually opens it, a PM can too, and the AI Agents and Frameworks team reviews it. An ID that isn't on the list gets a warning (`unrecognized_label_allowed`), not a block.
- **Wk-Performed-From:** set to `workiva-ai` by the AI service and `mcp:<clientName>` by the MCP gateway. Wk-Performed-From-Id is the OAuth client ID of the app that made the change. Both are trusted only on service or delegated tokens (ml-agent-service ADR-0002).
- **Human steps in the AI service:** tool confirmation, human input, and client tools (`execution_type: client`). On the v1 API the answer goes to `POST /api/v1/sessions/{session}/turns/{turn}/resume`, and the AI's work after it stays on the turn's first correlation ID. On the older v0 API the answer is a new request with its own correlation ID, so test that ID too.
- **Tool outcomes in the AI service logs:** `tool.call.complete` with the outcome success, error, denied (declined at an approval) or cancelled.
- **The dashboard:** AI Activity Audit Trail (`ai_activity_audit_trail`, Search app). Its inputs are feature ID (`form.fid`), correlation ID (`form.cid`), environment (`form.env`) and time range (`form.t.earliest`, `form.t.latest`). The feature ID lists the 10 most recent runs from the AI service's request logs: the requests that start a run, not the requests that answer or approve. The answers-or-approvals count is the number of resume requests in the same session. Clicking a run fills in its correlation ID. Its event IDs match the Activity Log's event IDs.
