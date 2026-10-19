#!/usr/bin/env python3
"""Enrich a pillar-quarterly-plan `pillar_data.json` into `roadmap_data.json`.

Adds what the final roadmap needs and the plan parse does not keep:

- `health` on every L1 and L2: the Jira Delivery Status field (On Track / At Risk
  / Off Track), read from `jira_raw.json`.
- `tentative` milestones: a C0/EAP/GA heading the plan parse could not read as a
  firm date but that names one ("12/15/26 (tentative ...)"). Drawn dashed.
- `notes`: leadership calls recorded outside Jira (optional notes file).
- `changes`: what moved since the plan run (optional baseline file), plus any
  extra change lines from the notes file.

Usage:
  python3 build_roadmap.py pillar_data.json jira_raw.json roadmap_data.json \\
      [--baseline plan_pillar_data.json] [--notes roadmap_notes.json] [--today YYYY-MM-DD]
"""
import argparse
import datetime
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN_SCRIPTS = os.path.join(HERE, "..", "..", "pillar-quarterly-plan", "scripts")
sys.path.insert(0, os.path.abspath(PLAN_SCRIPTS))
import parse_jira  # noqa: E402  (sibling skill; see SKILL.md Prerequisites)

HEALTH_FIELD = "customfield_37121"
MILESTONES = ("c0", "eap", "ga")
MILESTONE_LABEL = {"c0": "C0", "eap": "EAP", "ga": "GA"}

# Two-digit-year US dates and "Mon D" forms. The plan parse rejects these on
# purpose (a two-digit year is ambiguous), so the roadmap only ever draws them as
# tentative, never as a firm date.
LOOSE_US_RE = re.compile(r"^\s*(\d{1,2})/(\d{1,2})/(\d{2})(?!\d)")
MONTH_NAME_RE = re.compile(r"^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?")
MONTHS = {m.lower(): i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}


def health_of(fields):
    value = ((fields or {}).get(HEALTH_FIELD) or {})
    value = value.get("value") if isinstance(value, dict) else value
    text = (value or "").lower()
    if "green" in text or "on track" in text:
        return "on_track"
    if "yellow" in text or "at risk" in text:
        return "at_risk"
    if "red" in text or "off track" in text or "critical" in text:
        return "off_track"
    return None


def loose_date(text, default_year):
    """A date read leniently from heading text, or None."""
    m = LOOSE_US_RE.match(text or "")
    if m:
        month, day, yy = (int(x) for x in m.groups())
        try:
            return datetime.date(2000 + yy, month, day)
        except ValueError:
            return None
    m = MONTH_NAME_RE.match(text or "")
    if m and m.group(1)[:3].lower() in MONTHS:
        try:
            return datetime.date(int(m.group(3) or default_year), MONTHS[m.group(1)[:3].lower()], int(m.group(2)))
        except ValueError:
            return None
    return None


def raw_issues(raw):
    """key -> issue for every L1 and L2 in jira_raw.json."""
    out = {}
    for init in raw.get("initiatives", []):
        out[init.get("key")] = init
        for cap in init.get("capabilities", []):
            out[cap.get("key")] = cap
    return out


def tentative_milestones(issue, slots, year):
    """Milestones with no firm date whose heading still names one."""
    _, sections = parse_jira.split_sections(parse_jira._description_of(issue))
    names = {"c0": parse_jira.C0_NAMES, "eap": parse_jira.EAP_NAMES, "ga": parse_jira.GA_NAMES}
    out = {}
    for slot in MILESTONES:
        if (slots.get(slot) or {}).get("date"):
            continue
        text = parse_jira.pick(sections, names[slot]) or ""
        found = loose_date(text.splitlines()[0] if text else "", year)
        if found:
            out[slot] = {"date": found.isoformat(), "text": text.strip()[:80]}
    return out


DONE_STATUSES = ("Done", "Closed")


def released_capabilities(data, raw, today):
    """Done/Closed L2s with a milestone between the quarter start and today, rebuilt
    from jira_raw.json. A milestone still ahead means the ticket was closed, not shipped.

    The plan parse leaves these out (they are not eligible for a plan), but a final
    roadmap shows what shipped this quarter, as a released marker.
    """
    year, q = parse_jira.parse_quarter(data.get("quarter"))
    start = datetime.date(year, (q - 1) * 3 + 1, 1).isoformat()
    excluded = {c["key"] for c in (data.get("excluded") or {}).get("capabilities_by_status", [])
                if c.get("status") in DONE_STATUSES}
    out = {}
    for init in raw.get("initiatives", []):
        for issue in init.get("capabilities", []):
            if issue.get("key") not in excluded:
                continue
            cap = parse_jira.build_capability(issue, (year, q), [])
            dates = [(cap["milestones"].get(s) or {}).get("date") for s in MILESTONES]
            if any(d and start <= d <= today.isoformat() for d in dates):
                out.setdefault(init.get("key"), []).append(cap)
    return out


def _fmt(iso, year):
    if not iso:
        return "not set"
    d = datetime.date.fromisoformat(iso)
    return "%s %d%s" % (parse_jira.MONTH_ABBR[d.month - 1], d.day, "" if d.year == year else ", %d" % d.year)


def capabilities(data):
    return {c["key"]: (i, c) for i in data.get("initiatives", []) for c in i.get("capabilities", [])}


def _ask_id(ask):
    return ask.get("key") or "row %s" % ask.get("row")


def diff(baseline, current, year):
    """Change lines between the plan run (baseline) and today's run."""
    fmt = lambda iso: _fmt(iso, year)
    changes = []
    before, after = capabilities(baseline), capabilities(current)
    for key, (init, cap) in after.items():
        if key not in before:
            changes.append({"kind": "ADDED", "key": key, "text": "%s joined %s." % (cap["name"], init["name"])})
    for key, (init, cap) in before.items():
        if key not in after:
            changes.append({"kind": "REMOVED", "key": key, "text": "%s is no longer on the roadmap (was under %s)." % (cap["name"], init["name"])})
    for key, (_, cap) in after.items():
        if key not in before:
            continue
        old = before[key][1]
        moved = []
        for slot in MILESTONES:
            a = ((old.get("milestones") or {}).get(slot) or {}).get("date")
            b = ((cap.get("milestones") or {}).get(slot) or {}).get("date")
            if a != b:
                tent = ((cap.get("tentative") or {}).get(slot) or {}).get("date")
                now = "tentative %s" % fmt(tent) if not b and tent else fmt(b)
                moved.append("%s %s → %s" % (MILESTONE_LABEL[slot], fmt(a), now))
        if moved:
            changes.append({"kind": "DATE", "key": key, "text": "%s: %s." % (cap["name"], "; ".join(moved))})
        if old.get("status") != cap.get("status"):
            changes.append({"kind": "STATUS", "key": key, "text": "%s moved from %s to %s." % (cap["name"], old.get("status"), cap.get("status"))})
    if "asks" not in baseline:
        # The plan run skipped the asks step: every ask would read as new.
        return _sorted(changes)
    old_asks = {_ask_id(a): a for a in (baseline.get("asks") or {}).get("inbound", [])}
    new_asks = {_ask_id(a): a for a in (current.get("asks") or {}).get("inbound", [])}
    grouped = {}

    def ask_change(ask, text):
        where = "%s ask on %s %s" % (ask.get("asking_pillar"), ask.get("l2_key") or "", ask.get("l2_name") or "")
        grouped.setdefault((where.strip(), text), []).append(ask.get("key") or "row %s" % ask.get("row"))

    for key, ask in new_asks.items():
        old = old_asks.get(key)
        if old is None:
            ask_change(ask, "new ask, %s%s" % (ask.get("status"), ", need-by " + fmt(ask["need_by"]) if ask.get("need_by") else ""))
            continue
        bits = []
        if old.get("status") != ask.get("status"):
            bits.append("%s → %s" % (old.get("status"), ask.get("status")))
        if old.get("need_by") != ask.get("need_by"):
            bits.append("need-by %s → %s" % (fmt(old.get("need_by")), fmt(ask.get("need_by"))))
        if bits:
            ask_change(ask, "; ".join(bits))
    for key, ask in old_asks.items():
        if key not in new_asks:
            ask_change(ask, "no longer in the asks list")
    for (where, text), keys in grouped.items():
        changes.append({"kind": "ASK", "key": " · ".join(keys), "text": "%s: %s." % (where, text)})
    return _sorted(changes)


def _sorted(changes):
    order = {"ADDED": 0, "REMOVED": 1, "DATE": 2, "STATUS": 3, "ASK": 4}
    return sorted(changes, key=lambda c: (order.get(c["kind"], 9), c["key"]))


def build(data, raw, baseline=None, notes=None, today=None):
    if baseline is not None:
        for field in ("pillar", "quarter"):
            if baseline.get(field) != data.get(field):
                raise ValueError("baseline %s is %r, this run is %r: use the plan run for the same pillar and quarter"
                                 % (field, baseline.get(field), data.get(field)))
    out = json.loads(json.dumps(data))
    issues = raw_issues(raw)
    year = parse_jira.parse_quarter(out.get("quarter"))[0]
    today = today or datetime.date.today()
    released = released_capabilities(data, raw, today)
    for init in out.get("initiatives", []):
        init["capabilities"].extend(released.get(init["key"], []))
    for init in out.get("initiatives", []):
        init["health"] = health_of((issues.get(init["key"]) or {}).get("fields"))
        for cap in init.get("capabilities", []):
            issue = issues.get(cap["key"]) or {}
            cap["health"] = health_of(issue.get("fields"))
            cap["tentative"] = tentative_milestones(issue, cap.get("milestones") or {}, year) if issue else {}
    notes = notes or {}
    out["notes"] = notes.get("notes", [])
    out["today"] = today.isoformat()
    out["changes"] = None
    if baseline is not None:
        out["changes"] = diff(baseline, out, year) + list(notes.get("changes", []))
        out["baseline_generated"] = baseline.get("generated")
    elif notes.get("changes"):
        out["changes"] = list(notes["changes"])
    return out


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("pillar_data")
    p.add_argument("jira_raw")
    p.add_argument("out")
    p.add_argument("--baseline", help="pillar_data.json from the plan run, to list what changed")
    p.add_argument("--notes", help="roadmap_notes.json: leadership calls and extra change lines")
    p.add_argument("--today", help="YYYY-MM-DD (default: today)")
    a = p.parse_args(argv)
    load = lambda path: json.load(open(path, encoding="utf-8"))
    data, raw = load(a.pillar_data), load(a.jira_raw)
    try:
        out = build(
            data, raw,
            baseline=load(a.baseline) if a.baseline else None,
            notes=load(a.notes) if a.notes else None,
            today=datetime.date.fromisoformat(a.today) if a.today else None,
        )
    except ValueError as err:
        print("error: %s" % err, file=sys.stderr)
        return 2
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    caps = [c for i in out["initiatives"] for c in i["capabilities"]]
    no_health = [c["key"] for c in caps if not c["health"]]
    tentative = ["%s %s" % (c["key"], "/".join(MILESTONE_LABEL[s] for s in c["tentative"])) for c in caps if c["tentative"]]
    print("roadmap: %d capabilities, %d with Jira health" % (len(caps), len(caps) - len(no_health)), file=sys.stderr)
    if no_health:
        print("warning: no Delivery Status (%s) on %s — fetch it in Step 1" % (HEALTH_FIELD, ", ".join(no_health)), file=sys.stderr)
    if tentative:
        print("tentative dates (drawn dashed): %s" % ", ".join(tentative), file=sys.stderr)
    if out["changes"] is not None:
        print("changes since the plan: %d" % len(out["changes"]), file=sys.stderr)
    released = [c["key"] for c in caps if c.get("status") in DONE_STATUSES]
    if released:
        print("released this quarter (drawn with a check): %s" % ", ".join(released), file=sys.stderr)
    if a.baseline and "asks" not in load(a.baseline):
        print("note: the baseline has no asks block, so ask changes are not listed", file=sys.stderr)
    asks = out.get("asks") or {}
    known = {c["key"] for c in caps} | {x.get("key") for x in asks.get("inbound", []) + asks.get("outbound", [])}
    for n in out["notes"]:
        if n.get("key") not in known:
            print("warning: note for %s matches no capability or ask — not drawn" % n.get("key"), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
