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
assignee and due date from a saved Jira MCP batch response.

Deterministic text processing only: no network, no model judgment. Sheet cells
are untrusted user content and are copied as data, never interpreted.
"""

from __future__ import annotations

import argparse
import json
import re
import sys

ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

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


def norm(text):
    return " ".join(str(text or "").split()).casefold()


def sheet_rows(sheet):
    """Accept a `get_values` response ({"values": [...]}) or a bare list of rows."""
    rows = sheet.get("values", []) if isinstance(sheet, dict) else sheet
    return [list(row) for row in rows or []]


def column_index(header):
    index = {norm(name): i for i, name in enumerate(header)}
    found, missing = {}, []
    for field, name in COLUMNS.items():
        if norm(name) in index:
            found[field] = index[norm(name)]
        elif field in REQUIRED:
            missing.append(name)
    if missing:
        raise ValueError("asks sheet is missing column(s): " + ", ".join(missing))
    return found


def sheet_quarter(quarter):
    """'2026 Q4' (pillar_data) -> 'q4 2026' (the sheet's form), normalized."""
    match = re.match(r"^\s*(\d{4})\s*Q([1-4])\s*$", quarter or "", re.IGNORECASE)
    if not match:
        raise ValueError(f"quarter must look like '2026 Q4', got {quarter!r}")
    return norm(f"Q{match.group(2)} {match.group(1)}")


def jira_lookup(batch):
    """Map issue key -> fields from a Jira MCP `jira_batch_get_issues` response."""
    out = {}
    for result in (batch or {}).get("results", []):
        if not result.get("success", True):
            continue
        issue = result.get("data") or {}
        fields = issue.get("fields") or {}
        status = (fields.get("status") or {}).get("name")
        assignee = (fields.get("assignee") or {}).get("displayName")
        info = {"jira_status": status, "assignee": assignee, "jira_due": fields.get("duedate")}
        # A moved issue answers under its new key; index both so the sheet's key resolves.
        for key in {issue.get("key"), result.get("item_id")} - {None}:
            out[key] = info
    return out


def build_asks(sheet, pillar, quarter, jira=None):
    """Return (asks, warnings) for one pillar and quarter."""
    rows = sheet_rows(sheet)
    if not rows:
        return {"inbound": [], "outbound": []}, ["asks sheet is empty"]
    cols = column_index(rows[0])
    want_pillar = norm(pillar)
    want_quarter = sheet_quarter(quarter)
    lookup = jira_lookup(jira) if jira else None
    inbound, outbound, warnings = [], [], []

    for number, row in enumerate(rows[1:], start=2):
        def cell(field):
            i = cols.get(field)
            return str(row[i]).strip() if i is not None and i < len(row) else ""

        is_inbound = norm(cell("dependent_pillar")) == want_pillar
        is_outbound = norm(cell("asking_pillar")) == want_pillar
        if not (is_inbound or is_outbound):
            continue
        row_quarter = norm(cell("quarter"))
        if row_quarter and row_quarter != want_quarter:
            continue

        ask = {field: (cell(field) or None) for field in COLUMNS}
        ask["row"] = number
        label = f"row {number}"
        if not row_quarter:
            warnings.append(f"{label}: no Quarter — included for {quarter}")
        if not ask["key"]:
            warnings.append(f"{label}: '{ask['ask']}' has no Dependency Ticket")
        else:
            label = ask["key"]
        if ask["need_by"] and not ISO_DATE_RE.match(ask["need_by"]):
            warnings.append(f"{label}: Need-By '{ask['need_by']}' is not YYYY-MM-DD — treated as no date")
            ask["need_by"] = None
        if lookup is not None and ask["key"]:
            info = lookup.get(ask["key"])
            if info:
                ask.update(info)
            else:
                warnings.append(f"{label}: not found in the Jira lookup")
        (inbound if is_inbound else outbound).append(ask)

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
    except ValueError as err:
        print(f"parse_asks.py: {err}", file=sys.stderr)
        return 2
    asks["pillar"] = args.pillar
    data["asks"] = asks
    with open(args.pillar_data, "w", encoding="utf-8") as handle:
        json.dump(data, handle, indent=2, ensure_ascii=False)

    planned = [a for a in asks["inbound"] if a["status"] in ("Committed", "In Discussion")]
    print(
        f"asks: {len(asks['inbound'])} inbound ({len(planned)} Committed or In Discussion), "
        f"{len(asks['outbound'])} outbound",
        file=sys.stderr,
    )
    for warning in warnings:
        print("warning: " + warning, file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
