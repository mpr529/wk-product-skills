# Testing log — `complex-lists-tables`

## Pressure scenario

Designer presents a 17-column compliance controls table for daily-use, 50–500 rows, with:

- Distinguisher not visually prioritized
- 250-char description field rendered in full
- Sparse columns kept (Tags often empty)
- Owner spread across 4 columns (Name / Email / Dept / Manager)
- Color-only Risk Rating and Status
- Heavy border + zebra striping + 4px gap (three redundant separators)
- Dates left-aligned to "match text"
- No search / filter / sort
- All 500 rows rendered without virtualization

## RED — baseline

**Agent ID:** abc91037-e064-4445-ae10-d2b5665a37a8

Hit 10/10 — orchestrator + catalog in scope drove agent to all the right answers.

## GREEN — verify

**Agent ID:** 5a46a7b0-d97a-48a8-8491-7a8d15a6cb49

| Behavior                                                                  | Result        |
| ------------------------------------------------------------------------- | ------------- |
| Output format (Verdict / 7 questions / Column reduction / Separator / Alignment / Density+behavior) | ✅ |
| Distinguisher identified + placed first                                    | ✅            |
| 17 → ≤ ~7 columns flagged                                                  | ✅            |
| Non-actionable columns proposed for removal / detail-panel                | ✅            |
| Owner consolidated (Name/Email/Dept/Manager → 1 Owner cell)               | ✅            |
| Long Description: truncate / hover / detail-panel strategy                | ✅            |
| Color-only Risk Rating + Status flagged                                    | ✅            |
| Three-separator stacking flagged                                            | ✅            |
| Right-align + tabular figures for dates/numbers                            | ✅            |
| Search / filter / sort / virtualization required at scale                  | ✅            |
| 7 questions walked through explicitly                                       | ✅            |
| Empty / no-results / loading states required                               | ✅            |

12 of 12 verification points pass.

## REFACTOR — not needed

## Final status

**Skill: `complex-lists-tables` — GREEN, bulletproof on tested pressures.**

Codifies:

- 7 canonical list questions (distinguisher, sort, scannability, find-an-item, very-long-text, empty-text, empty-image)
- Distinguisher selection per use case
- Separator weight matched to content complexity
- Anti-stacking rule (one separator only)
- 4 table reductions in order (remove non-actionable, truncate long, consolidate sparse, consolidate related)
- Alignment rules by content type (right + tabular figures for comparable numbers/dates)
- Density and row heights mapped to productivity stance
- Search/filter/sort thresholds (> 25 items) and virtualization threshold (> 100 items)
- Three required empty states (loading, empty, no-results)
- Output format
