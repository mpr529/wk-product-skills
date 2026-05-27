---
name: complex-lists-tables
description: Use when designing a list view, table, or many-item display; reducing table complexity; choosing distinguishers and separators; fixing list problems flagged by ui-mistake-catalog; or specifying empty / loading / no-result states
---

# Complex Lists & Tables

## Overview

Lists and tables are the most-used UI in productivity software and often the worst-designed. The job is to let users **distinguish** items, **find** items, and **act** on items — at scale. Strong list design starts by identifying the distinguisher and matching the separator weight to content complexity, then ruthlessly reduces columns to what users actually scan.

**Core principle:** Each list item has one distinguisher and one separator strategy. Everything else is justified by use.

## The 7 questions to ask of any list

Run these before locking a list design. Missing answers = design gaps.

1. **Distinguisher.** What is the one piece of content that uniquely identifies each item to the user (name, ID, photo, headline)? Make it the most visually dominant cell.
2. **Sort.** How will users sort? By what fields? Default sort?
3. **Scannability.** Can a user scan 20 items in 10 seconds and find what they want without reading each one?
4. **Find an item.** How does a user locate a specific item — search, filter, sort, scroll, jump-to-letter? Required if list > ~25 items.
5. **Very long text.** What happens when a field is much longer than typical? Truncate with ellipsis, expandable on hover, push to detail panel?
6. **Empty text.** What does the cell look like when the field is empty? (em dash `—`, "Not set", lighter color?)
7. **Empty image / state.** What does the **whole list** look like when there are zero items? Don't ship a blank pane — write the empty state copy and illustration.

If any of these are unanswered, the design is incomplete.

## Choose the distinguisher

The distinguisher is the cell that lets the user say "this is the one I want" without reading every other cell. Common distinguishers:

| Use case            | Likely distinguisher                                |
| ------------------- | --------------------------------------------------- |
| People list         | Photo + Name                                         |
| Document list        | Title (+ document type icon)                        |
| Compliance controls  | Control ID + Short description (truncated)         |
| Transactions        | Counterparty + Amount                                |
| Tasks               | Title + Status pill                                  |
| Files               | Filename + Modified date                            |

The distinguisher should be:

- Visually dominant (larger, bolder, or first-column)
- The thing users repeat in conversation when describing the item
- Stable across rows (a column where every row has a meaningful value)

If your distinguisher is in column 4 with 3 columns of supporting metadata before it, **move the distinguisher to column 1.**

## Separator weight matches content complexity

Use the *lightest* separator that does the job. Adding heavier separators when lighter ones suffice is decoration noise.

| Content per item        | Separator                                       | Examples                                           |
| ----------------------- | ----------------------------------------------- | -------------------------------------------------- |
| Single line, simple     | Whitespace only (no line, no border)            | Search results titles, simple file list            |
| Single line, dense data | Single horizontal rule (1px, low-contrast)       | Spreadsheet-style tables, transaction logs         |
| Multi-line item summary  | Single rule + slightly more vertical padding   | Email inbox, comment thread                        |
| Card-like, varied content | Card with background fill + small shadow      | Dashboard cards, products on a marketplace         |

**Stacking** (a 1px border AND zebra stripes AND a 4px gap AND a card background) is three redundant separators. Pick one.

**Zebra striping** is appropriate when users scan **across** many columns (their eye loses the row). On lists of 3 or fewer columns, zebra striping is decoration. On lists where users scan **down** a single column, zebra striping is also decoration.

## Table reductions

Most tables can lose 30–50% of their columns. Apply these reductions in order:

### 1. Remove non-actionable columns

A column is non-actionable if **users never sort by it, filter by it, scan it, or act on its value**. Common offenders:

- Internal IDs that aren't the distinguisher
- Created date (users mostly care about Modified)
- Owner email and manager (pop-out details, not scan-data)
- Audit trail columns (when last reviewed, by whom)

Move non-actionable columns to the row detail panel, hover popover, or right-side drawer.

### 2. Truncate or reformat long fields

If a field is much longer than typical for its column:

- **Truncate with ellipsis** if the truncated form still has the distinguishing information ("Q4 2026 Sales Pipeline Review and Action Item Tracking Spreadsheet" → "Q4 2026 Sales Pipeline Review…")
- **Hover-to-expand** for descriptions users only occasionally read
- **Push to detail panel** for fields users always need to read in full (move the full description to the row's detail view)

### 3. Consolidate sparse columns

If a column is **empty in most rows**, it's sparse. Sparse columns:

- Burn horizontal space
- Look like data is missing (cognitive load: "why is this empty?")
- Are usually metadata (tags, optional notes, etc.)

Consolidate sparse data into:

- A `Notes`-style cell that shows whatever metadata exists for that row
- An icon strip ("📎 attachments", "💬 has comments", "🏷️ tagged") — shown when present, hidden when not
- Detail panel only

### 4. Consolidate related columns into a single "object" cell

Owner Name / Owner Email / Owner Department / Owner Manager → one **Owner** cell with photo + name, hover popover for the rest.

Last Test Date / Next Test Date / Test Frequency → one **Test** cell with the next-due date and a small chip for frequency, hover popover for full history.

Each consolidation cuts 2–3 columns and reduces visual noise.

## Alignment within tables

| Content type            | Alignment      | Notes                                                                   |
| ----------------------- | -------------- | ----------------------------------------------------------------------- |
| Text                    | Left           |                                                                          |
| Numbers (comparable)    | Right          | Also use tabular figures (`font-feature-settings: 'tnum'`)              |
| Dates                   | Right (if comparable) or Left (if narrative) | Right-align when users scan for "most recent" / "next due" |
| Status / category pills | Left            | Pills naturally read at the start of cell                                |
| Action buttons          | Right            | Convention; users scan to right edge for action                          |

**Never** align dates and numbers left to "match the text columns." They are different content types.

## Density and row heights

- **Compact:** 32–40px row height. Use for daily-use, dense ops surfaces where users scan many rows.
- **Comfortable:** 48–56px row height. Use for balanced surfaces with mixed media (avatars, status chips).
- **Spacious:** 64px+. Use for infrequent surfaces where each row is a major decision.

Match row density to the productivity stance in `ui-intent.md`.

## Find an item — required when list > ~25 items

A list with > 25 items needs at minimum:

- **Search** (substring match on the distinguisher and a few key fields)
- **Sort** (by the distinguisher and at least one other actionable column)
- **Filter** (by the columns users actually segment by — Status, Owner, Date range)

A list > 100 items also needs:

- **Pagination or infinite scroll** (engineering: virtualization)
- **Saved filter sets** or smart defaults

Rendering 500 rows without virtualization is an engineering anti-pattern and a UX anti-pattern (the page hangs on first load).

## Empty states are part of the design

Every list ships in three states. Spec all three:

1. **Loading** — skeleton rows OR a spinner with text ("Loading controls…"). Skeletons feel faster than spinners.
2. **Empty** — "No controls yet." + helpful next step ("Create your first control" button) + optional illustration.
3. **No results** (after filter/search) — "No controls match this filter." + a button to clear the filter.

Don't ship a blank pane in any of these states.

## Output format when reviewing a list / table

```markdown
## Verdict
<good / poor / partial — one sentence>

## The 7 questions
1. Distinguisher — <answered / unanswered>
2. Sort — <answered / unanswered>
3. Scannability — <pass / fail>
4. Find an item — <search/filter/sort spec'd / missing>
5. Very long text — <strategy spec'd / not spec'd>
6. Empty text — <em dash / "Not set" / not spec'd>
7. Empty image / state — <copy + illustration spec'd / not spec'd>

## Column reduction
| Current column | Recommendation | Reason |
|-----------|----------|--------|
| ... | remove / truncate / consolidate-with-X / keep | ... |

## Separator
- Current: <stack of mechanisms>
- Recommended: <one mechanism, why>

## Alignment fixes
- <column> — currently <X>, should be <Y>

## Density and behavior
- Row height: <px>
- Search / filter / sort: <required additions>
- Virtualization: <required if N > 100>
```

## Common rationalizations

| Excuse                                                              | Reality                                                                                                                  |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "Users want all the data on screen at once"                          | They want to *find* the data they need. Hidden in 17 columns is no better than truly hidden.                              |
| "We'll add search later"                                             | Users scan and filter from day one. A 500-row list with no search is unusable. Search is not optional polish.            |
| "Tiny color dot for status is clean"                                 | Color-only fails WCAG and reduces scannability. Pair with an icon or short label.                                         |
| "Heavy borders make the table feel professional"                     | Heavy borders make scanning slower. Whitespace and a single low-contrast rule do more, with less noise.                  |
| "Zebra striping is just standard"                                    | Standard for ≥ 4-column wide rows where the eye jumps across. For narrow / few-column tables, zebra is decoration.       |
| "I'll align dates left so they match the text columns"                | Dates and numbers are different content types. Right-align them. Tabular figures so columns of digits stack.              |
| "We need to render all 500 at once for export"                       | Export is a separate concern from rendering. Render virtualized; offer "Export all" as a button.                          |
| "Empty state isn't important — most users won't see it"               | Every user sees the empty state once (first use). It's the most important moment. Spec it.                                |
| "I want to keep the long description visible — users need it"        | Truncate with hover-expand or a detail panel. Forcing the full description into the row inflates every other column.    |

## Red flags — STOP

- > 10 columns in a daily-use list without aggressive consolidation
- Distinguisher is not in the first 1–2 columns
- Multiple redundant separators (border + zebra + gap + card)
- Color-only status / category indicators
- Dates / numbers left-aligned to "match" text columns
- No search / filter / sort on a list > 25 items
- No virtualization or pagination on a list > 100 items
- Long-text columns rendered in full (not truncated, not expandable, not in a detail panel)
- No empty / no-results / loading states spec'd
- A field whose value is empty in most rows kept as its own column

**All of these mean: rerun the 7 questions, apply the reductions in order, pick one separator, fix alignment, spec the three states.**

## Quick reference

| Question                                | Answer                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| How many columns is too many?           | 7 usable columns for scan; consolidate aggressively above that              |
| Where does the distinguisher go?         | Column 1 or 2, visually dominant                                             |
| Default separator?                       | One low-contrast horizontal rule per row                                     |
| Numbers / dates alignment?               | Right + tabular figures                                                       |
| List > 25 items?                         | Add search + filter + sort                                                   |
| List > 100 items?                        | Add virtualization or pagination                                              |
| Long-text field strategy?                | Truncate + hover-expand or move to detail panel                              |
| Sparse field strategy?                   | Consolidate into Notes cell or icon strip; show on demand                    |
| Empty state count?                       | Spec all 3: empty (zero items), loading, no-results                          |

## Bottom line

One distinguisher. One separator. Right-align numbers. Search/filter/sort over 25 rows. Three empty states. Cut columns until the scan is fast.
