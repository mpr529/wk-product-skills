# Pillar configuration

There is no Pillar field in Jira. A Pillar is resolved one of two ways:

1. **By label** — look the Pillar name up in the table below and filter TPMO
   Initiatives by that label.
2. **By explicit keys** — the user supplies TPMO Initiative keys directly.

If the user gives neither, ask. Never guess a Pillar and never invent keys.

## Pillar → Jira label

| Pillar                   | Label      |
| ------------------------ | ---------- |
| Intelligence             | `pxf`      |
| Platform                 | `platform` |
| GRC                      | `grc`      |
| Sustainability           | `sm`       |
| Financial Reporting      | `fr`       |
| Data Foundations         | `data_foundation` (also on Capabilities) |
| Reports and Productivity | `RP`       |

This table is a starting point, not a verified Workiva-wide mapping. Confirm the
label with the user on first use for a Pillar, and add rows here as they are
confirmed. A Pillar that is not listed must be run with explicit keys.

**Persisting a newly confirmed label.** When the user confirms a label for a
Pillar that is not in the table, offer to add the row — say which Pillar and
label you would add, and edit this file once they agree. Do not edit it without
asking, and do not add a label you inferred rather than had confirmed. The next
run then resolves the Pillar without asking again.

## JQL used for the label path

```
project = TPMO AND issuetype = Initiative AND labels = "<label>"
ORDER BY key ASC
```

Paginate with `max_results` / `start_at` until no further results.

### Why there is no status filter here

**Do not add `AND status in (...)` to this query.** The status filter belongs to
`scripts/parse_jira.py`, not to the fetch.

The deck's coverage slide exists to report exactly what was left out and why —
including `excluded.initiatives_by_status` and
`excluded.capabilities_under_excluded_initiatives` (an active capability whose
parent initiative is closed). The parser can only populate those blocks from
issues that are present in `jira_raw.json`. Filtering by status in the JQL means
an ineligible Initiative never reaches the parser, those blocks render as
`None (0)`, and the deck positively asserts that nothing was dropped while an
in-flight capability has silently vanished.

Fetch every Initiative carrying the label, in any status. Let `parse_jira.py`
filter and report. The eligible statuses are listed in
[`jira_field_map.md`](jira_field_map.md) for reference only — they are applied in
the parser.

## Cross-pillar asks list

SKILL.md Step 2b reads the **Asks** tab of the P&T Pillar to Pillar Asks List:
`https://docs.google.com/spreadsheets/d/11qE_BugVS6ao2hIgr6GsItBhmIJwr4o7SHCq-uDUzd8`.

Its **Quarter** column is column A, but the header cell currently reads
`Column 1` rather than `Quarter` (noticed 2026-12-03). `parse_asks.py` recovers
the column from its values and warns; fixing the header in the sheet removes the
warning. Before that recovery existed, every row read as undated and a deck took
the whole sheet regardless of quarter.

The sheet names pillars in its Asking Pillar / Dependent Pillar columns, not
always the way this deck does. Pass the sheet's spelling to `parse_asks.py
--pillar`:

| Pillar           | Name in the asks list |
| ---------------- | --------------------- |
| Data Foundations | `Data Foundation`     |

For a Pillar not listed, try the deck's Pillar name. If `parse_asks.py` exits 3 it
prints every pillar name the sheet uses: ask the user which one is theirs, then
offer to add the row here, the same way as a newly confirmed label.

### Ask statuses

The list's full `Ask Status` set, and what each one does here. It is the same
set tpm-skills' `tpm-initiative-review-deck` works from (its
`references/cross_team_asks.md` carries a rule per status), so a status the
sheet offers never warns — a warning means a spelling neither skill has seen,
which is a sheet to fix rather than a parser to widen.

| Ask Status                  | On the plan | Note                                               |
| --------------------------- | ----------- | -------------------------------------------------- |
| `Committed`                 | Yes         | Drawn with the Committed stripe                     |
| `Previously Committed`      | Yes         | Agreed earlier, re-confirming this cycle; Committed stripe |
| `In Discussion`             | Yes         | Drawn with the In Discussion stripe                 |
| `Needs Scoping`             | No          | Coverage slide                                      |
| `New`                       | No          | Coverage slide                                      |
| `Not Committed`             | No          | Coverage slide                                      |
| `Deferred`                  | No          | Coverage slide — moved to a later quarter           |
| `Flagged`                   | No          | Coverage slide — up for leadership review           |
| `Completed`                 | No          | Coverage slide — done, not forward plan work        |
| `Not an ask - intra-pillar` | No          | Row dropped entirely, with no warning: the sheet is saying to ignore it |

`Need-By (date)` is read by the same `normalize_date` as every Jira milestone
date, so the forms in [`jira_field_map.md`](jira_field_map.md) all work —
`2026-11-30`, `11/30/2026`, `Nov 15, 2026`, `2026 Q4`. `11/30/26` is refused as
ambiguous, exactly as it is for a ticket.

The `Dependency Ticket (team L3 epic)` cell is hand-kept and holds browse URLs
and trailing notes as well as bare keys, so the FIRST Jira key in the cell is
used and the raw cell is kept as `ticket_raw`. Two or more keys in one cell
warn and the first wins; no key at all warns and the ask shows with no L3.

## L2s under other initiatives

How a Pillar wants its L2s under L1s it does not own shown (SKILL.md Inputs):
`separate` or `inline`. Copy the value into `jira_raw.json` as
`"other_initiatives"`, and each ownership override onto that initiative's entry as
`"owned": true` / `false`. Ask the first time the parse report lists such L1s, and
add a row only when the user agrees to have the answer remembered.

| Pillar | Layout | Ownership overrides | Recorded |
| ------ | ------ | ------------------- | -------- |

## Customer Zero on the roadmap

Whether a Pillar shows C0 badges on its roadmap (SKILL.md Inputs). Copy the value
into `jira_raw.json` as `"show_c0"`. Ask the first time the parse report lists C0
dates, and add a row only when the user agrees to have the answer remembered.

| Pillar | Show C0 | Recorded |
| ------ | ------- | -------- |
| Reports and Productivity | yes | 2026-10-14 |
| Sustainability | yes | 2026-11-30 |

## Left out by request

Capabilities the user asked to keep out of a Pillar's deck. Copy them into
`jira_raw.json` as `"exclude": [{"key": "...", "reason": "..."}]`; `parse_jira.py`
drops them and the coverage slide lists them with the reason. Add a row only when
the user asks, and remove it when they say the capability is back in scope.

| Pillar           | Capability | Reason                              | Requested  |
| ---------------- | ---------- | ----------------------------------- | ---------- |
| Data Foundations | TPMO-993   | Snowflake Shared Table GA — not relevant in 2026 Q4 | 2026-10-09 |
