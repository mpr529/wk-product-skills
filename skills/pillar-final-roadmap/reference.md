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
   - A row per L2: name, then its key as a small link and its Solution pills.
     No Jira status: the markers show where it stands, and the room goes to the
     name and the Solutions.
     The name is never cut short: a long one wraps at the label column's full
     width and its row grows a line. The lane header for each L1 carries the
     dashed rollup. See [Solutions](#solutions).
   - Markers: C0 (purple), EAP (blue), GA (green), each on its exact date. Close
     markers sit side by side, the latest kept in its own month. A line joins a
     row's first and last marker. The first milestone after the window is drawn
     in Later as `GA Mar '27`. Milestones before the window are not drawn.
   - **Fitting, in order:** everything on one slide with two-line rows; else one
     slide with compact one-line rows (key, name, one Solution pill and +N), but
     only when every name fits whole on its line; else compact rows over as few
     slides as needed, under the same condition; else two-line rows, with wrapped
     names, over as few slides as needed. Pages balance at lane boundaries and
     split a lane (header repeated with `(cont.)`) only when it is too big for a
     slide. One slide beats two for an executive read, but never at the cost of
     an L2's name.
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
5. **What changed since the `<date>` plan** — only the changes the user
   confirmed in Step 4b, each with its source; no slide when none are. See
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
labels, `solution-<id>` (for example `solution-sec-sedar`). Owners set them
from the Initiative Dashboard's Details drawer, which offers Platform and the
catalog Solutions, or add the labels in Jira; labels outside the catalog are not
drawn.

- **Row pills:** up to two names, then `+N`. When a name does not fit, only the
  longest is shortened with "…". When two names would both be cut short, one
  name and `+N` is shown instead. Compact rows show one name and `+N` (or two
  short names when they fit). The speaker notes list every row's Solutions in
  full.
- **Lane rollup:** each L1 lane header shows its L2s' Solutions as dashed pills,
  most-used first. An L1 never has Solutions of its own.
- **Colour:** one outline colour per Solution Group (Financial Reporting, GRC,
  Sustainability), keyed right of the slide title. `+N` is grey.
- **Platform or specific:** an L2 that serves all or most Solutions (about 80%
  or more) is **Platform**, `solution-platform`, saved on its own. Platform work
  built mainly for one or two Solutions carries those instead. Ticking every
  Solution to mean "all" is wrong: Step 4 warns at four or more, and when
  Platform is mixed with specific Solutions.
- **Platform pill:** grey, on the row and in the lane rollup like any Solution,
  but never in the group key. Platform is not a Bookings Category, so the
  scripts add it to the catalog copy (`PLATFORM` in pillar-proposed-roadmap's `roadmap_enrich.py`).
- **No Solutions:** no pills, and a Step 4 warning that names the L2, for the
  user to sort (SKILL.md Step 4). Fetched without `labels` gets its own
  warning: re-fetch rather than report it untagged. With nothing tagged, the
  column header drops "· SOLUTIONS" and there is no key.
- **Unknown labels:** a `solution-*` label that is not in the catalog is not
  drawn, and Step 4 warns.

`pillar-proposed-roadmap/scripts/solutions_catalog.json` is a copy of the dashboard's catalog, shared by both roadmap decks
(`apps/initiative-dashboard/src/solutions-catalog.js` in
`Workiva/tpm-utility-apps`): Salesforce Bookings Categories by Solution Group
(tpm-utility-apps#735), generated from Salesforce Product2 and Solution Hub data.
Its `aliases` map labels from the older, finer list (`solution-sec-reporting`)
to the category that covers them (SEC/SEDAR), as the dashboard does. When Step 4 keeps
reporting unknown labels, refresh the copy in a wk-product-skills checkout and
open a PR (never during a deck run), with `SK` set to the `skills/pillar-proposed-roadmap` folder there:

```bash
node --input-type=module -e "
const m = await import('<tpm-utility-apps>/apps/initiative-dashboard/src/solutions-catalog.js');
console.log(JSON.stringify({
  _comment: 'Copy of the Initiative Dashboard Solutions catalog (Workiva/tpm-utility-apps apps/initiative-dashboard/src/solutions-catalog.js). Refresh it with the command in reference.md#solutions; do not edit by hand.',
  source: { ...m.SOLUTIONS_CATALOG_SOURCE }, groups: [...m.SOLUTION_GROUPS],
  solutions: m.SOLUTIONS_CATALOG.map((s) => ({ id: s.id, name: s.name, group: s.group })),
  aliases: { ...m.SOLUTION_ALIASES },
}, null, 1))" > "$SK/scripts/solutions_catalog.json"
```

## Capability Groups

An L2 can name a **Capability Group** in its description (`h2. Capability Group`,
first line, up to 60 characters), shared by L2s that build on each other to
deliver one feature. It is optional: missing, blank or a placeholder (`N/A`,
`TBD`, `None`, an unedited `[...]` hint) means no group. The reading rules match
the Initiative Dashboard's, and matching ignores case and a leading bullet.

On the roadmap, members of a group are gathered together inside their lane
(anchored where the first member was), and each row carries a **tone bar** down
its left edge. Adjacent members join into one spine; a lone member or the end of
a run is inset. The tone is one of 8, picked from the group name the way the
dashboard picks it, so a group has the same colour in both. A **CAPABILITY
GROUPS** key under the legend names each group on that slide, and the speaker
notes list every row's group, so the colour is never the only signal. Nothing is
drawn when no L2 has a group. `roadmap_enrich.py` reads the group
(`capability_group`) into each capability's `group`; `roadmap-lib.js` does the
clustering, runs and tones. Both live in pillar-proposed-roadmap/scripts, with
`roadmap-render.js`, so the proposed deck draws its roadmap the same way.

## Notes file

`roadmap_notes.json`, optional:

```json
{
  "notes": [
    {"key": "TPMO-596", "note": "Workiva BI parity EAP Nov 30 → GA Dec 31", "by": "Breanna Whipple", "on": "2026-10-15"}
  ],
  "changes": [
    {"candidate": "released-tpmo-22"},
    {"candidate": "update-tpmo-1519", "text": "EAP moves to Nov 3 after the vendor slip"},
    {"kind": "OWNER", "name": "Fact Repo", "text": "Moved from Sustainability to Data Foundations", "by": "Breanna Whipple", "on": "2026-10-15"}
  ]
}
```

- `notes` — drawn in italics in the widest empty stretch of that row's timeline,
  ending `(Breanna, Oct 15)`, and always copied in full to the slide's speaker
  notes (a compact row has room for one line). `key` is an L2 key or an ask's L3
  ticket key.
- `changes` — what the user confirmed for the What changed slide (Step 4b),
  in their order of importance:
  - `{"candidate": "<id>"}` picks a Step 4 candidate; it keeps its evidence as the
    source. Add `"text"` to reword it. An id that is not a candidate in this run
    is dropped with a warning.
  - `{"kind", "key", "name", "text", "by", "on"}` (or `source` instead of `by` +
    `on`) adds a change Jira does not show: an ownership move, a re-plan agreed in
    a meeting. A line with no source stays off the slide (Step 4 warns). Only
    lines the user states.
- `by` is the full name (the slide shows the first name); `on` is the date the
  call was made. `key` may also be an outbound ask's ticket.

## What changed

Proposed by the script, decided by the user. Nothing here is computed as fact:
`build_roadmap.py --since <plan date>` proposes **candidates**, each with its
evidence, and the slide draws only the ones the user confirms (Step 4b).

It is anchored on the **P&T asks sheet**, compared as it was on the plan date
(`--plan-asks`, parsed from a Version history copy of the sheet, kept per
quarter in [Asks baselines](#asks-baselines)) against today.
No connector can read an old revision of a sheet, and the Jira connector cannot
return change history, so the plan-date copy is made by hand once per quarter.

| Kind | Suggested | Evidence |
| --- | --- | --- |
| COMMITTED | critical | Asks newly Committed, one line per asking pillar with the need-by range |
| DROPPED | critical | A Committed ask is no longer Committed, or left the sheet |
| NEED-BY MOVED | critical (minor under a week) | A Committed ask's need-by moved |
| ASK | minor | Asks added or removed, and other status moves |
| ADDED / RELEASED | critical | Jira `created` / `resolutiondate` on or after the plan date |
| ASK (today) | minor (critical once a Committed need-by has passed) | No plan-date copy: today's asks needed this quarter that are not Committed, or overdue |
| REMOVED, SLIPPED, PULLED IN, DATED, DATE REMOVED, UNCONFIRMED, RELEASED, ON HOLD, STATUS, DATE (verify) | as graded | Field-by-field roadmap diff against a plan snapshot, only when `--baseline` is given |

Snapshot grading, when there is one: a C0/EAP/GA move of a week or more is
critical; under a week and other status moves are minor; a date moved more than
two months back, to before the plan, is **verify** (likely a Jira typo). The
snapshot must be the same pillar and quarter (`build_roadmap.py` exits 2
otherwise), and is never rebuilt after the fact. With `--plan-asks`, the
snapshot's own asks block is not diffed again.

Candidate ids are stable across runs (`committed-dplt-2239-asks`), so the
user's picks in the notes file survive a re-run. The slide lists the confirmed
changes, risks first, nine to a slide, each with its source; the speaker notes
repeat them. With nothing confirmed there is no slide.

Ask the user directly about what neither source shows: dates that moved, L2s
added to or removed from an initiative, and decisions made in meetings.

## Asks baselines

`scripts/asks_baselines.json` keeps, per quarter, the P&T review date and a
saved copy of the whole P&T Pillar to Pillar Asks List from that day. One
copy serves every pillar, so a run never has to ask for one:

```json
"2026 Q4": {"plan_date": "2026-10-16", "sheet_id": "<copy's file ID>", "tab": "Sheet1", "source": "..."}
```

To add a quarter after its review:

1. In the asks list, open **File → Version history → See version history**,
   pick the last version saved on or before the review day, and use
   **⋮ → Make a copy**. The copy's one tab is usually `Sheet1`, not `Asks`.
2. Share the copy as **Viewer** with everyone at Workiva (General access), or
   other people's runs cannot read it.
3. Add the entry here in a PR. Keep the copy unedited: it is the record of
   what was asked on that day.

## Shared code

Reused from `pillar-proposed-roadmap/scripts` rather than copied: `parse_jira.py`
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
| Some L2s have no pills | Not tagged yet (Step 4 names them) | Ask the user which each is (Platform, or the one or two it is built for); its owner sets it in the Initiative Dashboard drawer |
| Step 4 says an L2 is tagged with four or more Solutions | Its owner ticked widely to mean "all" | If it serves all or most Solutions, the owner picks Platform instead; otherwise keeps the one or two it is built for |
| Step 4 warns about an unknown `solution-*` label | The catalog copy is older than the dashboard's | Refresh `pillar-proposed-roadmap/scripts/solutions_catalog.json` ([Solutions](#solutions)) |
| Every L2 listed as an ADDED candidate | Plan snapshot from another pillar or quarter, or `--since` set too early | Use the plan run's own snapshot, and the date the plan was reviewed |
| No ask changes, only "(today)" asks | No `--plan-asks` | Use the quarter's copy in `asks_baselines.json`, or ask for a Version history copy (Inputs) |
| The baseline copy can't be read | It isn't shared with Workiva, or was moved or deleted | Ask its owner to share it as Viewer; otherwise ask the user for a fresh copy ([Asks baselines](#asks-baselines)) |
| No change candidates at all | No `--since`, or nothing changed in the asks sheet and no L2 was created or resolved | Pass the plan date; ask the user what changed |
| A milestone you expected is not drawn | Date is before the window, or the heading is not a readable date | Check the Step 4 report; fix the date in Jira |
| An ask is missing from the commitments slide | Status is not Committed or In Discussion, or it is on our own L2 | Expected; the plan deck's coverage slide lists those |
| `Cannot find module .../pillar-proposed-roadmap/...` | The plan skill is not installed alongside | Sync the whole skills library, not this folder alone |
| A note never appears | Its key matches no L2 or ask ticket (Step 4 warns) | Fix the key in the notes file |
