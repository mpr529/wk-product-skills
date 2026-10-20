# Reference: pillar final roadmap

## Purpose

After a pillar's quarterly review, leadership needs one answer per L1/L2: when
does it land, and what is it for? The plan deck answers a different question (what
are we proposing, and what is missing), so its month buckets, detail cards and
coverage slide are too much for that audience. This deck is the high-level
follow-on, built from the same Jira data and drawn in the same family.

## Slides

1. **Cover** — `<Pillar> Final Roadmap`, the quarter, and today's date.
2. **Initiative overview** — the plan skill's overview slide: a card per owned L1
   with its Vision and status, and the "Also delivering outside our initiatives"
   band in the `separate` layout. Spills to `(cont.)` as in the plan deck.
3. **`<Pillar> — <Quarter> roadmap`** — the Initiative Dashboard timeline:
   - Columns: the quarter's three months, the month after, then **Later**. The
     month holding today is tinted and labelled "This month"; the orange line is
     today.
   - A lane per owned L1 (colour matches its overview card), then a lane per L1
     we do not own that hosts some of our L2s, marked **UNDER** (the `separate`
     layout; in `inline` those L1s are ordinary lanes). They are still our
     roadmap, so they are here, not on the commitments slide.
   - A row per L2: name, then key (linked), Jira status and its Solution pills.
     The lane header for each L1 carries the dashed rollup. See [Solutions](#solutions).
   - Markers: C0 (purple), EAP (blue), GA (green), each on its exact date. Close
     markers sit side by side, the latest kept in its own month. A line joins a
     row's first and last marker. The first milestone after the window is drawn
     in Later as `GA Mar '27`. Milestones before the window are not drawn.
   - **Fitting, in order:** everything on one slide with two-line rows; else one
     slide with compact one-line rows (key, name, one Solution pill and +N); else two-line rows
     over as few slides as needed, balanced at lane boundaries, splitting a lane
     (header repeated with `(cont.)`) only when it is too big for a slide. One
     slide beats two for an executive read.
4. **`<Pillar> — cross-pillar commitments`** (only when there are asks):
   - **WE DELIVER FOR `<pillar>`** — a lane per pillar that asked us, a row per
     deliverable (our L3): what it is (the ask's first clause), our ticket, who it
     is for (their L2), the ask status, and one marker carrying the need-by date.
     Only Committed and In Discussion asks, as in the plan deck; asks on our own
     L2s are left out because those L2s are on the roadmap.
   - **WE NEED FROM `<pillar>`** — our asks of other pillars, same row shape,
     dated by need-by or else the ticket's Jira due date (`Oct 30 due`).
   - Marker states: solid = Committed, hollow = In Discussion, `✓` = the ticket is
     done, dashed = the date passed and it is not done. Undated rows say so.
   - Same fitting rules as the roadmap.
5. **What changed since the `<date>` plan** — when a baseline was given, or the
   notes file lists sourced `changes`. Critical, verified changes only; see
   [What changed](#what-changed).

**Released this quarter.** The plan parse drops Done/Closed L2s. `build_roadmap.py`
rebuilds the ones with a C0/EAP/GA date in the quarter from `jira_raw.json` and
puts them back under their L1 as Done, so what shipped shows as `✓ GA` instead of
disappearing (and reads as a STATUS change, not REMOVED).

## Marker states

| Marker | Meaning |
| --- | --- |
| solid `GA` | Firm date in Jira, not yet passed |
| hollow `✓ GA` | Released: date passed and the capability is Done/Closed |
| dashed `GA` | Date passed, capability not Done |
| dashed `C0?` / `EAP?` / `GA?` | Tentative: the heading names a date the plan parse cannot read as firm (two-digit year, "Nov 20 target") |
| hollow date (cross-pillar) | Ask still In Discussion |

Tentative dates are read only from the C0 / EAP / GA headings, only when there is
no firm date, and never shown as firm.

## Solutions

Each L2 row shows the GTM Solutions it drives toward, so leadership sees what
the work is for (the deck has no health/RAG pill). They come from the L2's Jira
labels, `solution-<id>` (for example `solution-sec-reporting`). Owners set them
from the Initiative Dashboard's Details drawer, which only offers catalog
Solutions, or add the labels in Jira; labels outside the catalog are not drawn.

- **Row pills:** up to two names, then `+N`. When a name does not fit, only the
  longest is shortened with "…". When two names would both be cut short, one
  name and `+N` is shown instead. Compact rows show one name and `+N` (or two
  short names when they fit). The speaker notes list every row's Solutions in
  full.
- **Lane rollup:** each L1 lane header shows its L2s' Solutions as dashed pills,
  most-used first. An L1 never has Solutions of its own.
- **Colour:** one outline colour per Solution Group (Financial Reporting, GRC,
  Operational Reporting, Sustainability), keyed right of the slide title. `+N` is
  grey.
- **No Solutions:** no pills, and a Step 4 warning that names the L2. Fetched
  without `labels` gets its own warning: re-fetch rather than report it untagged.
  With nothing tagged, the column header drops "· SOLUTIONS" and there is no key.
- **Unknown labels:** a `solution-*` label that is not in the catalog is not
  drawn, and Step 4 warns.

`scripts/solutions_catalog.json` is a copy of the dashboard's catalog
(`apps/initiative-dashboard/src/solutions-catalog.js` in
`Workiva/tpm-utility-apps`, added by tpm-utility-apps#716). That catalog is
generated from Salesforce Product2 and Solution Hub data. When Step 4 keeps
reporting unknown labels, refresh the copy in a wk-product-skills checkout and
open a PR (never during a deck run), with `SK` set to this skill's folder there:

```bash
node --input-type=module -e "
const m = await import('<tpm-utility-apps>/apps/initiative-dashboard/src/solutions-catalog.js');
console.log(JSON.stringify({
  _comment: 'Copy of the Initiative Dashboard Solutions catalog (Workiva/tpm-utility-apps apps/initiative-dashboard/src/solutions-catalog.js). Refresh it with the command in reference.md#solutions; do not edit by hand.',
  source: { ...m.SOLUTIONS_CATALOG_SOURCE }, groups: [...m.SOLUTION_GROUPS],
  solutions: m.SOLUTIONS_CATALOG.map((s) => ({ id: s.id, name: s.name, group: s.group })),
}, null, 1))" > "$SK/scripts/solutions_catalog.json"
```

## Notes file

`roadmap_notes.json`, optional:

```json
{
  "notes": [
    {"key": "TPMO-596", "note": "Workiva BI parity EAP Nov 30 → GA Dec 31", "by": "Breanna Whipple", "on": "2026-10-15"}
  ],
  "changes": [
    {"kind": "OWNER", "key": "Fact Repo", "text": "Fact Repo moved from Sustainability to Data Foundations."}
  ]
}
```

- `notes` — drawn in italics in the widest empty stretch of that row's timeline,
  ending `(Breanna, Oct 15)`, and always copied in full to the slide's speaker
  notes (a compact row has room for one line). `key` is an L2 key or an ask's L3
  ticket key.
- `changes` — extra critical lines for the What changed slide, for changes Jira
  does not show (ownership moves, re-plans agreed in a meeting): `kind`, `name`,
  `text`, and a source, either `source` ("TPMO-562 status update, Oct 19") or
  `by` + `on`. A line with no source is unverified and stays off the slide (Step 4
  warns). They follow the computed lines, or make the slide on their own when
  there is no baseline. Only lines the user states.
- `by` is the full name (the slide shows the first name); `on` is the date the
  call was made. `key` may also be an outbound ask's ticket.

## What changed

`build_roadmap.py --baseline` compares the plan run's `pillar_data.json` with
today's and grades every difference. Only **critical** lines reach the slide,
each with its source (Jira, the asks list, or the named person). **Minor** lines
go to the speaker notes, and **verify** lines (likely data errors) stay off the
slide entirely: Step 4 prints them so someone fixes Jira first.

| Kind | Grade | When |
| --- | --- | --- |
| REMOVED / ADDED | critical | An L2 left or joined the roadmap |
| SLIPPED / PULLED IN | critical | A C0, EAP or GA date moved a week or more |
| DATE REMOVED / UNCONFIRMED | critical | A firm date is gone, or is now only tentative |
| DATED | critical | A milestone got its first date |
| RELEASED / ON HOLD | critical | The L2 moved to Done/Closed or On Hold |
| DROPPED | critical | A Committed ask is no longer Committed, or left the list |
| COMMITTED | critical | Asks became Committed; one line per asking pillar, with the need-by range |
| NEED-BY MOVED | critical | A Committed ask's need-by moved a week or more |
| DATE / STATUS / ASK | minor | Moves under a week, other status changes, asks still short of Committed |
| DATE | verify | A date moved more than two months back to before the plan was built |

Order on the slide: risks first (removed, slipped, unconfirmed, dropped), then
good news. Nine lines a slide; "No critical changes since the plan" when none.

The baseline must be the same pillar and quarter; `build_roadmap.py` exits 2
otherwise. A baseline without an `asks` block (the plan run skipped Step 2b)
lists no ask changes rather than calling every ask new. Keep the plan run's
`pillar_data.json` (for example as `pillar_data_<date>.json`) when building the
plan deck so it is there for this one.

## Shared code

Reused from `pillar-quarterly-plan/scripts` rather than copied: `parse_jira.py`
(also imported by `build_roadmap.py` for its section and date helpers),
`parse_asks.py`, `generate-lib.js` (quarter bounds, the separate/inline split,
planned-ask rules, overview page layout, text fitting), `import_slides.js`, and
the brand assets. `generate.js` here redraws the plan skill's cover and overview
with those same helpers so the two decks match; if the plan skill's overview
changes, change it here too.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| No Solution pills anywhere | Capabilities fetched without `labels` | Re-fetch with `labels` (Step 1) |
| Some L2s have no pills | They are not tagged yet (Step 4 names them) | Ask their owners to tag them in the Initiative Dashboard drawer |
| Step 4 warns about an unknown `solution-*` label | The catalog copy is older than the dashboard's | Refresh `scripts/solutions_catalog.json` ([Solutions](#solutions)) |
| Every L2 listed as ADDED | Baseline from another pillar or quarter | Use the plan run's file for the same pillar and quarter |
| A milestone you expected is not drawn | Date is before the window, or the heading is not a readable date | Check the Step 4 report; fix the date in Jira |
| An ask is missing from the commitments slide | Status is not Committed or In Discussion, or it is on our own L2 | Expected; the plan deck's coverage slide lists those |
| `Cannot find module .../pillar-quarterly-plan/...` | The plan skill is not installed alongside | Sync the whole skills library, not this folder alone |
| A note never appears | Its key matches no L2 or ask ticket (Step 4 warns) | Fix the key in the notes file |
