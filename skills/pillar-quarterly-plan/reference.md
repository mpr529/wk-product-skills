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

Two decks, from the same `pillar_data.json`, selected with `PQP_VARIANT`
(default `proposed`; see SKILL.md "Output variants"):

- **`proposed`** — the full plan taken INTO the quarterly review. Everything
  listed below.
- **`final`** — the committed plan published after it. The cover, the initiative
  overview slide, and every plan/roadmap slide: the Pillar's own roadmap, the
  "our L2s under other initiatives" roadmap, and the "supporting other pillars"
  asks plan, each with its `(cont.)` spills. It drops items 4, 5 and the
  **Dates not set** slide below, plus the hosted detail slides and the
  Cross-pillar dependencies slides. Nothing else differs: `final` is the same
  render with those sections switched off, so the slides it keeps — the overview
  band included — are the ones the proposed deck shows.

Both covers are labelled (`<Pillar> Quarterly Plan — Proposed` / `— Final`) and
the two decks have distinct default filenames (`pillar_plan_proposed.pptx`,
`pillar_plan_final.pptx`, and `_grouped` counterparts), so a deck on someone's
desktop always says which plan it is and neither overwrites the other.

The proposed deck, in order:

1. Cover slide.
2. An **initiative overview** slide, directly before the plan: one card per
   included L1, carrying its name, key, status and its Vision, with the card's
   left stripe in that initiative's swimlane colour so the two slides read
   together. It lets a presenter cover why each initiative exists before the
   audience sees the delivery grid. Spills onto a `(cont.)` slide rather than
   crushing cards below a readable height.
3. A quarterly plan slide: swimlane per Initiative, one column per month of the
   quarter, plus a `Later` column when work is genuinely dated after the quarter.
   There is no `TBD` column and no `Earlier` column. A capability with a
   pre-quarter EAP and an in-quarter GA renders one bar, badged `GA`, in its GA
   month. A capability with no EAP or GA date draws one bar across every column,
   badged `TBD`, and is listed on a **Dates not set** slide. A capability whose
   every date precedes the quarter draws one bar across every column, badged
   `Prior`. Neither spanning bar claims a month or creates a `Later` column.
   Both keep their detail cards. Spills onto a `(cont.)` plan slide when the
   swimlanes cannot all fit at a legible bar height.
4. One detail slide per Initiative (spilling to `(cont.)`): the Initiative's
   Vision — its single narrative — then capability cards, each showing its
   single narrative (Scope), C0/EAP/Beta/GA dates, and Brief / Demo / Prototype
   links. One text block per entity, not two.
5. A coverage slide listing everything excluded and why — every excluded issue
   key, spilling onto a `(cont.)` slide rather than truncating the list. Its last
   category, **Capabilities with no plan bar**, is empty. Undated capabilities
   draw a `TBD` bar and appear on the Dates not set slide; pre-quarter-only
   capabilities draw a `Prior` bar. The block is still computed at render time,
   not read from `excluded`, so a capability that somehow still draws nothing
   can be listed there.

When some of the Pillar's L2s sit under L1s it does not own and the user chose
the `separate` layout (the default), those L1s leave the slides above and get:

- An **Also delivering outside our initiatives** band closing the overview: a row
  per host L1 (its name, then our L2s under it) and a row per pillar we deliver L3s
  to. It shares the last overview page only when every row fits there; otherwise
  it takes a `(cont.)` page of its own.
- An **our L2s under other initiatives** roadmap right after the Pillar's own, with
  a lane per host L1 headed by its key.
- One shared detail section after the Pillar's L1 detail slides, four cards a
  page, each card naming its host L1. There is no Vision header: the host's
  Vision is not the Pillar's to present.

When the deck has cross-pillar asks (SKILL.md Step 2b), two slides mirror the
pillar's own:

- Right after the pillar's plan slides, a **supporting other pillars** plan slide
  in the same swimlane form: one lane per asking pillar's L1, headed
  by that pillar's name and coloured by it; one bar per asking L2, badged with how
  many of our L3 tickets it depends on (`No L3` when the asks name none yet), in
  the month of the latest need-by. Our own plan slides stay free of other
  pillars' initiatives.
- Right after the L1 detail slides, a **Cross-pillar dependencies** slide: one line per Committed / In Discussion L3
  (ask status, ticket, what it delivers, our team, date), grouped by asking L2,
  then what this pillar waits on from others. Spills onto `(cont.)` slides.
- Coverage blocks for asks not on the plan, asks at risk, and our asks of others.

On request, the same deck is also imported into Google Drive as a native Google
Slides file (SKILL.md Step 6). The PPTX stays the source of truth: the Slides copy
is a conversion of it, not a separate render.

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
   groups each plan item's shapes. Both read `PQP_VARIANT` through
   `generate-lib.js` (`planVariant`, `deckSections`, `coverTitle`,
   `defaultDeckFilename`, `defaultGroupedFilename`), so the variant's cover label
   and default filenames are defined once and the ungrouped/grouped pair can
   never disagree. `deckSections` is a gate on the single emission sequence —
   the `final` deck is not a parallel copy of the build, which is what keeps the
   two decks from drifting apart slide by slide. An unrecognised `PQP_VARIANT`
   exits non-zero naming the valid values rather than falling back.

When Google Slides output is requested, `scripts/import_slides.js` then uploads
the grouped deck with rclone and has Drive convert it on upload. rclone is used
rather than the Drive MCP because the MCP takes uploads inline as base64, and a
branded deck is too large to pass through a tool call reliably.

## Customer Zero on the roadmap

`show_c0` in `jira_raw.json` (`true`/`false`, or those words as strings) puts C0 on
the plan; `parse_jira.py` passes it through and lists the capabilities with a C0
date in its report so the agent can ask. Off or unset, the plan is exactly as
before C0: EAP and GA only.

| Rule | Behaviour |
| ---- | --------- |
| Badge | `C0`, in its own month; first in the key (the first step of delivery) |
| Shared month | EAP or GA in the same month supersedes C0 — one chip per bar |
| C0 only | Draws a C0-badged bar; not listed on Dates not set |
| Before the quarter | Not drawn, like EAP and GA; after the quarter, it can add `Later` |
| Key | `Customer Zero` appears only when C0 is shown and some capability has a C0 date |
| Dates | `MM/DD/YYYY` is read (month first); `MM/DD/YY` stays a warning |

## L2s under other initiatives

An L1 is the Pillar's own when it carries the Pillar's label. `parse_jira.py` sets
`owned` on every initiative and lists the Pillar's own L1s first, so they take the
first swimlane colours.

| Rule | Behaviour |
| ---- | --------- |
| Ownership | Explicit `owned` on the `jira_raw.json` initiative wins (`true`/`false`, or those words as strings; anything else is warned and ignored); else the L1's `labels` contain `label` (case-insensitive); with no `label`, every L1 is owned |
| Labels not fetched | An L1 with no `labels` field is treated as owned and warned — a missing field is never read as "not ours" |
| Nothing owned | With no explicit `owned` flags and no fetched L1 carrying the label, every L1 is treated as owned and the report warns (a wrong label, or a Pillar that labels only Epics). When the Pillar's labelled L1s were all excluded, or every L1 is flagged `owned: false`, ownership is kept, the report says why, and the deck draws the hosts inline |
| Host L1 status | A host L1's own status does not exclude it: our L2s under it keep their own status check, and the report notes the host's status |
| Two parents | An L2 under one of our L1s and a host, or under two hosts, is shown once — under ours, else the first host — and warned. A host left with nothing is listed under initiatives with no eligible capabilities. Two of our own L1s sharing an L2 is left as it was |
| Order and colour | Our own L1s first, then hosts, each in Jira order, in both layouts; colours follow that order. A host's band row is drawn neutral when an own L1 on the overview shows its colour |
| Columns | The Pillar's roadmap and the host roadmap resolve their month columns separately, so a host L2 dated after the quarter adds `Later` only to the host roadmap |
| Band | Only in `separate` with at least one host L1; then it also lists the pillars we deliver L3s to. A Pillar with asks but no hosts gets no band |
| Layout | `other_initiatives` in `jira_raw.json`, `separate` or `inline`; anything else is warned and ignored. Unset, the deck uses `separate`, and the parse report asks for a choice |
| No own L1 at render time | `separate` falls back to `inline` with a warning rather than open on an empty overview and roadmap |
| Band overflow | A dedicated band page shows as many rows as fit and ends with `+N more`; a band sharing a page is never cut short |
| Asks | An ask on one of our L2s under a host L1 is still our own L2: it is left off the asks slides, as for any own L2 |

## Left out by request

A capability listed under the Pillar in `pillar_config.md`'s "Left out by request"
table goes into `jira_raw.json` as `exclude`. `parse_jira.py` drops it before any
other rule and records it in `excluded.capabilities_by_request` with the reason; the
coverage slide shows that block only when it is non-empty.

## Cross-pillar asks

Source: the P&T Pillar-to-Pillar Asks list (see
[`references/pillar_config.md`](references/pillar_config.md#cross-pillar-asks-list)).
`scripts/parse_asks.py` keeps rows where the Pillar is the **Dependent Pillar**
(`inbound` — work we deliver) or the **Asking Pillar** (`outbound` — work we wait
on), for the deck's quarter. Columns are found by header text, in any order, with
the header in any of the first five rows. A row asked of and by the same Pillar is
skipped with a warning.

| Rule | Behaviour |
| ---- | --------- |
| Quarter cell | `Q4 2026`, `2026 Q4`, `Q4-2026` all match; blank is kept with a warning; anything else is skipped with a warning |
| Ask Status | Normalized to Committed / In Discussion / New; other values are kept verbatim and warned; blank becomes `(no status)` |
| Blank cells | A row with no Asking Pillar (inbound) or Dependent Pillar (outbound) is skipped; no L1 / L2 shows as `(no L1 in sheet)` / `(no L2 in sheet)`; all warned. Line breaks inside a cell are collapsed |
| Colours | One per requesting pillar, shared by both asks slides; the four-colour palette cycles, so a fifth pillar repeats the first (its lane header still names it) |
| Drawn | Inbound: Committed and In Discussion only; every other status (or a blank one) is listed on the coverage slide. Outbound asks are listed on the dependencies slide in any status, with their status chip |
| Dependency Ticket | Must be one Jira key; anything else (`A-1, A-2`) is kept as `ticket_raw`, not linked, warned |
| L3 count | Distinct ticket keys only: a row with no Dependency Ticket, or a `ticket_raw` cell, is an ask with no L3 yet. A bar is badged `n L3`, or `No L3` when there is none. A spanning bar with L3s keeps `TBD` / `Late` and ends its label `· n L3`; with none, `No L3` takes the chip and the label ends `· no need-by date` or `· need-by before the quarter` |
| Need-By | `YYYY-MM-DD` only; otherwise treated as none, warned. The Jira due date is shown as "Jira due", never as a need-by |
| Bar month | Latest need-by of the L2's asks; none → spans badged `TBD`; all before the quarter → spans badged `Late` and listed at risk; after the quarter → `Later` column on the asks slide only |
| Own L2 | An inbound ask on an L2 already on this Pillar's roadmap is this Pillar's own work: it is left off both asks slides and listed on the coverage slide instead |
| At risk | Planned ask with no ticket; need-by before the quarter; Committed but Jira status category "To Do"; no Jira assignee (only when the Jira lookup ran) |

The dependencies slide deliberately omits Jira status, assignee and priority:
they are only shown where they signal risk, on the coverage slide.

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
| `generate.js` or `group.js` exits 2, `Unrecognized PQP_VARIANT` | `PQP_VARIANT` is set to something other than `proposed` or `final` — an empty value and a near-miss like `finalized` both land here | Set it to `proposed` or `final`, or unset it for the default `proposed`. It never guesses from a prefix |
| `group.js` exits with `source deck not found` after a `final` build | `PQP_VARIANT` was set on `generate.js` but not on `group.js`, so `group.js` looked for `pillar_plan_proposed.pptx` | Pass the same `PQP_VARIANT` to both, or set `PQP_OUT` and `PQP_GROUPED` explicitly on both |
| The deck is missing its detail, dependencies and coverage slides | It is the `final` variant, which is trimmed to the cover, the overview and the plan slides by design | Build with `PQP_VARIANT=proposed` if the full deck was wanted; the cover says which variant it is |
| `group.js` exits with `source deck not found`                          | `PQP_OUT` does not name a file in the current directory                                                                                                                  | Run it from the directory `generate.js` wrote to, or set `PQP_OUT` to the deck's path                                                                                                                                                                                                          |
| `generate.js` throws `Column bucket "..." was not resolved`            | `resolveColumns()` in `scripts/generate-lib.js` was called with a different initiatives list than the one whose capabilities are being placed with `planItemsFor()`      | Call `resolveColumns()` with the exact same initiatives array that will be rendered before placing any capability                                                                                                                                                                              |
| `import_slides.js` exits 3, `rclone not found` | rclone is not installed | Ask the user first, then `brew install rclone` (or follow https://rclone.org/install/) |
| `import_slides.js` exits 4, `remote "gdrive" is not configured` | The one-time Google sign-in has not been done, or the remote has another name | Ask the user first, then `rclone config create gdrive drive scope=drive.file`; or set `PQP_GDRIVE_REMOTE` to the existing remote's name |
| `rclone config create` fails at once with `No code returned by remote server` | The browser returned to rclone without an approval, usually because the Google consent page was dismissed or not shown | Run the same command again and approve in the browser. If Google shows an "access blocked" page instead, the Workspace admin has to allow the app |
| rclone prints a `NOTICE` that its shared Google Drive client id is being retired | rclone's built-in Google sign-in client is being retired during 2026 | Imports keep working until Google stops accepting that client. The lasting fix is a Workiva-owned OAuth client id, configured with `rclone config create gdrive drive scope=drive.file client_id=<id> client_secret=<secret>` (see https://rclone.org/drive/#making-your-own-client-id) |
| `import_slides.js` exits 5, `not converted to Google Slides` | Drive stored the `.pptx` as a plain file | Delete that file in Drive and re-run. Check the remote is a `drive` remote with no `import_formats` override |
| `import_slides.js` exits 5, `holds 2 files named ...` | The folder has two files with the same title, e.g. one uploaded by hand | Remove or rename the extra file in Drive and re-run |
| Drive shows two `Pillar Plans` folders | Under `drive.file`, rclone cannot see a folder the user made by hand, so it creates its own | Use rclone's folder, or set `PQP_SLIDES_FOLDER` to a different name |
| Jira keys and link chips are blue and underlined in Google Slides | Google Slides applies its own hyperlink styling on conversion | Expected; the PPTX keeps its grey links. No fix needed |
| `parse_asks.py` exits 3, `no row names '…'` | The Pillar is spelled differently in the asks list (e.g. `Data Foundation` vs `Data Foundations`), or it has no asks at all | Show the user the printed names and ask which is theirs, then record it in `pillar_config.md`. If none is theirs, continue without the asks section and say so |
| `parse_asks.py` exits 2, `missing column(s)` | The Asks tab's header row changed or was not in the first five rows of the range read | Re-read the whole tab; if a header was renamed, update `COLUMNS` in `parse_asks.py` |
| The asks section is missing from the deck | No Committed / In Discussion inbound asks, or Step 2b was skipped | Check the `parse_asks.py` report; unplanned asks are on the coverage slide |
| C0 dates are on the detail cards but not the roadmap | `show_c0` is unset or `false` (the default) | Ask the user, then set `"show_c0": true` in `jira_raw.json` and re-parse |
| Another team's L1 shows as one of the Pillar's initiatives | `label` missing from `jira_raw.json`, the L1 carries the Pillar's label, or the layout is `inline` | Add `label`, set `"owned": false` on that initiative, or choose `separate` |
| One of the Pillar's own L1s shows under "other initiatives" | The L1 does not carry the Pillar's label in Jira | Add the label in Jira, or set `"owned": true` on that initiative in `jira_raw.json` |
| Parse warns `no included initiative carries the pillar label` | The label in `pillar_config.md` is wrong, or this Pillar labels Epics but not L1s | Confirm the label with the user; for a Pillar with no L1s of its own, use `inline` |
