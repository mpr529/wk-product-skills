# Reference: pillar quarterly plan

Background for [SKILL.md](SKILL.md): what the deck contains, the one-narrative-per-level
model, the scope rules, how the four stages hand off, and a symptom → cause → fix
table. SKILL.md carries the run procedure; this file carries the context behind it.

---

## Purpose

Pillar leads present a quarterly plan to stakeholders every quarter. The L1
Initiative and L2 Capability data already lives in Jira TPMO, but assembling it
into a presentable deck is manual. This skill reads Jira and produces the deck.

## What it produces

1. Cover slide.
2. A quarterly plan slide: swimlane per Initiative, one column per month of the
   quarter, plus a `Later` column when work is genuinely dated after the quarter.
   There is no `TBD` column and no `Earlier` column: a milestone dated BEFORE the
   quarter is simply not drawn, so the three month columns get the width an
   `Earlier` column used to take. A capability with a pre-quarter EAP and an
   in-quarter GA therefore renders one bar, badged `GA`, in its GA month. A
   capability left with no drawable milestone — no EAP or GA date at all, or every
   date preceding the quarter — draws no bar, does not sit in `Later`, and cannot
   cause `Later` to appear. It is not dropped from the deck: it keeps its detail
   card, showing its dates as they are, and it is listed on the coverage slide with
   the reason. An initiative whose every eligible capability is barless renders an
   empty swimlane. EAP and GA badges only. Spills onto a `(cont.)` plan slide
   when the swimlanes cannot all fit at a legible bar height.
3. One detail slide per Initiative (spilling to `(cont.)`): the Initiative's
   Vision — its single narrative — then capability cards, each showing its
   single narrative (Scope), C0/EAP/Beta/GA dates, and Brief / Demo / Prototype
   links. One text block per entity, not two.
4. A coverage slide listing everything excluded and why — every excluded issue
   key, spilling onto a `(cont.)` slide rather than truncating the list. Its last
   category, **Capabilities with no plan bar**, is the one place a reader looks
   for an eligible capability that has no bar. It covers capabilities that ARE in
   the deck (they have detail cards) but draw none — whether because they have no
   EAP or GA date at all or because every date they have precedes the quarter —
   and each line names which. Unlike the other four categories it is computed at
   render time from the quarter's bounds, not read from `excluded`.

## The narrative model

Each level carries exactly ONE narrative section, mirroring the TPMO Jira
description templates after
[Workiva/tpm-utility-apps PR #574](https://github.com/Workiva/tpm-utility-apps/pull/574)
removed `Amplify Overview`:

| Level         | Section      | `pillar_data.json` fields |
| ------------- | ------------ | ------------------------- |
| L1 Initiative | `h2. Vision` | `vision` / `vision_raw`   |
| L2 Capability | `h2. Scope`  | `scope` / `scope_raw`     |

An L1 has no `Scope` section and no `scope` field; an L2 has no `Vision` section
and no `vision` field. The lookups are strict — no `Amplify Overview`,
`Overview` or `Customer Outcome` alternates, no preamble fallback — so a ticket
still on the old template warns instead of silently borrowing retired text. See
[`references/jira_field_map.md`](references/jira_field_map.md).

## Scope rules

Initiatives and Capabilities in `In Progress`, `Scoping`, `Discovery`,
`Prioritized To Do`, `Not Started`, or `On Hold` are included. Done and Closed
stay off the plan. The filter is applied by `parse_jira.py`, never
by the Jira query — everything is fetched so that everything excluded can be
named on the coverage slide. An Initiative with no eligible Capability is
dropped and recorded on the coverage slide.

## How it runs

Four stages, each with a file hand-off so any one can be re-run alone:

1. **Fetch** — the agent queries Jira via MCP and writes `jira_raw.json`. It
   fetches every Initiative and Capability in **any** status: the status filter
   lives in stage 2, so that stage 2 can report what it dropped. Filtering during
   the fetch would make the coverage slide report `None (0)` exclusions for
   issues that really were dropped. By default the pillar label is on
   Initiatives and every Contents child is included. When the user says the
   label is on Capabilities, fetch those Epics instead and nest each under its
   Contents parent, skipping children that lack the label. See SKILL.md.
2. **Parse** — `scripts/parse_jira.py` applies the status filter, resolves the
   narrative/date/link slots deterministically, and writes `pillar_data.json`
   with an `excluded` block (five categories: initiatives excluded by status,
   initiatives with no eligible capability, capabilities excluded by status,
   capabilities under an excluded initiative, and capabilities with no EAP or GA
   date) and a `warnings` list. Every category is always present, as an empty list
   when unused. The last one is the only category whose entries remain in
   `initiatives` too — those capabilities keep their detail cards and lose only
   their plan bar. The parse report counts all five. Note that the deck's
   **Capabilities with no plan bar** block is the quarter-aware superset of that
   last category, computed by `generate-lib.js`, so its count can exceed the parse
   report's.
3. **Summarize** — the agent compresses each entity's one raw narrative to slide
   length in place: an initiative's `vision_raw` into `vision`, a capability's
   `scope_raw` into `scope`, ~40 words each.
4. **Generate** — `scripts/generate.js` renders the deck and `scripts/group.js`
   groups each plan item's shapes.

## Failure modes

| Symptom                                                                | Cause                                                                                                                                                                    | Fix                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deck has no logo or cover art                                          | Brand assets not extracted                                                                                                                                               | Run `scripts/stage1_extract.py`                                                                                                                                                                                                                                                                |
| `pptxgenjs not found`                                                  | Not on `NODE_PATH`                                                                                                                                                       | `npm install -g pptxgenjs && export NODE_PATH="$(npm root -g)"`, or if that fails with `EACCES`, `npm install --prefix ~/.local pptxgenjs && export NODE_PATH="$HOME/.local/node_modules"` (a non-global `--prefix DIR` installs to `DIR/node_modules`; only `-g` uses `DIR/lib/node_modules`) |
| A capability is missing from the deck                                  | Its status is not one of the four eligible ones                                                                                                                          | Check the coverage slide — it is listed there                                                                                                                                                                                                                                                  |
| An active capability is missing even though its own status is eligible | Its parent initiative's status is not eligible, so the whole initiative (and every capability under it) is excluded                                                      | Check the coverage slide's "capabilities under excluded initiatives" block — this is usually a Jira data problem worth flagging upstream                                                                                                                                                       |
| A card reads "Not documented in Jira"                                  | The initiative's `Vision`, or the capability's `Scope`, resolved to nothing — often a ticket still written to the pre-PR-#574 template, carrying only `Amplify Overview` | The parse report names the issue, the slot, the headings it looked for, and the headings the description actually has — compare the two and fix the Jira heading, or accept that the text is genuinely absent                                                                                  |
| A date shows as raw text                                               | Jira has prose where a date belongs                                                                                                                                      | Fix the Jira field, or accept it; the parse report warns about it                                                                                                                                                                                                                              |
| An initiative is missing entirely                                      | Its own status is ineligible, or it has no eligible capabilities                                                                                                         | Check the coverage slide                                                                                                                                                                                                                                                                       |
| Asset extraction refuses an existing file                              | The destination already has a different file with the same name                                                                                                          | Choose a skill-specific `PQP_ASSETS_DIR`, or set `PQP_ASSETS_FORCE=1` only when replacement is intentional                                                                                                                                                                                     |
| `generate.js` throws `... "months" ... does not match ...`             | `pillar_data.json` was hand-edited so `months` and `quarter` disagree                                                                                                    | Fix whichever of the two is wrong, or delete `months` and let the quarter drive the columns                                                                                                                                                                                                    |
| `group.js` exits with `source deck not found`                          | `PQP_OUT` does not name a file in the current directory                                                                                                                  | Run it from the directory `generate.js` wrote to, or set `PQP_OUT` to the deck's path                                                                                                                                                                                                          |
| `generate.js` throws `Column bucket "..." was not resolved`            | `resolveColumns()` in `scripts/generate-lib.js` was called with a different initiatives list than the one whose capabilities are being placed with `planItemsFor()`      | Call `resolveColumns()` with the exact same initiatives array that will be rendered before placing any capability                                                                                                                                                                              |
