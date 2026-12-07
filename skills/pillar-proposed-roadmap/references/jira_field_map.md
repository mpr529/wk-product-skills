# Jira field map

Verified against `jira.atl.workiva.net` on 2026-09-29. If a lookup below stops
resolving, re-verify with `jira_get_fields` before changing code.

## Hierarchy

| PMO level     | Jira shape                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| L1 Initiative | `project = TPMO AND issuetype = Initiative`                                                                                                 |
| L2 Capability | Jira `Epic`, reached from the Initiative's `issuelinks` where `type.name == "Contents"`, taking `inwardIssue` (inward name `is made up of`) |

L3 Features are out of scope for this skill.

A `Contents` link is not guaranteed to point at an Epic — a real Sustainability
initiative links an Initiative this way. When a capability carries
`fields.issuetype.name` and it is not `Epic`, `parse_jira.py` keeps the
capability and warns, naming the key and the actual type. An Epic in another
project (e.g. `SUS-215` under a TPMO initiative) is normal and does not warn.
The check is skipped entirely when `issuetype` is absent, so a `jira_raw.json`
written without that field still parses.

## Eligible statuses

Applied at both L1 and L2 — **by `scripts/parse_jira.py`, never by the JQL**.
Exactly these six, matched case-sensitively. Done and Closed stay off the plan
and are named on the coverage slide:

```
In Progress
Scoping
Discovery
Prioritized To Do
Not Started
On Hold
```

The fetch step deliberately queries every Initiative and every Capability in any
status. Filtering during the fetch would hide ineligible issues from the parser,
and the coverage slide would then report `None (0)` exclusions for issues that
were in fact dropped. See "Why there is no status filter here" in
[`pillar_config.md`](pillar_config.md).

## Custom fields

| Slot     | Field id            | Type |
| -------- | ------------------- | ---- |
| EAP Date | `customfield_39724` | date |
| GA Date  | `customfield_39725` | date |

There is no Pillar, Vision, Scope, C0, or Beta custom field. Those come from the
description.

## Description headings

Descriptions use Jira wiki markup. Sections start at `h2. ` or `h3. ` at the
beginning of a line and run until the next such heading.

| Slot      | Heading lookup order                                                  |
| --------- | --------------------------------------------------------------------- |
| L1 vision | `Vision` — and nothing else                                           |
| L2 scope  | `Scope` — and nothing else                                            |
| C0        | `Customer Zero Date`                                                  |
| EAP       | `customfield_39724`, then `EAP Date`, then `EAP`, then `EAP (yes/no)` |
| Beta      | `Beta`                                                                |
| Capability group | `Capability Group`                                             |
| L1 priorities | `Priorities`                                                      |
| L1 north star | any heading STARTING `North Star Metric` (see below)               |
| L1 rationale | `Rationale for Initiative`                                         |
| L1 partner strategy | `Partner Strategy`                                          |
| L1 vision demo | `Vision Demo`                                                    |
| GA        | `customfield_39725`, then `GA Date`                                   |

### Capability Group

`h2. Capability Group` on an L2 names a set of capabilities that ship together
("NextGen Carbon CA Climate", "Sustainability Explorer Content"). It is a short
LABEL, not prose: `parse_jira.py` keeps its first non-empty line, stripped of
emphasis markup, as the capability's `group`.

It is **optional and sparse** — roughly half of a pillar's L2s leave it out, so a
missing section is `group: null` and raises no warning. The roadmap draws each
group as its own lane under the parent L1 (same swimlane colour, the L1 name as
the chip's eyebrow), and the ungrouped remainder follows in one trailing lane
labelled with the L1 name. An initiative whose L2s carry no group at all is drawn
exactly as it was before groups existed.

There is no Capability Group custom field; verified against
`jira.atl.workiva.net` on 2026-12-01, this section is the only place it lives.

There is no L1 scope slot and no L2 vision slot. `Amplify Overview` appears
nowhere in this table.

### One narrative per level

[Workiva/tpm-utility-apps PR #574](https://github.com/Workiva/tpm-utility-apps/pull/574)
removed the `Amplify Overview` section from both TPMO description templates.
Each level now carries exactly **one** narrative section:

| Level         | Section      | Template prompt                                                                                                                                                                                                    |
| ------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| L1 Initiative | `h2. Vision` | 2–4 sentences of strategic context. What is this initiative, why does it matter, and what does success look like at program completion? What specific, measurable outcome will exist when this initiative is done? |
| L2 Capability | `h2. Scope`  | 2–4 sentences. What is this capability, why does it matter, and what does success look like? What work is in scope for this capability?                                                                            |

An L1 has no `Scope` section; an L2 has no `Vision` section. The lookups mirror
that exactly, so `pillar_data.json` carries `vision` / `vision_raw` on an
initiative and `scope` / `scope_raw` on a capability — and neither carries the
other level's field at all.

**The strictness is deliberate.** There is no `Amplify Overview`, `Overview` or
`Customer Outcome` alternate, and no "text before the first heading" fallback
for an L2. A ticket still written to the old template now surfaces a
missing-narrative warning instead of silently borrowing text from a retired
heading, and that warning is what drives the ticket to be updated. Re-adding a
fallback here hides exactly the tickets this is meant to find.

`EAP` and `EAP (yes/no)` normalize to different keys (parentheses are not
stripped), so both have to be listed.

### Heading normalization

A heading is normalized before it is used as a lookup key, on both sides of the
lookup. In order: strip surrounding whitespace, strip leading and trailing Jira
markup characters (`*`, `_`, `+`, `-`), strip a trailing `:`, then lowercase.
Repeated until stable.

So `Overview`, `Overview`, `*Overview*`, `_Overview_` and `Overview:` all key
as `overview`, and `h3. Upcoming Dependency Dates:` keys as
`upcoming dependency dates`.

### Placeholder bodies

The TPMO description template leaves bracketed instructions behind, e.g.
`h2. EAP (yes/no)` holding `[Yes if this epic runs an early adopter program...]`.
A section body is treated as a placeholder — resolving to nothing, and warning —
when it **starts with `[` and contains neither `|` nor `http`**. That test
deliberately spares a real wiki link (`[Label|url]`) and a bare bracketed URL
(`[https://...]`), so neither is ever mistaken for template text.

A placeholder does not stop the lookup: it is skipped and the next name in the
order is tried. The EAP section is consulted even when `customfield_39724`
already won, so a placeholder still gets reported rather than hidden behind the
custom field.

### Control characters

XML 1.0 forbids every C0 control character except tab, newline and carriage
return. `pptxgenjs` writes text into `<a:t>` verbatim — it neither strips nor
escapes them — and `group.js` splices the shape tree by index without ever
parsing it, so a single `\x0b` in a Vision or Scope produces a deck that writes
without error and then makes PowerPoint offer to repair the file, or drop the
slide. Jira stores these characters without complaint, and text pasted out of
Word carries them routinely.

They are therefore removed in two places:

- **`parse_jira.py`**, as Jira text enters (`split_sections` and the issue
  summary), so `pillar_data.json` is clean by construction.
- **`generate.js`**, at the `pptxgenjs` boundary. Every slide is created through
  `newSlide(pres)`, which wraps `addText` and `addShape`, so the strip also
  covers the `Vision` and `Scope` the summarize stage writes directly into
  `pillar_data.json` without passing through `parse_jira.py`, and the
  cross-pillar ask cells read from the Google Sheet.

Tab, newline and carriage return are kept — they are legal and meaningful.
Astral characters such as emoji are kept, since a valid surrogate **pair** is
legal XML; unpaired surrogates, `U+FFFE` and `U+FFFF` are removed, because none
of them can be encoded as well-formed XML.

### Warnings for missing text

An included initiative whose `Vision` resolves to nothing, or an included
capability whose `Scope` resolves to nothing, produces a warning naming the issue
key, the slot, the lookup name that was tried, and the headings actually present
in that description — so a mismatch between what a team wrote and what the lookup
expects is visible in the parse report rather than silently rendering "Not
documented in Jira".

Because an initiative has no scope slot and a capability has no vision slot,
neither is ever reported as missing.

## Accepted date forms

| Raw                                               | Result                                                          |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `2026-08-31`                                      | `date` `2026-08-31`, precision `day`                            |
| `2026-Q4`                                         | last day of that quarter, precision `quarter`                   |
| `12/15/2026` (month first, four-digit year)       | `date` `2026-12-15`, precision `day`; text after it is dropped and warned |
| `Nov 15, 2026`, `November 15 2026`                | `date` `2026-11-15`, precision `day`                            |
| `08-31`                                           | year inferred from the target quarter's year, precision `month` |
| `Yes`                                             | no date, display `Planned — TBD`                                |
| `No`, `N/A`, `na`, `none`, `tbd`, `-`, `—`, empty | no date, display `—`                                            |
| anything else                                     | no date, display = raw text trimmed to 23 chars, plus a warning |

Each slot renders on the capability card capped at 13 characters, which is the
widest display string the table above produces on purpose — `Planned — TBD` is
13 (that dash is an em dash) and `Nov 15, 2026` is 12. The cap exists for the
last row: an unparseable date carries up to 23 characters, and four of those on
a `wrap:false` line would run straight through the link chips. It was 12, which
clipped `Planned — TBD` to `Planned — T…`, so a card read `Beta Planned — T…`.
If a new display string is ever added here, add it to
`MILESTONE_INTENDED_DISPLAYS` in `generate-lib.js`; a test fails if the cap
falls below the widest entry.

`12/15/26` is NOT accepted. A two-digit year is ambiguous by day/month order,
and a milestone silently read a year or a month wrong is worse than one the
coverage slide reports; it warns and the slot shows the raw text. A month name
is unambiguous whatever the locale, so that form is accepted.

`parse_asks.py` reads the asks list's `Need-By (date)` through this same
`normalize_date`, so a date in the sheet and a date in a ticket obey one
contract. Google Sheets `get_values` returns FORMATTED values, which is why the
sheet's `11/30/2026` and `Nov 15, 2026` arrive as text and must be read here.

`Planned — TBD` is a DETAIL-SLIDE display string, not a plan column. The
plan has no `TBD` column and no `Earlier` column: `Later` is its ONLY overflow
column, and it is for work genuinely dated after the quarter.

A capability with no EAP or GA date draws one bar across every month column,
badged `TBD`, and is listed on the Dates not set slide. A capability whose every
date precedes the quarter draws one bar across every column, badged `Prior`.
Neither bar claims a month, and neither can create a `Later` column. A
pre-quarter EAP with an in-quarter GA keeps one bar, badged `GA`, in its GA
month. The detail card still shows every date. Only EAP and GA place a bar, plus
C0 when the Pillar shows it on the roadmap (`show_c0`); Beta never does. A
capability carrying none of those is treated as undated.

`MM/DD/YY` (e.g. `12/31/26`) is deliberately **not** an accepted form. A
two-digit year is ambiguous, and guessing it wrong puts a wrong date on an
executive plan; a visible warning naming the issue and slot is the better
outcome. Fix the date in Jira, or use `customfield_39724` / `customfield_39725`.

## Link sections

Classification is **section-first**. A link that sits under one of these
headings takes that heading's category no matter what its label says, and the
first link in the section wins:

| Normalized heading                         | Category  |
| ------------------------------------------ | --------- |
| `product brief`, `briefs`, `brief`         | Brief     |
| `demos`, `demo`, `recordings`, `recording` | Demo      |
| `prototypes`, `prototype`                  | Prototype |

Headings are normalized as described above, so `h2. *Prototypes*` counts.

Only after that does any category still empty fall back to the keyword rules
below, and that fallback sees **only the links that sit outside every link
section**. This ordering matters: a capability whose Overview paragraph links an
"Opportunity Brief" would otherwise beat the real link under `h2. Product
Brief`, and a prototype labelled "Agent factory" (no keyword) would be dropped
despite sitting under `h2. Prototypes`.

A link under a link section belongs to that section even when it loses the slot
to an earlier link there. It is never re-filed by keyword into a different
category — otherwise one recording under `h2. Demos` whose label happened to say
"brief" would fill both the Demo and the Brief chip on the same card. It is
reported as `classified, but that slot was already filled` instead.

Every link that does not reach the deck is reported with the issue key, the link
label, and why. There are three reasons:

| Reason | Meaning |
| ------ | ------- |
| matched no link section and no keyword | Not recognisable as a brief, demo or prototype. |
| classified, but that slot was already filled | Recognisable, but an earlier link — usually the section-scoped one — already took that category. |
| written as a link but its URL is empty or not http(s) | `[Recording\|]` in the ticket. Meant to be a link, unusable as one. |

The last two were silent until a live run lost a Demo chip to `[Recording|]`
with no explanation. A dropped link is often a ticket bug, so none of them is
allowed to pass unreported.

## Link keywords

Links come from the description only. Three forms are matched: `[label|url]`
wiki links, Jira's bracket auto-link form `[url]` (no pipe — the label is the
url itself), and bare `http(s)://` URLs. Classification is case-insensitive
and anchored against the label, or against the URL when there is no label.
Matching blocks only alphanumeric-adjacent false positives (so `brief` won't
match inside `debriefing`), while treating `_`, `/`, `.`, and other
non-alphanumeric characters as separators (so `figma` matches in
`Design_Mockup_Final`, URL slugs like `demo_video_v2`, and `.../figma.com/...`).
First match per category wins; unmatched links are dropped (with a warning).
Keyword classification only ever fills a category that the link sections above
left empty.

When a single label matches keywords from more than one category — e.g.
"Demo prototype walkthrough" matches both `demo` and `prototype` — the
category earlier in the table below wins. Precedence order is Brief > Demo >
Prototype.

| Category  | Keywords                                            |
| --------- | --------------------------------------------------- |
| Brief     | `brief`, `prd`                                      |
| Demo      | `demo`, `loom`, `video`, `recording`                |
| Prototype | `prototype`, `figma`, `mock`, `mockup`, `wireframe` |

## Browse URLs

`https://jira.atl.workiva.net/browse/<KEY>`

## Orphaned capabilities

`excluded.capabilities_under_excluded_initiatives` holds a capability that is
itself in an eligible status but whose parent initiative is not (e.g. the
initiative was closed while a capability under it is still "In Progress").
This is usually a Jira data problem worth surfacing rather than silently
dropping the capability. Each entry carries the parent initiative's key and
status alongside the capability's own key, name, and status. This key is
always present in `excluded`, even as an empty list.

## Capabilities with no EAP or GA date

`excluded.capabilities_without_dates` holds an eligible capability under an
eligible initiative that has neither an EAP nor a GA date. It can never draw a bar
on the plan slide, whatever quarter is rendered, which is why `parse_jira.py`
records it. Each entry carries the parent initiative's key alongside the
capability's own key, name, and status. This key is always present in `excluded`,
even as an empty list.

This is a PARSE-TIME RECORD, not the slide's rule. Whether a capability actually
draws a bar also depends on the quarter — a pre-quarter milestone is not drawn — so
the coverage slide's block is computed at render time by
`generate-lib.js`'s `capabilitiesWithoutBars()` and rendered as **Capabilities with
no plan bar**. That block is the quarter-aware superset: it holds every eligible
capability with no bar, each line stating the reason (`no EAP or GA date`, or
`EAP and GA both dated before the quarter`). It is the one place a reader looks for
an eligible capability that has no bar. Do not re-implement the quarter-relative
rule in `parse_jira.py` — two copies would drift.

Unlike every other `excluded` category, these capabilities are ALSO still present
under their initiative in `initiatives` — they keep their detail card, which shows
the missing dates as `—`. The duplication is intentional; removing either entry
loses one half of the guarantee that an issue is either on a slide or on the
coverage list.


### L1 brief sections

`Priorities`, `North Star Metric`, `Rationale for Initiative` and
`Partner Strategy` are the four fields the per-L1 **Overview** slide shows beside
Vision; `Vision Demo` becomes the link chip under the **Visuals** placeholder.
They are read onto `initiative.brief` in `pillar_data.json`.

None of them is a Vision alternate. The single-narrative rule above still holds:
a missing `Vision` warns and stays missing rather than borrowing `Rationale`.

Each is independently optional, and that is the normal case — of Sustainability's
three plan-eligible L1s (checked 2026-12-07), one is missing Partner Strategy and
Vision Demo, one is missing Priorities and North Star Metric, and one answers
every field `TBD`. The slide leaves a missing block OFF rather than drawing an
empty one, and a literal `TBD` **is** rendered: that is what the ticket says, and
showing it is how the gap reaches whoever can close it.

`North Star Metric` is matched by **prefix**, not exactly. Every Sustainability
L1 heads it `North Star Metric (through 12/31/2027)`, and that window moves each
year; the prefix is the field and the parenthetical is a note on it. Prefix
matching is opted into for this one field (`pick_prefixed`) rather than applied
to every lookup, because it is looser than the exact match everything else uses.
