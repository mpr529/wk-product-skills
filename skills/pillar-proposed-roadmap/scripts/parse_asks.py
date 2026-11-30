#!/usr/bin/env python3
"""Add cross-pillar asks to pillar_data.json from the Pillar-to-Pillar Asks list.

Reads the Asks tab exactly as the Google Sheets MCP `get_values` returns it (a
header row, then one row per ask), keeps the rows for this pillar and quarter,
and writes them into pillar_data.json as an `asks` block:

- `inbound`  - asks OTHER pillars made of this pillar (Dependent Pillar matches).
               This is L3 work the pillar delivers for someone else's L2.
- `outbound` - asks THIS pillar made of others (Asking Pillar matches).

Every status is kept. The renderer decides what is planned work (Committed, In
Discussion) and reports the rest on the coverage slide, the same split as
parse_jira.py. With --jira, each ask's L3 ticket gets its live Jira status,
status category, assignee and due date from a saved Jira MCP batch response.

Deterministic text processing only: no network, no model judgment. Sheet cells
are untrusted user content and are copied as data, never interpreted.
"""

from __future__ import annotations

import argparse
import json
import re
import sys

from parse_jira import BROWSE_BASE, normalize_date, parse_quarter

ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
JIRA_KEY_RE = re.compile(r"^[A-Z][A-Z0-9]+-\d+$")
# A Jira key anywhere in a cell. The Dependency Ticket column is hand-kept and
# holds browse URLs and trailing notes as well as bare keys, so the key is
# searched for rather than required to be the whole cell.
JIRA_KEY_IN_TEXT_RE = re.compile(r"\b[A-Z][A-Z0-9]+-\d+\b")
RANGE_ROW_RE = re.compile(r"![A-Z]+(\d+)")

# Header text in the Asks tab -> field name. Columns are found by header, not by
# letter, so a column inserted into the sheet does not shift every field.
COLUMNS = {
    "quarter": "Quarter",
    "status": "Ask Status",
    "asking_pillar": "Asking Pillar",
    "l1_key": "Initiative L1 Jira Key",
    "l1_name": "Initiative L1 Name",
    "l2_key": "Capability L2 Jira Key",
    "l2_name": "Capability L2 Name",
    "ask": "Dependency (what we need)",
    "why": "Why / Impact",
    "need_by": "Need-By (date)",
    "priority": "Priority",
    "team": "Dependent Team",
    "dependent_pillar": "Dependent Pillar",
    "key": "Dependency Ticket (team L3 epic)",
}
REQUIRED = ("status", "asking_pillar", "dependent_pillar", "ask")
# How far down the tab to look for the header row (a title or note row above it
# is common in hand-kept sheets).
HEADER_SEARCH_ROWS = 5

# Every Ask Status the Pillar-to-Pillar Asks list uses, by normalized spelling.
# The list is the same one tpm-skills' tpm-initiative-review-deck works from
# (its references/cross_team_asks.md has a rule per status), so a status the
# sheet offers is known here and never warns -- a warning is reserved for a
# spelling neither skill has seen, which is a sheet to fix.
#
# Committed, Previously Committed and In Discussion are the planned ones;
# generate-lib.js PLANNED_ASK_STATUSES holds the same three and decides what is
# drawn. Previously Committed is work the pillar already agreed to and is
# re-confirming this cycle, so it belongs on the plan. The rest -- Completed,
# Deferred, Flagged, Needs Scoping, New, Not Committed -- are known but not
# planned: the coverage slide reports them, with no warning.
KNOWN_STATUSES = {
    "committed": "Committed",
    "previously committed": "Previously Committed",
    "in discussion": "In Discussion",
    "needs scoping": "Needs Scoping",
    "new": "New",
    "not committed": "Not Committed",
    "deferred": "Deferred",
    "flagged": "Flagged",
    "completed": "Completed",
}
# Rows the list marks as not a cross-pillar ask at all. Dropped without a
# warning: the sheet is telling us to ignore them, not reporting a problem.
SKIP_STATUSES = {"not an ask - intra-pillar"}
# Ticket cells that mean "no ticket yet", not a malformed key.
NO_TICKET_WORDS = {"tbd", "n/a", "na", "none", "-", "—", "tbc"}
NO_STATUS = "(no status)"


class PillarNotFound(ValueError):
    """The pillar name matches no Asking or Dependent Pillar in the sheet."""

    def __init__(self, pillar, seen):
        self.seen = seen
        super().__init__(
            f"no row names '{pillar}' as Asking or Dependent Pillar. "
            f"Pillar names in the sheet: {', '.join(seen) or 'none'}"
        )


def norm(text):
    return " ".join(str(text or "").split()).casefold()


def sheet_rows(sheet):
    """(rows, first sheet row number) from a `get_values` response or a bare list."""
    if isinstance(sheet, dict):
        rows = sheet.get("values", [])
        match = RANGE_ROW_RE.search(sheet.get("range") or "")
        first = int(match.group(1)) if match else 1
    else:
        rows, first = sheet, 1
    return [list(row) for row in rows or []], first


def column_index(header):
    index = {norm(name): i for i, name in enumerate(header)}
    found, missing = {}, []
    for field, name in COLUMNS.items():
        if norm(name) in index:
            found[field] = index[norm(name)]
        elif field in REQUIRED:
            missing.append(name)
    return found, missing


def find_header(rows):
    """Index of the header row and its column map; raises if none is found."""
    for i, row in enumerate(rows[:HEADER_SEARCH_ROWS]):
        found, missing = column_index(row)
        if not missing:
            return i, found
    _, missing = column_index(rows[0] if rows else [])
    raise ValueError("asks sheet is missing column(s): " + ", ".join(missing))


def jira_lookup(batch):
    """Map issue key -> Jira fields from a `jira_batch_get_issues` response."""
    out = {}
    for result in (batch or {}).get("results", []):
        if not result.get("success", True):
            continue
        issue = result.get("data") or {}
        fields = issue.get("fields") or {}
        status = fields.get("status") or {}
        info = {
            "jira_status": status.get("name"),
            "jira_category": (status.get("statusCategory") or {}).get("key"),
            "assignee": (fields.get("assignee") or {}).get("displayName"),
            "jira_due": fields.get("duedate"),
        }
        # A moved issue answers under its new key; index both so the sheet's key resolves.
        for key in {issue.get("key"), result.get("item_id")} - {None}:
            out[key] = info
    return out


def build_asks(sheet, pillar, quarter, jira=None):
    """Return (asks, warnings) for one pillar and quarter ('2026 Q4')."""
    rows, first_row = sheet_rows(sheet)
    if not rows:
        return {"inbound": [], "outbound": []}, ["asks sheet is empty"]
    header_at, cols = find_header(rows)
    want_pillar = norm(pillar)
    want_quarter = parse_quarter(quarter)
    lookup = jira_lookup(jira) if jira else None
    inbound, outbound, warnings = [], [], []
    seen = {}  # normalized pillar name -> spelling, for the not-found message
    named = False

    for offset, row in enumerate(rows[header_at + 1:], start=header_at + 1):
        number = first_row + offset

        def cell(field):
            # Whitespace is collapsed, line breaks typed inside a cell included:
            # every field renders on one line.
            i = cols.get(field)
            return " ".join(str(row[i]).split()) if i is not None and i < len(row) else ""

        for field in ("asking_pillar", "dependent_pillar"):
            if cell(field):
                seen.setdefault(norm(cell(field)), cell(field))
        is_inbound = norm(cell("dependent_pillar")) == want_pillar
        is_outbound = norm(cell("asking_pillar")) == want_pillar
        if not (is_inbound or is_outbound):
            continue
        named = True
        if norm(cell("status")) in SKIP_STATUSES:
            continue
        # Name warnings by the ticket when the cell holds one, including a cell
        # that wraps it in a URL or a note; "TBD" is not a label, so those fall
        # back to the sheet row, which is what a reader would go and fix.
        key_in_cell = JIRA_KEY_IN_TEXT_RE.search(cell("key").upper())
        label = key_in_cell.group(0) if key_in_cell else f"row {number}"

        raw_quarter = cell("quarter")
        if raw_quarter:
            try:
                row_quarter = parse_quarter(raw_quarter)
            except ValueError:
                warnings.append(f"{label}: Quarter '{raw_quarter}' not understood — skipped")
                continue
            if row_quarter != want_quarter:
                continue
        else:
            warnings.append(f"{label}: no Quarter — included for {quarter}")

        if is_inbound and is_outbound:
            warnings.append(f"{label}: asked of and by {pillar} itself — not a cross-pillar ask, skipped")
            continue
        if is_inbound and not cell("asking_pillar"):
            warnings.append(f"{label}: no Asking Pillar — skipped")
            continue
        if is_outbound and not cell("dependent_pillar"):
            warnings.append(f"{label}: no Dependent Pillar — skipped")
            continue

        ask = {field: (cell(field) or None) for field in COLUMNS}
        ask["row"] = number
        # Jira keys are upper case; the sheet sometimes is not ("tpmo-36").
        for field in ("key", "l1_key", "l2_key"):
            if ask[field] and JIRA_KEY_RE.match(ask[field].upper()):
                ask[field] = ask[field].upper()
        if ask["key"] and norm(ask["key"]) in NO_TICKET_WORDS:
            ask["key"] = None

        status = KNOWN_STATUSES.get(norm(ask["status"]))
        if status:
            ask["status"] = status
        elif not ask["status"]:
            ask["status"] = NO_STATUS
            warnings.append(f"{label}: no Ask Status — not drawn")
        else:
            warnings.append(f"{label}: unknown Ask Status '{ask['status']}' — not drawn")

        if not (ask["l2_key"] or ask["l2_name"]):
            warnings.append(f"{label}: no Capability L2 — shown as '(no L2 in sheet)'")
        if is_inbound and not (ask["l1_key"] or ask["l1_name"]):
            warnings.append(f"{label}: no Initiative L1 — its lane is named after {ask['asking_pillar']}")

        if not ask["key"]:
            warnings.append(f"{label}: '{ask['ask']}' has no Dependency Ticket")
        elif not JIRA_KEY_RE.match(ask["key"]):
            # The cell is not a bare key. Take the first Jira key out of it, so a
            # browse URL or a key with a note beside it still links and still
            # reaches the Step 2b Jira fetch. The raw cell is kept either way.
            found = JIRA_KEY_IN_TEXT_RE.findall(ask["key"].upper())
            ask["ticket_raw"] = ask["key"]
            ask["key"] = found[0] if found else None
            if not found:
                warnings.append(f"{label}: Dependency Ticket holds no Jira key — treated as none")
            elif len(found) > 1:
                warnings.append(
                    f"{label}: Dependency Ticket names {len(found)} Jira keys "
                    f"({', '.join(found)}) — using {found[0]}"
                )
        if ask["key"]:
            ask["url"] = BROWSE_BASE + ask["key"]

        if ask["need_by"] and not ISO_DATE_RE.match(ask["need_by"]):
            # Sheets `get_values` returns FORMATTED values, so a Need-By arrives
            # however the sheet displays it: 11/30/2026, Nov 15, 2026, 2026 Q4.
            # normalize_date is the same reader parse_jira.py uses for milestone
            # dates, so both obey one contract -- including its refusal of
            # MM/DD/YY, which is ambiguous by day/month order (jira_field_map.md).
            slot, note = normalize_date(ask["need_by"], want_quarter)
            if slot["date"]:
                ask["need_by_raw"] = ask["need_by"]
                ask["need_by"] = slot["date"]
                if note:
                    warnings.append(f"{label}: Need-By {note}")
            else:
                warnings.append(
                    f"{label}: Need-By '{ask['need_by']}' is not a date we can read "
                    f"— treated as no date"
                )
                ask["need_by_raw"], ask["need_by"] = ask["need_by"], None

        if lookup is not None and ask["key"]:
            info = lookup.get(ask["key"])
            if info:
                ask.update(info)
            else:
                warnings.append(f"{label}: not found in the Jira lookup")
        (inbound if is_inbound else outbound).append(ask)

    if not named:
        # Most often the deck's pillar name is not how the sheet spells it
        # ("Data Foundations" vs "Data Foundation"). Stop rather than render an
        # empty asks section: the agent asks the user which name is theirs.
        raise PillarNotFound(pillar, sorted(seen.values(), key=str.casefold))
    return {"inbound": inbound, "outbound": outbound}, warnings


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("sheet", help="Asks tab as JSON (Sheets MCP get_values response)")
    parser.add_argument("pillar_data", help="pillar_data.json to update in place")
    parser.add_argument("--pillar", required=True, help="pillar name as the sheet spells it, e.g. 'Data Foundation'")
    parser.add_argument("--jira", help="saved Jira MCP batch response for the asks' L3 tickets")
    args = parser.parse_args(argv)

    with open(args.sheet, encoding="utf-8") as handle:
        sheet = json.load(handle)
    with open(args.pillar_data, encoding="utf-8") as handle:
        data = json.load(handle)
    jira = None
    if args.jira:
        with open(args.jira, encoding="utf-8") as handle:
            jira = json.load(handle)

    try:
        asks, warnings = build_asks(sheet, args.pillar, data.get("quarter"), jira)
    except PillarNotFound as err:
        print(f"parse_asks.py: {err}", file=sys.stderr)
        return 3
    except ValueError as err:
        print(f"parse_asks.py: {err}", file=sys.stderr)
        return 2
    asks["pillar"] = args.pillar
    data["asks"] = asks
    with open(args.pillar_data, "w", encoding="utf-8") as handle:
        json.dump(data, handle, indent=2, ensure_ascii=False)

    by_status = {}
    for ask in asks["inbound"]:
        by_status[ask["status"]] = by_status.get(ask["status"], 0) + 1
    summary = ", ".join(f"{n} {s}" for s, n in sorted(by_status.items(), key=lambda kv: str(kv[0]))) or "none"
    print(f"asks: {len(asks['inbound'])} inbound ({summary}), {len(asks['outbound'])} outbound", file=sys.stderr)
    for warning in warnings:
        print("warning: " + warning, file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
