#!/usr/bin/env python3
"""Enrich a pillar-proposed-roadmap `pillar_data.json` into `roadmap_data.json`.

Adds what the final roadmap needs and the plan parse does not keep:

- `solutions` on every L2: the GTM Solutions it drives toward, read from its
  `solution-<id>` Jira labels (set from the Initiative Dashboard) against
  `solutions_catalog.json`. Each L1 gets the rollup of its L2s', most-used first.
- `tentative` milestones: a C0/EAP/GA heading the plan parse could not read as a
  firm date but that names one ("12/15/26 (tentative ...)"). Drawn dashed.
- `notes`: leadership calls recorded outside Jira (optional notes file).
- `change_candidates`: what may have changed since the plan date (`--since`),
  each with its evidence. Anchored on the P&T asks sheet: its plan-date version
  (`--plan-asks`, from a Version history copy) against today's. Plus L2s Jira
  says were created or resolved since, and a field diff against the plan run's
  file when one is supplied (`--baseline`). Graded critical / minor / verify as
  a suggestion only.
- `changes`: only what the user confirmed, from the notes file: candidate ids
  and their own sourced lines. Nothing reaches the "What changed" slide
  unconfirmed, and with nothing confirmed there is no slide.

Usage:
  python3 build_roadmap.py pillar_data.json jira_raw.json roadmap_data.json \\
      [--since YYYY-MM-DD] [--plan-asks plan_asks.json] [--baseline plan_pillar_data.json] \\
      [--notes roadmap_notes.json] \\
      [--today YYYY-MM-DD]
"""
import argparse
import datetime
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN_SCRIPTS = os.path.join(HERE, "..", "..", "pillar-proposed-roadmap", "scripts")
sys.path.insert(0, os.path.abspath(PLAN_SCRIPTS))
try:
    import parse_jira  # noqa: E402  (sibling skill; see SKILL.md Prerequisites)
except ModuleNotFoundError as exc:
    raise SystemExit(
        "build_roadmap.py: cannot import parse_jira from %s (%s). Install pillar-proposed-roadmap "
        "next to pillar-final-roadmap (same repo, sibling folder); see SKILL.md Prerequisites."
        % (os.path.abspath(PLAN_SCRIPTS), exc))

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


DONE_STATUSES = ("Done", "Closed")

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


def released_capabilities(data, raw, today):
    """Done/Closed L2s with a milestone between the quarter start and today, rebuilt
    from jira_raw.json. A milestone still ahead means the ticket was closed, not shipped.

    The plan parse leaves these out (they are not eligible for a plan), but a final
    roadmap shows what shipped this quarter, as a released marker.
    """
    year, q, start = quarter_start_of(data)
    start_iso = start.isoformat()
    excluded = {c["key"] for c in (data.get("excluded") or {}).get("capabilities_by_status", [])
                if c.get("status") in DONE_STATUSES}
    # An L2 the user left out (jira_raw.json `exclude`) stays out, shipped or not.
    left_out = {e.get("key") for e in raw.get("exclude") or []}
    out = {}
    for init in raw.get("initiatives", []):
        for issue in init.get("capabilities", []):
            if issue.get("key") not in excluded or issue.get("key") in left_out:
                continue
            cap = parse_jira.build_capability(issue, (year, q), [])
            dates = [(cap["milestones"].get(s) or {}).get("date") for s in MILESTONES]
            if any(d and start_iso <= d <= today.isoformat() for d in dates):
                out.setdefault(init.get("key"), []).append(cap)
    return out


def attach_released(out, released, raw, year, q):
    """Put released L2s back onto their L1s, rebuilding a dropped Done/Closed L1
    when the plan parse removed it (no remaining eligible L2s). Without this,
    shipped work under a completed initiative vanishes and a baseline diff
    reports those L2s as REMOVED instead of RELEASED.
    """
    by_key = {init["key"]: init for init in out.get("initiatives", [])}
    next_color = max((init.get("color") if isinstance(init.get("color"), int) else -1
                      for init in out.get("initiatives", [])), default=-1) + 1
    for init_key, caps in released.items():
        if not caps:
            continue
        if init_key in by_key:
            by_key[init_key]["capabilities"].extend(caps)
            continue
        issue = next((i for i in raw.get("initiatives", []) if i.get("key") == init_key), None)
        if issue:
            owned = parse_jira._owned(issue, out.get("label"), [])
            rebuilt = parse_jira.build_initiative(
                issue, caps, (year, q), [], next_color, owned=owned)
            next_color += 1
        else:
            rebuilt = {
                "key": init_key or "RELEASED",
                "url": (parse_jira.BROWSE_BASE + init_key) if init_key else "",
                "name": init_key or "Released this quarter",
                "status": "Done",
                "color": next_color,
                "owned": True,
                "vision": None,
                "vision_raw": None,
                "capabilities": caps,
            }
            next_color += 1
        out.setdefault("initiatives", []).append(rebuilt)
        by_key[rebuilt["key"]] = rebuilt


def _fmt(iso, year):
    if not iso:
        return "not set"
    d = datetime.date.fromisoformat(iso)
    return "%s %d%s" % (parse_jira.MONTH_ABBR[d.month - 1], d.day, "" if d.year == year else ", %d" % d.year)


def capabilities(data):
    return {c["key"]: (i, c) for i in data.get("initiatives", []) for c in i.get("capabilities", [])}


def _ask_id(ask):
    """Identity for matching an ask across two versions of the sheet: its ticket,
    or else who asked, for which L2, and what. Never the row: rows move."""
    if ask.get("key"):
        return ask["key"]
    text = " ".join(str(ask.get("ask") or "").lower().split())[:80]
    return "%s|%s|%s" % (ask.get("asking_pillar") or "", str(ask.get("l2_key") or "").upper(), text)


def _ask_label(ask):
    """How an ask is named on the slide: its ticket, else its L2, else its row."""
    return ask.get("key") or ask.get("l2_key") or "row %s" % ask.get("row")


# What the What changed slide is for: only changes leadership acts on, each
# traceable to a source. Everything else is `minor` (speaker notes), and a change
# that looks like a data error is `verify` (left off the slide and reported).
CRITICAL, MINOR, VERIFY = "critical", "minor", "verify"
# Slide order: risks first, then good news.
KIND_ORDER = [
    "REMOVED", "SLIPPED", "DATE REMOVED", "UNCONFIRMED", "DROPPED", "NEED-BY MOVED", "ON HOLD", "ASK",
    "ADDED", "COMMITTED", "DATED", "PULLED IN", "RELEASED", "STATUS", "UPDATE",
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
        for direction in ("inbound", "outbound"):
            changes += ask_diff(baseline.get("asks"), current.get("asks"), year, "Asks list", direction)
    return _sorted(changes)


def ask_diff(old, new, year, source, direction="inbound"):
    """Ask changes between two asks blocks, graded like the roadmap diff:
    `inbound` is what other pillars need from us, `outbound` what we need from
    them. New commitments are one line per pillar."""
    fmt = lambda iso: _fmt(iso, year)
    changes = []
    old_asks = {_ask_id(a): a for a in (old or {}).get(direction, [])}
    new_asks = {_ask_id(a): a for a in (new or {}).get(direction, [])}
    # Who the ask is with: the asking pillar, or for our own asks the pillar we asked.
    party = (lambda a: a.get("asking_pillar")) if direction == "inbound" else (
        lambda a: "We need from %s" % a.get("dependent_pillar"))
    grouped = {}

    def ask_change(ask, kind, grade, text):
        name = "%s · %s" % (party(ask), short_ask(ask.get("ask")))
        if kind == "COMMITTED":
            # New commitments are one line per asking pillar: the slide says
            # what we took on and by when, not each ticket's history.
            group = (kind, grade, party(ask), None, None)
            entry = grouped.setdefault(group, {"keys": [], "names": [], "needs": [], "l2s": [], "texts": [],
                                               "group_name": party(ask)})
            entry["texts"].append(text)
            entry["keys"].append(_ask_label(ask))
            entry["names"].append(name)
            entry["needs"].append(ask.get("need_by"))
            if ask.get("l2_name") and ask["l2_name"] not in entry["l2s"]:
                entry["l2s"].append(ask["l2_name"])
            return
        group = (kind, grade, party(ask), ask.get("l2_key"), text)
        entry = grouped.setdefault(group, {"keys": [], "names": [], "group_name": "%s · %s" % (
            party(ask), ask.get("l2_name") or ask.get("l2_key") or "asks")})
        entry["keys"].append(_ask_label(ask))
        entry["names"].append(name)

    committed = lambda a: (a or {}).get("status") in COMMITTED_STATUSES
    for key, ask in new_asks.items():
        prev = old_asks.get(key)
        need = ", need-by %s" % fmt(ask["need_by"]) if ask.get("need_by") else ", no need-by date"
        if prev is None:
            if committed(ask):
                ask_change(ask, "COMMITTED", CRITICAL, "New committed ask%s" % need)
            else:
                ask_change(ask, "ASK", MINOR, "New ask, %s" % ask.get("status"))
            continue
        if committed(ask) and not committed(prev):
            ask_change(ask, "COMMITTED", CRITICAL, "%s → Committed%s" % (prev.get("status"), need))
        elif committed(prev) and not committed(ask):
            ask_change(ask, "DROPPED", CRITICAL, "Committed → %s" % ask.get("status"))
        elif prev.get("status") != ask.get("status"):
            ask_change(ask, "ASK", MINOR, "%s → %s" % (prev.get("status"), ask.get("status")))
        if committed(ask) and committed(prev) and prev.get("need_by") != ask.get("need_by"):
            a, b = prev.get("need_by"), ask.get("need_by")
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
            if len(entry["texts"]) == 1:
                text = entry["texts"][0]  # one ask: say what it moved from
            if len(entry["names"]) > 1:
                entry["group_name"] = "%s · %d asks for %s" % (pillar, len(entry["names"]), ", ".join(entry["l2s"]))
        name = entry["names"][0] if len(entry["names"]) == 1 else entry["group_name"]
        changes.append({"kind": kind, "grade": grade, "key": " · ".join(entry["keys"]), "name": name,
                        "text": text, "source": source})
    return changes


def _iso_day(value):
    """YYYY-MM-DD from a Jira timestamp or date, or None."""
    text = str(value or "")[:10]
    try:
        return datetime.date.fromisoformat(text).isoformat()
    except ValueError:
        return None


# The asks list re-confirms a Committed ask as "Previously Committed": still planned.
COMMITTED_STATUSES = ("Committed", "Previously Committed")


def _candidate_id(kind, key, extra=""):
    return "-".join(x for x in (kind.lower().replace(" ", "-"), str(key or "").lower(), extra) if x)


def jira_candidates(current, issues, since, year):
    """Capabilities Jira says were created or resolved on or after `since`.
    Status moves and Status Updates are left to the owners: too granular here."""
    fmt = lambda iso: _fmt(iso, year)
    out = []
    seen = set()
    for init in current.get("initiatives", []):
        for cap in init.get("capabilities", []):
            key = cap.get("key")
            if not key or key in seen:
                continue
            seen.add(key)
            fields = (issues.get(key) or {}).get("fields") or {}
            name = cap.get("name") or fields.get("summary") or key
            status = cap.get("status") or ((fields.get("status") or {}).get("name"))

            def add(kind, text, evidence):
                out.append({"id": _candidate_id(kind, key), "kind": kind, "grade": CRITICAL, "key": key,
                            "name": name, "text": text, "source": evidence})

            created = _iso_day(fields.get("created"))
            if created and created >= since:
                add("ADDED", "New capability under %s" % init["name"], "Jira: created %s" % fmt(created))
            resolved = _iso_day(fields.get("resolutiondate"))
            if resolved and resolved >= since:
                add("RELEASED", "%s on %s" % (status, fmt(resolved)), "Jira: resolved %s" % fmt(resolved))
    return out


def ask_candidates(current, since, year, today):
    """Without the plan-date copy of the asks sheet: asks needed this quarter that
    look at risk today, for the user to judge. Today's state, not detected changes."""
    fmt = lambda iso: _fmt(iso, year)
    q_end = parse_jira.quarter_end(*parse_jira.parse_quarter(current.get("quarter")))
    out = []
    for ask in (current.get("asks") or {}).get("inbound", []):
        need = ask.get("need_by")
        if not need or need > q_end.isoformat():
            continue
        status = ask.get("status") or ""
        name = "%s · %s" % (ask.get("asking_pillar"), short_ask(ask.get("ask")))
        key = ask.get("key") or "row %s" % ask.get("row")
        if status not in COMMITTED_STATUSES:
            out.append({"id": _candidate_id("ask", key), "kind": "ASK", "grade": MINOR,
                        "key": key, "name": name,
                        "text": "Still %s, needed by %s" % (status or "untriaged", fmt(need)),
                        "source": "P&T asks list (today)"})
        elif need < today.isoformat():
            out.append({"id": _candidate_id("ask", key), "kind": "ASK", "grade": CRITICAL, "key": key, "name": name,
                        "text": "Committed, need-by %s has passed" % fmt(need), "source": "P&T asks list (today)"})
    return out


def confirmed_changes(notes, candidates, warn):
    """The changes the user confirmed: candidate ids (kept with their evidence)
    and their own lines, which need a source (`by` or `source`)."""
    by_id = {c["id"]: c for c in candidates}
    out = []
    for c in notes.get("changes", []):
        if c.get("candidate"):
            cand = by_id.get(c["candidate"])
            if not cand:
                warn("confirmed change %r is not a candidate in this run — left off the slide" % c["candidate"])
                continue
            picked = dict(cand)
            if c.get("text"):
                picked["text"] = c["text"]
            out.append(picked)
            continue
        source = c.get("source") or ", ".join(x for x in (c.get("by"), c.get("on")) if x)
        if not source:
            warn("change %r has no source (`by` or `source`) — left off the slide" % c.get("text"))
            continue
        out.append({"id": "", "kind": c.get("kind", "NOTE"), "grade": CRITICAL, "key": c.get("key", ""),
                    "name": c.get("name", ""), "text": c.get("text", ""), "source": source})
    return out


def _sorted(changes):
    order = {k: i for i, k in enumerate(KIND_ORDER)}
    return sorted(changes, key=lambda c: (order.get(c["kind"], len(order)), c["key"]))


def build(data, raw, baseline=None, notes=None, today=None, warn=None, catalog=None, since=None, plan_asks=None):
    warn = warn or (lambda message: None)
    catalog = with_platform(catalog or load_catalog())
    if baseline is not None:
        for field in ("pillar", "quarter"):
            if baseline.get(field) != data.get(field):
                raise ValueError("baseline %s is %r, this run is %r: use the plan run for the same pillar and quarter"
                                 % (field, baseline.get(field), data.get(field)))
    out = json.loads(json.dumps(data))
    issues = raw_issues(raw)
    year, q, quarter_start = quarter_start_of(out)
    today = today or datetime.date.today()
    released = released_capabilities(data, raw, today)
    attach_released(out, released, raw, year, q)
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
    notes = notes or {}
    out["notes"] = notes.get("notes", [])
    out["today"] = today.isoformat()
    # What changed is proposed, then confirmed: candidates carry their evidence,
    # and only the ids and lines the user confirmed (notes `changes`) are drawn.
    since = since or (str(baseline.get("generated") or "")[:10] if baseline is not None else None)
    candidates = []
    if since:
        candidates += jira_candidates(out, issues, since, year)
        if plan_asks is not None:
            # The asks sheet as it was on the plan date (a Version history copy),
            # against today's: the change list the slide is anchored on.
            source = "Asks list, %s version vs today" % _fmt(since, year)
            for direction in ("inbound", "outbound"):
                for c in ask_diff((plan_asks or {}).get("asks"), out.get("asks"), year, source, direction):
                    candidates.append(dict(c, id=_candidate_id(c["kind"], c["key"], "asks")))
        else:
            candidates += ask_candidates(out, since, year, today)
    if baseline is not None:
        snapshot = "plan snapshot %s" % _fmt(str(baseline.get("generated") or "")[:10], year)
        for c in diff(baseline, out, year):
            if c["source"] == "Asks list" and plan_asks is not None:
                continue
            extra = "asks" if c["source"] == "Asks list" else ""
            candidates.append(dict(c, id=_candidate_id(c["kind"], c["key"], extra),
                                   source=snapshot if c["source"] == "Jira" else "%s vs %s" % (c["source"], snapshot)))
    # The same ADDED/RELEASED found by Jira dates and by the plan snapshot is one
    # change with both sources, not two lines to confirm. Other repeats are numbered.
    merged, seen, ids = [], {}, {}
    for c in candidates:
        first = seen.get(c["id"])
        if first is not None and c["kind"] in ("ADDED", "RELEASED"):
            if c["source"] not in first["source"].split(" + "):
                first["source"] += " + " + c["source"]
            continue
        seen[c["id"]] = c
        n = ids[c["id"]] = ids.get(c["id"], 0) + 1
        if n > 1:
            c["id"] = "%s-%d" % (c["id"], n)
        merged.append(c)
    candidates = merged
    out["change_candidates"] = _sorted(candidates)
    out["changes_since"] = since
    changes = confirmed_changes(notes, candidates, warn)
    out["changes"] = _sorted(changes) if changes else None
    return out


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("pillar_data")
    p.add_argument("jira_raw")
    p.add_argument("out")
    p.add_argument("--since", help="YYYY-MM-DD the plan was reviewed: candidate changes start here")
    p.add_argument("--plan-asks", help="parse_asks.py output for the asks sheet as it was on the plan date")
    p.add_argument("--baseline", help="pillar_data.json saved by the plan run, for a field-by-field diff")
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
            since=datetime.date.fromisoformat(a.since).isoformat() if a.since else None,
            plan_asks=load(a.plan_asks) if a.plan_asks else None,
        )
    except ValueError as err:
        print("error: %s" % err, file=sys.stderr)
        return 2
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    caps = [c for i in out["initiatives"] for c in i["capabilities"]]
    unfetched = set(out["labels_unfetched"])
    platform = [c["key"] for c in caps if PLATFORM["id"] in c["solutions"]]
    untagged = [c["key"] for c in caps if not c["solutions"] and c["key"] not in unfetched]
    tentative = ["%s %s" % (c["key"], "/".join(MILESTONE_LABEL[s] for s in c["tentative"])) for c in caps if c["tentative"]]
    tagged = len([c for c in caps if c["solutions"]])
    print("roadmap: %d capabilities, %d tagged with Solutions (%d Platform)" % (len(caps), tagged, len(platform)),
          file=sys.stderr)
    if unfetched:
        print("warning: %s were fetched without `labels`, so their Solutions are unknown — re-fetch them with "
              "`labels` (Step 1) before trusting the pills" % ", ".join(sorted(unfetched)), file=sys.stderr)
    if untagged:
        print("warning: no Solutions on %s — ask the user about each, then their owners set them in the Initiative "
              "Dashboard (Details drawer → Solutions): serves all or most Solutions (about 80%% or more)? Platform "
              "(`solution-platform`). Built mainly for one or two Solutions, even as platform work? Those. "
              "Never tick every Solution to mean \"all\"" % ", ".join(untagged), file=sys.stderr)
    if caps and not tagged and not unfetched:
        print("note: no capability is tagged yet, so the deck shows no Solutions — tell the user before sharing it",
              file=sys.stderr)
    if tentative:
        print("tentative dates (drawn dashed): %s" % ", ".join(tentative), file=sys.stderr)
    cands = out["change_candidates"]
    if out["changes_since"]:
        print("change candidates since %s: %d (confirm with the user, Step 4b)" % (out["changes_since"], len(cands)),
              file=sys.stderr)
        for c in cands:
            print("candidate %s [%s%s] %s %s — %s (%s)" % (c["id"], c["grade"], " ⚠ verify" if c["grade"] == VERIFY else "",
                                                       c["kind"], c["key"], c["text"], c["source"]), file=sys.stderr)
        if a.since and not a.plan_asks:
            print("note: no --plan-asks, so ask candidates are today's state only — ask the user for a Version "
                  "history copy of the asks sheet from %s (Step 4b)" % out["changes_since"], file=sys.stderr)
    else:
        print("note: no --since date, so no change candidates; ask the user for the plan date (Step 4b)", file=sys.stderr)
    if out["changes"]:
        print("What changed slide: %d confirmed change(s)" % len(out["changes"]), file=sys.stderr)
    else:
        print("What changed slide: none confirmed, so no slide", file=sys.stderr)
    released = [c["key"] for c in caps if c.get("status") in DONE_STATUSES]
    if released:
        print("released this quarter (drawn with a check): %s" % ", ".join(released), file=sys.stderr)
    if a.baseline and "asks" not in load(a.baseline):
        print("note: the plan snapshot has no asks block, so ask changes come from today's sheet only", file=sys.stderr)
    asks = out.get("asks") or {}
    known = {c["key"] for c in caps} | {x.get("key") for x in asks.get("inbound", []) + asks.get("outbound", [])}
    for n in out["notes"]:
        if n.get("key") not in known:
            print("warning: note for %s matches no capability or ask — not drawn" % n.get("key"), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
