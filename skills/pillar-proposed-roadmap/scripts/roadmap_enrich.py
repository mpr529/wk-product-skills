"""Roadmap enrichment shared by pillar-proposed-roadmap and pillar-final-roadmap.

Adds what the dated roadmap rows need and the plan parse does not keep:

- `solutions` on every L2: the GTM Solutions it drives toward, read from its
  `solution-<id>` Jira labels (set from the Initiative Dashboard) against
  `solutions_catalog.json`. Each L1 gets the rollup of its L2s', most-used first.
- `group`: the L2's Capability Group, read from its description.
- `tentative` milestones: a C0/EAP/GA heading the plan parse could not read as a
  firm date but that names one ("12/15/26 (tentative ...)"). Drawn dashed.
"""
import datetime
import json
import os
import re

import parse_jira

HERE = os.path.dirname(os.path.abspath(__file__))

SOLUTION_LABEL_PREFIX = "solution-"
CATALOG_PATH = os.path.join(HERE, "solutions_catalog.json")
# An L2 tagged this widely is usually being tagged to mean "all Solutions".
BROAD_TAGS = 4
# Platform (`solution-platform`): work that serves all or most Solutions. The
# dashboard offers it above the catalog; it is not a Bookings Category.
PLATFORM = {"id": "platform", "name": "Platform", "group": "Platform"}
MILESTONES = ("c0", "eap", "ga")
MILESTONE_LABEL = {"c0": "C0", "eap": "EAP", "ga": "GA"}

# Two-digit-year US dates and "Mon D" forms. The plan parse rejects these on
# purpose (a two-digit year is ambiguous), so the roadmap only ever draws them as
# tentative, never as a firm date.
LOOSE_US_RE = re.compile(r"^\s*(\d{1,2})/(\d{1,2})/(\d{2})(?!\d)")
MONTH_NAME_RE = re.compile(r"^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})(?!\d)(?:,?\s*(\d{4}))?")
# "Nov 2026": a month with no day. Drawn on the month's last day (a "by" date).
MONTH_YEAR_RE = re.compile(r"^\s*([A-Za-z]{3,9})\.?,?\s+(\d{4})(?!\d)")
# Words after a date that hedge it ("12/15/2026 (tentative, pending legal)").
DATE_TOKEN_RE = re.compile(
    r"\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{2,4}|[A-Za-z]{3,9}\.?\s+\d{1,2}(?!\d)(?:,?\s*\d{4})?|[A-Za-z]{3,9}\.?,?\s+\d{4}|Q[1-4]\s*\d{4}|\d{4}\s*Q[1-4]", re.I)
HEDGE_RE = re.compile(r"\b(?:tentative|target|tbc|estimate[d]?|approx\w*|pending|subject to)\b|\?", re.I)

MONTHS = {m.lower(): i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}


def load_catalog(path=CATALOG_PATH):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def with_platform(catalog):
    """The catalog with Platform first, outside every Solution Group."""
    if any(s["id"] == PLATFORM["id"] for s in catalog["solutions"]):
        return catalog
    return dict(catalog, solutions=[PLATFORM] + catalog["solutions"])


def solutions_of(fields, catalog):
    """(catalog ids in catalog order, solution-* labels the catalog does not know).

    A label from the dashboard's older, finer list counts as the category that
    covers it (`aliases`), as it does in the dashboard."""
    order = {s["id"]: i for i, s in enumerate(catalog["solutions"])}
    aliases = catalog.get("aliases") or {}
    ids, unknown = [], []
    for label in (fields or {}).get("labels") or []:
        label = str(label).strip()
        if not label.lower().startswith(SOLUTION_LABEL_PREFIX):
            continue
        sid = label[len(SOLUTION_LABEL_PREFIX):].lower()
        sid = sid if sid in order else aliases.get(sid, sid)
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


def loose_date(text, default_year, quarter_start=None):
    """A date read leniently from heading text, or None.

    Yearless month names ("Jan 15", "Nov 20 target") use `default_year`. When
    that lands before `quarter_start` (e.g. "January 15" on a Q4 deck), bump to
    the next year so the marker sits in the +1-month / Later window instead of
    being dropped as history.
    """
    m = LOOSE_US_RE.match(text or "")
    if m:
        month, day, yy = (int(x) for x in m.groups())
        try:
            return datetime.date(2000 + yy, month, day)
        except ValueError:
            return None
    m = MONTH_YEAR_RE.match(text or "")
    if m and m.group(1)[:3].lower() in MONTHS:
        month, year = MONTHS[m.group(1)[:3].lower()], int(m.group(2))
        try:
            return datetime.date(year + (month == 12), month % 12 + 1, 1) - datetime.timedelta(days=1)
        except ValueError:
            return None
    m = MONTH_NAME_RE.match(text or "")
    if m and m.group(1)[:3].lower() in MONTHS:
        month = MONTHS[m.group(1)[:3].lower()]
        day = int(m.group(2))
        has_year = bool(m.group(3))
        year = int(m.group(3) or default_year)
        try:
            found = datetime.date(year, month, day)
        except ValueError:
            return None
        if not has_year and quarter_start and found < quarter_start:
            try:
                return datetime.date(year + 1, month, day)
            except ValueError:
                return None
        return found
    return None


def raw_issues(raw):
    """key -> issue for every L1 and L2 in jira_raw.json."""
    out = {}
    for init in raw.get("initiatives", []):
        out[init.get("key")] = init
        for cap in init.get("capabilities", []):
            out[cap.get("key")] = cap
    return out


def tentative_milestones(issue, slots, year, quarter_start=None):
    """Milestones with no firm date whose heading still names one."""
    _, sections = parse_jira.split_sections(parse_jira._description_of(issue))
    names = {"c0": parse_jira.C0_NAMES, "eap": parse_jira.EAP_NAMES, "ga": parse_jira.GA_NAMES}
    out = {}
    for slot in MILESTONES:
        firm = (slots.get(slot) or {}).get("date")
        text = parse_jira.pick(sections, names[slot]) or ""
        if firm:
            # The plan parse reads "12/15/2026 (tentative, pending legal)" as a firm
            # date and drops the hedge: keep the date, but draw it as tentative.
            line = text.splitlines()[0] if text else ""
            if HEDGE_RE.search(DATE_TOKEN_RE.sub("", line, count=1)):
                out[slot] = {"date": firm, "text": text.strip()[:80], "hedged": True}
            continue
        found = loose_date(text.splitlines()[0] if text else "", year, quarter_start)
        if found:
            out[slot] = {"date": found.isoformat(), "text": text.strip()[:80]}
    return out



# Capability Group: an optional short name shared by L2s that build on each
# other, read from the description the way the Initiative Dashboard reads it
# (first line of the `Capability Group` section, bullet and trailing
# punctuation stripped, case-insensitive match, placeholders mean no group).
GROUP_MAX_LENGTH = 60
GROUP_SENTINELS = {"n/a", "na", "none", "not applicable", "tbd", "tba", "unknown", "-", "\u2013", "\u2014", "?"}


def capability_group(issue):
    """{"label", "key"} for the L2's Capability Group, or None when it has none."""
    if not issue:
        return None
    _, sections = parse_jira.split_sections(parse_jira._description_of(issue))
    body = sections.get(parse_jira.normalize_heading("Capability Group")) or ""
    line = next((l for l in (re.sub(r"\s+", " ", l).strip() for l in body.split("\n")) if l), "")
    bare = re.sub(r"[\s.,;:!]+$", "", re.sub(r"^(?:[\u2022*#\u00b7-]+|\d+[.)])\s+", "", line))
    if not bare or bare.lower() in GROUP_SENTINELS:
        return None
    if bare.startswith("[") and "|" not in bare:
        return None
    return {"label": bare[:GROUP_MAX_LENGTH].strip(), "key": bare.lower()}


def quarter_start_of(data):
    year, q = parse_jira.parse_quarter(data.get("quarter"))
    return year, q, datetime.date(year, (q - 1) * 3 + 1, 1)


def enrich(out, issues, catalog=None, warn=None):
    """Add solutions, group and tentative to every L2 in `out` (in place), each L1's
    solutions rollup, `labels_unfetched` and `solution_catalog`. `issues` maps key
    to its jira_raw.json entry (raw_issues)."""
    warn = warn or (lambda message: None)
    catalog = with_platform(catalog or load_catalog())
    year, _, quarter_start = quarter_start_of(out)
    used = set()
    unfetched = []
    for init in out.get("initiatives", []):
        for cap in init.get("capabilities", []):
            issue = issues.get(cap["key"]) or {}
            if issue and "labels" not in (issue.get("fields") or {}):
                unfetched.append(cap["key"])
            cap["solutions"], unknown = solutions_of(issue.get("fields"), catalog)
            if unknown:
                warn("%s has %s, not in solutions_catalog.json — refresh the catalog (pillar-final-roadmap reference.md#solutions)"
                     % (cap["key"], ", ".join(unknown)))
            used.update(cap["solutions"])
            if PLATFORM["id"] in cap["solutions"] and len(cap["solutions"]) > 1:
                warn("%s has Platform and specific Solutions — Platform is saved on its own; ask its owner which "
                     "it is (both are drawn)" % cap["key"])
            elif len(cap["solutions"]) >= BROAD_TAGS:
                warn("%s is tagged with %d Solutions — if it serves all or most Solutions, its owner picks Platform "
                     "instead; otherwise keep the one or two it is built for" % (cap["key"], len(cap["solutions"])))
            cap["group"] = capability_group(issue)
            cap["tentative"] = (
                tentative_milestones(issue, cap.get("milestones") or {}, year, quarter_start)
                if issue else {})
        init["solutions"] = rollup_solutions(init.get("capabilities", []), catalog)
    # Fetched without `labels` is not the same as untagged: say which it is.
    out["labels_unfetched"] = unfetched
    out["solution_catalog"] = {
        "groups": catalog["groups"],
        "solutions": {s["id"]: {"name": s["name"], "group": s["group"]} for s in catalog["solutions"] if s["id"] in used},
    }
    return out
