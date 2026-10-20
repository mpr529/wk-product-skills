#!/usr/bin/env python3
"""Enrich a pillar-quarterly-plan `pillar_data.json` into `roadmap_data.json`.

Adds what the final roadmap needs and the plan parse does not keep:

- `solutions` on every L2: the GTM Solutions it drives toward, read from its
  `solution-<id>` Jira labels (set from the Initiative Dashboard) against
  `solutions_catalog.json`. Each L1 gets the rollup of its L2s', most-used first.
- `tentative` milestones: a C0/EAP/GA heading the plan parse could not read as a
  firm date but that names one ("12/15/26 (tentative ...)"). Drawn dashed.
- `notes`: leadership calls recorded outside Jira (optional notes file).
- `changes`: what moved since the plan run (optional baseline file), graded
  critical (on the slide), minor (speaker notes) or verify (a likely data error,
  reported and left off), plus sourced change lines from the notes file.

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

SOLUTION_LABEL_PREFIX = "solution-"
CATALOG_PATH = os.path.join(HERE, "solutions_catalog.json")
MILESTONES = ("c0", "eap", "ga")
MILESTONE_LABEL = {"c0": "C0", "eap": "EAP", "ga": "GA"}

# Two-digit-year US dates and "Mon D" forms. The plan parse rejects these on
# purpose (a two-digit year is ambiguous), so the roadmap only ever draws them as
# tentative, never as a firm date.
LOOSE_US_RE = re.compile(r"^\s*(\d{1,2})/(\d{1,2})/(\d{2})(?!\d)")
MONTH_NAME_RE = re.compile(r"^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?")
MONTHS = {m.lower(): i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}


def load_catalog(path=CATALOG_PATH):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def solutions_of(fields, catalog):
    """(catalog ids in catalog order, solution-* labels the catalog does not know)."""
    order = {s["id"]: i for i, s in enumerate(catalog["solutions"])}
    ids, unknown = [], []
    for label in (fields or {}).get("labels") or []:
        label = str(label).strip()
        if not label.lower().startswith(SOLUTION_LABEL_PREFIX):
            continue
        sid = label[len(SOLUTION_LABEL_PREFIX):].lower()
        if sid in order:
            if sid not in ids:
                ids.append(sid)
        elif label not in unknown:
            unknown.append(label)
    return sorted(ids, key=order.get), unknown


def rollup_solutions(capabilities, catalog):
    """An L1's Solutions: every one its L2s carry, most-used first, then catalog order."""
    order = {s["id"]: i for i, s in enumerate(catalog["solutions"])}
    counts = {}
    for cap in capabilities:
        for sid in cap.get("solutions") or []:
            counts[sid] = counts.get(sid, 0) + 1
    return sorted(counts, key=lambda sid: (-counts[sid], order[sid]))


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


# What the What changed slide is for: only changes leadership acts on, each
# traceable to a source. Everything else is `minor` (speaker notes), and a change
# that looks like a data error is `verify` (left off the slide and reported).
CRITICAL, MINOR, VERIFY = "critical", "minor", "verify"
# Slide order: risks first, then good news.
KIND_ORDER = [
    "REMOVED", "SLIPPED", "DATE REMOVED", "UNCONFIRMED", "DROPPED", "NEED-BY MOVED", "ON HOLD",
    "ADDED", "COMMITTED", "DATED", "PULLED IN", "RELEASED",
]
MIN_DATE_MOVE_DAYS = 7
SHORT_ASK_RE = re.compile(r"^(.{15,}?)(?::|,| — | - )\s")


def short_ask(text):
    """The ask's first sentence, cut at a colon or comma when the rest is detail."""
    t = re.sub(r"\s+", " ", text or "").strip()
    t = re.split(r"(?<=[a-z0-9)])\. ", t, maxsplit=1, flags=re.I)[0].rstrip(".")
    if len(t) > 48:
        m = SHORT_ASK_RE.match(t)
        if m:
            t = m.group(1)
    return t


def _days(a, b):
    return (datetime.date.fromisoformat(b) - datetime.date.fromisoformat(a)).days


def diff(baseline, current, year):
    """Changes between the plan run (baseline) and today's run, each graded."""
    fmt = lambda iso: _fmt(iso, year)
    since = str(baseline.get("generated") or "")[:10] or None
    changes = []

    def add(kind, grade, key, name, text, source):
        changes.append({"kind": kind, "grade": grade, "key": key, "name": name, "text": text, "source": source})

    before, after = capabilities(baseline), capabilities(current)
    for key, (init, cap) in after.items():
        if key not in before:
            add("ADDED", CRITICAL, key, cap["name"], "Added under %s" % init["name"], "Jira")
    for key, (init, cap) in before.items():
        if key not in after:
            add("REMOVED", CRITICAL, key, cap["name"], "No longer on the roadmap (was under %s)" % init["name"], "Jira")
    for key, (_, cap) in after.items():
        if key not in before:
            continue
        old = before[key][1]
        for slot in MILESTONES:
            label = MILESTONE_LABEL[slot]
            a = ((old.get("milestones") or {}).get(slot) or {}).get("date")
            b = ((cap.get("milestones") or {}).get(slot) or {}).get("date")
            if a == b:
                continue
            if a and b:
                days = _days(a, b)
                text = "%s %s → %s (%s%d days)" % (label, fmt(a), fmt(b), "+" if days > 0 else "", days)
                if since and b < since and days < -60:
                    # Moved more than two months back, to before the plan was built:
                    # far more likely a typo in Jira than a real change.
                    add("DATE", VERIFY, key, cap["name"], text, "Jira")
                elif abs(days) < MIN_DATE_MOVE_DAYS:
                    add("DATE", MINOR, key, cap["name"], text, "Jira")
                else:
                    add("SLIPPED" if days > 0 else "PULLED IN", CRITICAL, key, cap["name"], text, "Jira")
            elif a:
                tent = ((cap.get("tentative") or {}).get(slot) or {}).get("date")
                if tent:
                    add("UNCONFIRMED", CRITICAL, key, cap["name"], "%s %s is now tentative in Jira" % (label, fmt(a)), "Jira")
                else:
                    add("DATE REMOVED", CRITICAL, key, cap["name"], "%s %s was removed in Jira" % (label, fmt(a)), "Jira")
            else:
                add("DATED", CRITICAL, key, cap["name"], "%s set to %s" % (label, fmt(b)), "Jira")
        if old.get("status") != cap.get("status"):
            text = "%s → %s" % (old.get("status"), cap.get("status"))
            if cap.get("status") in DONE_STATUSES:
                add("RELEASED", CRITICAL, key, cap["name"], text, "Jira")
            elif cap.get("status") == "On Hold":
                add("ON HOLD", CRITICAL, key, cap["name"], text, "Jira")
            else:
                add("STATUS", MINOR, key, cap["name"], text, "Jira")

    if "asks" in baseline:
        old_asks = {_ask_id(a): a for a in (baseline.get("asks") or {}).get("inbound", [])}
        new_asks = {_ask_id(a): a for a in (current.get("asks") or {}).get("inbound", [])}
        grouped = {}

        def ask_change(ask, kind, grade, text):
            name = "%s · %s" % (ask.get("asking_pillar"), short_ask(ask.get("ask")))
            if kind == "COMMITTED":
                # New commitments are one line per asking pillar: the slide says
                # what we took on and by when, not each ticket's history.
                group = (kind, grade, ask.get("asking_pillar"), None, None)
                entry = grouped.setdefault(group, {"keys": [], "names": [], "needs": [], "l2s": [],
                                                   "group_name": ask.get("asking_pillar")})
                entry["keys"].append(_ask_id(ask))
                entry["names"].append(name)
                entry["needs"].append(ask.get("need_by"))
                if ask.get("l2_name") and ask["l2_name"] not in entry["l2s"]:
                    entry["l2s"].append(ask["l2_name"])
                return
            group = (kind, grade, ask.get("asking_pillar"), ask.get("l2_key"), text)
            entry = grouped.setdefault(group, {"keys": [], "names": [], "group_name": "%s · %s" % (
                ask.get("asking_pillar"), ask.get("l2_name") or ask.get("l2_key") or "asks")})
            entry["keys"].append(_ask_id(ask))
            entry["names"].append(name)

        committed = lambda a: (a or {}).get("status") == "Committed"
        for key, ask in new_asks.items():
            old = old_asks.get(key)
            need = ", need-by %s" % fmt(ask["need_by"]) if ask.get("need_by") else ", no need-by date"
            if old is None:
                if committed(ask):
                    ask_change(ask, "COMMITTED", CRITICAL, "New committed ask%s" % need)
                else:
                    ask_change(ask, "ASK", MINOR, "New ask, %s" % ask.get("status"))
                continue
            if committed(ask) and not committed(old):
                ask_change(ask, "COMMITTED", CRITICAL, "%s → Committed%s" % (old.get("status"), need))
            elif committed(old) and not committed(ask):
                ask_change(ask, "DROPPED", CRITICAL, "Committed → %s" % ask.get("status"))
            elif old.get("status") != ask.get("status"):
                ask_change(ask, "ASK", MINOR, "%s → %s" % (old.get("status"), ask.get("status")))
            if committed(ask) and committed(old) and old.get("need_by") != ask.get("need_by"):
                a, b = old.get("need_by"), ask.get("need_by")
                big = not (a and b) or abs(_days(a, b)) >= MIN_DATE_MOVE_DAYS
                ask_change(ask, "NEED-BY MOVED", CRITICAL if big else MINOR, "Need-by %s → %s" % (fmt(a), fmt(b)))
        for key, ask in old_asks.items():
            if key not in new_asks:
                if committed(ask):
                    ask_change(ask, "DROPPED", CRITICAL, "Committed ask is no longer in the asks list")
                else:
                    ask_change(ask, "ASK", MINOR, "No longer in the asks list")
        for (kind, grade, pillar, _, text), entry in grouped.items():
            if kind == "COMMITTED":
                dated = sorted(d for d in entry["needs"] if d)
                undated = len(entry["needs"]) - len(dated)
                when = ("need-by %s" % fmt(dated[0]) if dated[0] == dated[-1]
                        else "need-by %s – %s" % (fmt(dated[0]), fmt(dated[-1]))) if dated else "no need-by dates"
                text = "Now committed, %s%s" % (when, "; %d undated" % undated if dated and undated else "")
                if len(entry["names"]) > 1:
                    entry["group_name"] = "%s · %d asks for %s" % (pillar, len(entry["names"]), ", ".join(entry["l2s"]))
            name = entry["names"][0] if len(entry["names"]) == 1 else entry["group_name"]
            add(kind, grade, " · ".join(entry["keys"]), name, text, "Asks list")
    return _sorted(changes)


def _sorted(changes):
    order = {k: i for i, k in enumerate(KIND_ORDER)}
    return sorted(changes, key=lambda c: (order.get(c["kind"], len(order)), c["key"]))


def manual_changes(notes, warn):
    """Change lines the user stated. Each needs a source (`by` or `source`) or it
    is not verified and stays off the slide."""
    out = []
    for c in notes.get("changes", []):
        source = c.get("source") or ", ".join(x for x in (c.get("by"), c.get("on")) if x)
        if not source:
            warn("change %r has no source (`by` or `source`) — left off the slide" % c.get("text"))
            continue
        out.append({"kind": c.get("kind", "NOTE"), "grade": CRITICAL, "key": c.get("key", ""), "name": c.get("name", ""),
                    "text": c.get("text", ""), "source": source})
    return out


def build(data, raw, baseline=None, notes=None, today=None, warn=None, catalog=None):
    warn = warn or (lambda message: None)
    catalog = catalog or load_catalog()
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
    used = set()
    unfetched = []
    for init in out.get("initiatives", []):
        for cap in init.get("capabilities", []):
            issue = issues.get(cap["key"]) or {}
            if issue and "labels" not in (issue.get("fields") or {}):
                unfetched.append(cap["key"])
            cap["solutions"], unknown = solutions_of(issue.get("fields"), catalog)
            if unknown:
                warn("%s has %s, not in solutions_catalog.json — refresh the catalog (reference.md#solutions)"
                     % (cap["key"], ", ".join(unknown)))
            used.update(cap["solutions"])
            cap["tentative"] = tentative_milestones(issue, cap.get("milestones") or {}, year) if issue else {}
        init["solutions"] = rollup_solutions(init.get("capabilities", []), catalog)
    # Fetched without `labels` is not the same as untagged: say which it is.
    out["labels_unfetched"] = unfetched
    out["solution_catalog"] = {
        "groups": catalog["groups"],
        "solutions": {s["id"]: {"name": s["name"], "group": s["group"]} for s in catalog["solutions"] if s["id"] in used},
    }
    notes = notes or {}
    out["notes"] = notes.get("notes", [])
    out["today"] = today.isoformat()
    out["changes"] = None
    manual = manual_changes(notes, warn)
    if baseline is not None:
        out["changes"] = diff(baseline, out, year) + manual
        out["baseline_generated"] = baseline.get("generated")
    elif manual:
        out["changes"] = manual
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
            warn=lambda message: print("warning: %s" % message, file=sys.stderr),
        )
    except ValueError as err:
        print("error: %s" % err, file=sys.stderr)
        return 2
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    caps = [c for i in out["initiatives"] for c in i["capabilities"]]
    unfetched = set(out["labels_unfetched"])
    untagged = [c["key"] for c in caps if not c["solutions"] and c["key"] not in unfetched]
    tentative = ["%s %s" % (c["key"], "/".join(MILESTONE_LABEL[s] for s in c["tentative"])) for c in caps if c["tentative"]]
    tagged = len([c for c in caps if c["solutions"]])
    print("roadmap: %d capabilities, %d tagged with Solutions" % (len(caps), tagged), file=sys.stderr)
    if unfetched:
        print("warning: %s were fetched without `labels`, so their Solutions are unknown — re-fetch them with "
              "`labels` (Step 1) before trusting the pills" % ", ".join(sorted(unfetched)), file=sys.stderr)
    if untagged:
        print("warning: no Solutions on %s — their owners tag them in the Initiative Dashboard (Details drawer → "
              "Solutions) or add `solution-<id>` labels in Jira" % ", ".join(untagged), file=sys.stderr)
    if caps and not tagged and not unfetched:
        print("note: no capability is tagged yet, so the deck shows no Solutions — tell the user before sharing it",
              file=sys.stderr)
    if tentative:
        print("tentative dates (drawn dashed): %s" % ", ".join(tentative), file=sys.stderr)
    if out["changes"] is not None:
        graded = lambda g: [c for c in out["changes"] if c["grade"] == g]
        print("changes since the plan: %d critical (on the slide), %d minor (speaker notes)"
              % (len(graded("critical")), len(graded("minor"))), file=sys.stderr)
        for c in graded("verify"):
            print("verify: %s %s — %s; left off the slide until confirmed in Jira" % (c["key"], c["name"], c["text"]), file=sys.stderr)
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
