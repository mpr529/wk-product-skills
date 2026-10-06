# Pillar configuration

There is no Pillar field in Jira. A Pillar is resolved one of two ways:

1. **By label** — look the Pillar name up in the table below and filter TPMO
   Initiatives by that label.
2. **By explicit keys** — the user supplies TPMO Initiative keys directly.

If the user gives neither, ask. Never guess a Pillar and never invent keys.

## Pillar → Jira label

| Pillar              | Label      |
| ------------------- | ---------- |
| Intelligence        | `pxf`      |
| Platform            | `platform` |
| GRC                 | `grc`      |
| Sustainability      | `sm`       |
| Financial Reporting | `fr`       |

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
