#!/usr/bin/env python3
"""Convert jira_raw.json into pillar_data.json for the pillar quarterly plan deck.

Deterministic text processing only — no network, no model judgment. See
../references/jira_field_map.md for the mapping this file implements.
"""

from __future__ import annotations

import datetime
import json
import re
import sys

HEADING_RE = re.compile(r"^h[23]\.[ \t]*(.+?)[ \t]*$", re.MULTILINE)

# Jira inline markup that authors wrap headings in: `h2. *Overview*`,
# `h2. _Scope_`, `h2. +Scope+`, `h2. -Scope-`. Stripped before a heading is used
# as a lookup key so the marked-up and plain forms collapse to the same key.
HEADING_MARKUP = "*_+-"


def normalize_heading(text):
    """Normalize a heading into its lookup key.

    Strips surrounding whitespace, leading/trailing Jira markup characters, and a
    trailing colon, then lowercases. `*Overview*`, `Overview:` and ` Overview `
    all key as `overview`. See ../references/jira_field_map.md "Heading
    normalization".
    """
    key = (text or "").strip()
    while True:
        stripped = key.strip(HEADING_MARKUP).strip()
        if stripped.endswith(":"):
            stripped = stripped[:-1].strip()
        if stripped == key:
            break
        key = stripped
    return key.lower()


def is_placeholder(body):
    """True when a section body is the description template's own instructions.

    Template instructions are bracketed prose, e.g. `[Yes if this ships to
    customers early, otherwise No]`. A real wiki link (`[Label|url]`) and a bare
    bracketed URL (`[https://...]`) are deliberately excluded by the `|` / `http`
    test so neither is ever mistaken for a placeholder.
    """
    text = (body or "").strip()
    return text.startswith("[") and "|" not in text and "http" not in text.lower()


# XML 1.0 forbids every C0 control character except tab, newline and carriage
# return, and pptxgenjs writes text into <a:t> verbatim — it neither strips nor
# escapes them. A single \x0b in a Vision or Scope therefore yields a slide
# whose XML is not well formed, which PowerPoint offers to repair or drops.
# Jira stores these without complaint and text pasted out of Word carries them
# routinely, so they are stripped the moment Jira text enters the pipeline and
# pillar_data.json is clean by construction. generate.js strips again at the
# pptxgenjs boundary, which also covers the Vision and Scope the summarize
# stage writes without passing through here.
XML_FORBIDDEN_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]")


def strip_xml_forbidden(text):
    """Remove characters that cannot appear in well-formed XML.

    Tab, newline and carriage return are kept: they are legal and meaningful.
    """
    if not isinstance(text, str):
        return text
    return XML_FORBIDDEN_RE.sub("", text)


def split_sections(description):
    """Split a Jira description into (preamble, {normalized heading: body})."""
    if not description:
        return "", {}
    text = strip_xml_forbidden(description).replace("\r\n", "\n").replace("\r", "\n")
    matches = list(HEADING_RE.finditer(text))
    if not matches:
        return text.strip(), {}
    preamble = text[: matches[0].start()].strip()
    sections = {}
    for i, match in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        key = normalize_heading(match.group(1))
        body = text[match.end() : end].strip()
        # First occurrence of a heading wins, matching "first hit" lookup semantics.
        sections.setdefault(key, body)
    return preamble, sections


def pick(sections, names, on_placeholder=None):
    """Return the first non-empty section body matching any name, else None.

    A body that `is_placeholder` resolves to nothing: the lookup continues to the
    next name, and `on_placeholder(name, body)` is called if supplied so the
    caller can warn.
    """
    for name in names:
        body = sections.get(normalize_heading(name))
        if not (body and body.strip()):
            continue
        if is_placeholder(body):
            if on_placeholder is not None:
                on_placeholder(name, body.strip())
            continue
        return body.strip()
    return None


def pick_prefixed(sections, prefix, on_placeholder=None):
    """Like `pick`, but matches any heading STARTING with `prefix`.

    For a field whose heading carries a note the template varies -- "North Star
    Metric (through 12/31/2027)". Exact-match `pick` is still the default
    everywhere else: prefix matching is looser, so it is opted into per field
    rather than applied to every lookup. Ties are resolved by the heading's own
    order in the description, the same "first occurrence wins" rule as `pick`.
    """
    key = normalize_heading(prefix)
    for name, body in sections.items():
        if not name.startswith(key):
            continue
        if not (body and body.strip()):
            continue
        if is_placeholder(body):
            if on_placeholder is not None:
                on_placeholder(name, body.strip())
            continue
        return body.strip()
    return None


# SINGLE-NARRATIVE MODEL — DO NOT ADD FALLBACKS HERE.
#
# Workiva/tpm-utility-apps PR #574 removed the `Amplify Overview` section from
# both Jira description templates. Each level now carries exactly one narrative
# section: an L1 Initiative has `h2. Vision` (and no Scope), an L2 Capability
# has `h2. Scope` (and no Vision).
#
# These lookups are deliberately strict — one heading each, no `Amplify
# Overview` / `Overview` / `Customer Outcome` alternates, and no "text before
# the first heading" fallback for an L2. A ticket still carrying only the old
# sections must surface a missing-narrative warning rather than silently borrow
# text from a retired heading: the warning is what drives the ticket to be
# updated to the new template. Re-adding a fallback here hides exactly the
# tickets this is meant to find.
L1_VISION_NAMES = ["Vision"]
L2_SCOPE_NAMES = ["Scope"]
EAP_NAMES = ["EAP Date", "EAP", "EAP (yes/no)"]
GA_NAMES = ["GA Date"]
C0_NAMES = ["Customer Zero Date"]
# Not part of the single-narrative model above: a short LABEL, not prose. The
# section names a set of capabilities that ship together ("NextGen Carbon CA
# Climate"), and the deck draws each group as its own lane under the parent L1.
# Optional by design — roughly half of a pillar's L2s leave it blank, and a
# missing group is a trailing unlabelled lane, not a warning.
CAPABILITY_GROUP_NAMES = ["Capability Group"]

# The L1 BRIEF sections. Not narrative alternates to Vision -- each is its own
# field, shown as its own block on the per-L1 overview slide, exactly as the
# single-narrative note above requires: nothing here is ever read as a Vision,
# and a missing one leaves its block off the slide rather than borrowing text.
L1_PRIORITIES_NAMES = ["Priorities"]
L1_RATIONALE_NAMES = ["Rationale for Initiative"]
L1_PARTNER_NAMES = ["Partner Strategy"]
# The slide's visuals placeholder carries this as a link chip, so whoever fills
# the slide knows which demo to show.
L1_DEMO_NAMES = ["Vision Demo"]
# Matched by PREFIX, not exactly: every Sustainability L1 heads it
# "North Star Metric (through 12/31/2027)", and that window moves each year. The
# prefix is the field; the parenthetical is a note on it.
L1_NORTH_STAR_PREFIX = "North Star Metric"
BETA_NAMES = ["Beta"]


def capability_group(sections, on_placeholder=None):
    """The L2's `h2. Capability Group` label, or None.

    Collapsed to its FIRST non-empty line and stripped of Jira emphasis markup:
    the section is a label, and a ticket that wrote a sentence under it would
    otherwise become a lane name wider than the slide. Truncation to a drawable
    width is the renderer's job, not this one's.
    """
    body = pick(sections, CAPABILITY_GROUP_NAMES, on_placeholder)
    if not body:
        return None
    for line in body.splitlines():
        text = line.strip().strip(HEADING_MARKUP).strip()
        if text:
            return text
    return None


def l1_vision(preamble, sections, on_placeholder=None):
    """The one narrative an L1 Initiative carries: `h2. Vision`, nothing else."""
    return pick(sections, L1_VISION_NAMES, on_placeholder)


def l2_scope(preamble, sections, on_placeholder=None):
    """The one narrative an L2 Capability carries: `h2. Scope`, nothing else."""
    return pick(sections, L2_SCOPE_NAMES, on_placeholder)


MONTH_ABBR = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

QUARTER_RE = re.compile(r"^(?:(\d{4})[ \-_]*Q([1-4])|Q([1-4])[ \-_]*(\d{4}))$", re.I)
ISO_DATE_RE = re.compile(r"\b(\d{4})-(\d{2})-(\d{2})\b")
YEAR_QUARTER_RE = re.compile(r"\b(\d{4})[ \-_]*Q([1-4])\b", re.I)
MONTH_DAY_RE = re.compile(r"^\s*(\d{2})-(\d{2})\s*$")
# US-style dates as TPMO tickets write them, month first: 12/15/2026, 10/19/2026.
# The year must have four digits; MM/DD/YY stays a warning (see
# jira_field_map.md). Text after the date ("(tentative ...)") is dropped from the
# slot and reported, so the date still places the milestone.
US_DATE_RE = re.compile(r"^\s*(\d{1,2})/(\d{1,2})/(\d{4})(?!\d)(.*)$", re.S)
# Month-name dates as the Pillar-to-Pillar Asks list writes them: "Nov 15, 2026",
# "November 15 2026". Unambiguous whatever the locale, so unlike MM/DD/YY it is
# accepted rather than warned.
MONTH_NAME_DATE_RE = re.compile(
    r"^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(?!\d)\s*$", re.I
)
MONTH_NAMES = {}
for _i, _abbr in enumerate(MONTH_ABBR, start=1):
    MONTH_NAMES[_abbr.lower()] = _i
for _i, _full in enumerate(
    (
        "january", "february", "march", "april", "may", "june",
        "july", "august", "september", "october", "november", "december",
    ),
    start=1,
):
    MONTH_NAMES[_full] = _i

NO_DATE_WORDS = {"", "no", "n/a", "na", "none", "tbd", "-", "—"}
YES_WORDS = {"yes", "y"}

DISPLAY_TRIM = 23


def parse_quarter(text):
    """'2026 Q4' | '2026-Q4' | 'Q4 2026' -> (2026, 4). Raises ValueError otherwise."""
    match = QUARTER_RE.match((text or "").strip())
    if not match:
        raise ValueError("Unrecognized quarter: %r (expected e.g. '2026 Q4')" % (text,))
    if match.group(1):
        return int(match.group(1)), int(match.group(2))
    return int(match.group(4)), int(match.group(3))


def quarter_end(year, quarter):
    """Last calendar day of the given quarter, as a date."""
    last_month = quarter * 3
    if last_month == 12:
        return datetime.date(year, 12, 31)
    return datetime.date(year, last_month + 1, 1) - datetime.timedelta(days=1)


def _slot(date=None, display="—", precision=None):
    return {"date": date, "display": display, "precision": precision}


def _display_day(day):
    return "%s %d, %d" % (MONTH_ABBR[day.month - 1], day.day, day.year)


def normalize_date(raw, quarter):
    """Normalize a raw date string. Returns (slot, warning_or_None)."""
    text = (raw or "").strip()
    if text.lower() in NO_DATE_WORDS:
        return _slot(), None
    if text.lower() in YES_WORDS:
        return _slot(display="Planned — TBD"), None

    iso = ISO_DATE_RE.search(text)
    if iso:
        year, month, day = (int(part) for part in iso.groups())
        try:
            found = datetime.date(year, month, day)
        except ValueError:
            return (
                _slot(display=text[:DISPLAY_TRIM]),
                "unparseable date %r (impossible calendar date)" % (text,),
            )
        return _slot(found.isoformat(), _display_day(found), "day"), None

    year_quarter = YEAR_QUARTER_RE.search(text)
    if year_quarter:
        year, quarter_num = int(year_quarter.group(1)), int(year_quarter.group(2))
        end = quarter_end(year, quarter_num)
        return _slot(end.isoformat(), "%d Q%d" % (year, quarter_num), "quarter"), None

    us_date = US_DATE_RE.match(text)
    if us_date:
        month, day, year, rest = us_date.groups()
        try:
            found = datetime.date(int(year), int(month), int(day))
        except ValueError:
            return (
                _slot(display=text[:DISPLAY_TRIM]),
                "unparseable date %r (impossible calendar date)" % (text,),
            )
        note = None
        if rest.strip(" -–—:,"):
            note = "read %r as %s; the text after the date is not shown" % (text[:40], found.isoformat())
        return _slot(found.isoformat(), _display_day(found), "day"), note

    month_name = MONTH_NAME_DATE_RE.match(text)
    if month_name:
        month = MONTH_NAMES.get(month_name.group(1).lower())
        if month:
            try:
                found = datetime.date(int(month_name.group(3)), month, int(month_name.group(2)))
            except ValueError:
                return (
                    _slot(display=text[:DISPLAY_TRIM]),
                    "unparseable date %r (impossible calendar date)" % (text,),
                )
            return _slot(found.isoformat(), _display_day(found), "day"), None

    month_day = MONTH_DAY_RE.match(text)
    if month_day:
        month, day = int(month_day.group(1)), int(month_day.group(2))
        try:
            found = datetime.date(quarter[0], month, day)
        except ValueError:
            return (
                _slot(display=text[:DISPLAY_TRIM]),
                "unparseable date %r (impossible calendar date)" % (text,),
            )
        return _slot(found.isoformat(), _display_day(found), "month"), None

    return _slot(display=text[:DISPLAY_TRIM]), "unparseable date %r" % (text,)


LINK_KEYWORDS = [
    ("brief", ("brief", "prd")),
    ("demo", ("demo", "loom", "video", "recording")),
    ("prototype", ("prototype", "figma", "mock", "mockup", "wireframe")),
]

# Precompiled once at module load. Lookaround-anchored so a keyword embedded
# in an unrelated word (e.g. "Democracy", "Mockingbird", "Debriefing") does not
# false-positive match. Treats _ as a separator alongside alphanumeric boundaries,
# matching underscore-joined labels and URL slugs common in Jira.
# Category order above is the tie-break precedence when a label matches more than
# one category (brief > demo > prototype): see ../references/jira_field_map.md
# "Link keywords".
LINK_KEYWORD_PATTERNS = [
    (category, [re.compile(r"(?<![A-Za-z0-9])" + re.escape(keyword) + r"(?![A-Za-z0-9])", re.I) for keyword in keywords])
    for category, keywords in LINK_KEYWORDS
]

WIKI_LINK_RE = re.compile(r"\[([^|\]\n]+)\|(https?://[^\]\s]+)\]")
# A wiki link whose URL is empty or not http(s) — `[Recording|]` in a real
# ticket. It is not a usable link, but it is clearly meant to be one, so it
# must be reported rather than passing as absent text.
MALFORMED_WIKI_LINK_RE = re.compile(r"\[([^|\]\n]+)\|([^\]\n]*)\]")
BRACKET_URL_RE = re.compile(r"\[(https?://[^\]\s|]+)\]")
BARE_URL_RE = re.compile(r"(?<![\[|])(https?://[^\s\]|]+)")
URL_TRAILING_PUNCT = ".,;:)]}>\"'"


def _classify(label):
    for category, patterns in LINK_KEYWORD_PATTERNS:
        if any(pattern.search(label) for pattern in patterns):
            return category
    return None


def _rstrip_url(url):
    """Strip trailing punctuation from a bare URL, but keep a trailing ')' that
    balances an earlier '(' in the URL (e.g. ".../Example_(final)")."""
    result = url
    while result and result[-1] in URL_TRAILING_PUNCT:
        if result[-1] == ")" and result.count("(") >= result.count(")"):
            break
        result = result[:-1]
    return result


# A link sitting under one of these headings takes that heading's category no
# matter what its label says. Keys are already normalized (see normalize_heading).
LINK_SECTIONS = {
    "product brief": "brief",
    "briefs": "brief",
    "brief": "brief",
    "demos": "demo",
    "demo": "demo",
    "recordings": "demo",
    "recording": "demo",
    "prototypes": "prototype",
    "prototype": "prototype",
}


def link_section_spans(description):
    """[(start, end, category)] for each link-bearing section of a description.

    Derived from the raw description with the same heading rules `split_sections`
    uses, so the offsets line up with the link offsets found below.
    """
    spans = []
    if not description:
        return spans
    matches = list(HEADING_RE.finditer(description))
    for i, match in enumerate(matches):
        category = LINK_SECTIONS.get(normalize_heading(match.group(1)))
        if category is None:
            continue
        end = matches[i + 1].start() if i + 1 < len(matches) else len(description)
        spans.append((match.end(), end, category))
    return spans


def _section_category(spans, position):
    for start, end, category in spans:
        if start <= position < end:
            return category
    return None


def extract_links(description, on_unmatched=None):
    """Find brief/demo/prototype links in a description.

    Section membership wins: a link under `h2. Product Brief`, `h2. Demos` or
    `h2. Prototypes` takes that section's category regardless of its label, first
    link per category wins. Any category still empty then falls back to keyword
    classification over the links that sit OUTSIDE every link section (a link
    under a section belongs to that section even when it loses the slot there,
    so it is never re-filed by keyword into a second category).

    `on_unmatched(label, url, reason)` is called for every link that does not
    reach the deck, with `reason` one of:
    `"unclassified"` (matched neither a link-section nor a keyword),
    `"superseded"` (classified, but that category was already filled), or
    `"malformed"` (written as a link but with an empty or non-http URL).
    Silence here used to hide real ticket bugs, so every drop is reported.

    Takes the description alone; it derives the sections it needs from that same
    string, so every existing description-only call site keeps working.
    """
    links = {"brief": None, "demo": None, "prototype": None}
    if not description:
        return links

    candidates = []
    spans = []
    for match in WIKI_LINK_RE.finditer(description):
        candidates.append(
            (match.start(), match.group(1).strip(), match.group(2).strip())
        )
        spans.append(match.span())
    for match in BRACKET_URL_RE.finditer(description):
        url = _rstrip_url(match.group(1).strip())
        candidates.append((match.start(), url, url))
        spans.append(match.span())

    # Blank only the exact matched spans (not a global substring replace) so a
    # distinct URL elsewhere that merely starts with an already-consumed URL's
    # text is not corrupted. String length is preserved so no offsets shift.
    consumed_chars = list(description)
    for start, end in spans:
        for i in range(start, end):
            consumed_chars[i] = " "
    consumed = "".join(consumed_chars)

    for match in BARE_URL_RE.finditer(consumed):
        url = _rstrip_url(match.group(1))
        candidates.append((match.start(), url, url))

    ordered = sorted(candidates)
    spans = link_section_spans(description)

    sectioned = set()
    for position, label, url in ordered:
        category = _section_category(spans, position)
        if category is None:
            continue
        sectioned.add(position)
        if links[category] is None:
            links[category] = {"label": label, "url": url}

    # Keyword fallback, for links that sit outside every link section. A link
    # the section pass already saw belongs to that section even if it lost the
    # slot, so it is skipped here: otherwise one recording could fill a second
    # chip by keyword and show up twice on the capability card.
    for position, label, url in ordered:
        if position in sectioned:
            continue
        category = _classify(label)
        if category and links[category] is None:
            links[category] = {"label": label, "url": url}

    if on_unmatched is not None:
        kept = {(v["label"], v["url"]) for v in links.values() if v}
        for position, label, url in ordered:
            if (label, url) in kept:
                continue
            if position in sectioned or _classify(label) is not None:
                # Recognised, but it lost its slot to an earlier link.
                on_unmatched(label, url, "superseded")
            else:
                on_unmatched(label, url, "unclassified")
        for match in MALFORMED_WIKI_LINK_RE.finditer(description):
            target = match.group(2).strip()
            if not target.lower().startswith(("http://", "https://")):
                on_unmatched(match.group(1).strip(), target, "malformed")
    return links


ELIGIBLE_STATUSES = frozenset(
    {
        "In Progress",
        "Scoping",
        "Discovery",
        "Prioritized To Do",
        "Not Started",
        "On Hold",
    }
)

BROWSE_BASE = "https://jira.atl.workiva.net/browse/"

PALETTE_SIZE = 4


def _status_of(issue):
    return ((issue.get("fields") or {}).get("status") or {}).get("name") or ""


def _summary_of(issue):
    # Summaries land in slide titles and card headings, so they go through the
    # same strip as descriptions.
    return strip_xml_forbidden((issue.get("fields") or {}).get("summary") or "")


def _description_of(issue):
    return (issue.get("fields") or {}).get("description") or ""


def _milestone(raw, quarter, key, slot_name, warnings):
    slot, warning = normalize_date(raw, quarter)
    if warning:
        warnings.append("%s: %s — %s" % (key, slot_name, warning))
    return slot


def _issuetype_of(issue):
    return ((issue.get("fields") or {}).get("issuetype") or {}).get("name") or ""


def _heading_list(sections):
    present = sorted(name for name in sections if name)
    return ", ".join(present) if present else "(no headings)"


def _warn_missing_text(warnings, key, slot, names, sections, extra=""):
    warnings.append(
        "%s: %s — resolved to nothing; tried %s%s; headings present: %s"
        % (key, slot, ", ".join(names), extra, _heading_list(sections))
    )


def _placeholder_warner(warnings, key, slot):
    def report(name, body):
        warnings.append(
            "%s: %s — heading %r holds template placeholder text %r, not a value"
            % (key, slot, name, body[:DISPLAY_TRIM])
        )

    return report


def build_capability(issue, quarter, warnings):
    key = issue.get("key", "")
    fields = issue.get("fields") or {}
    description = _description_of(issue)
    preamble, sections = split_sections(description)

    issuetype = _issuetype_of(issue)
    if issuetype and issuetype != "Epic":
        warnings.append(
            "%s: linked as a capability but its issue type is %r, not Epic — "
            "kept in the deck; check the Contents link in Jira" % (key, issuetype)
        )

    scope_raw = l2_scope(
        preamble, sections, _placeholder_warner(warnings, key, "scope")
    )
    if not scope_raw:
        _warn_missing_text(warnings, key, "scope", L2_SCOPE_NAMES, sections)

    # Picked even when the custom field wins, so a template placeholder left in
    # the description still gets reported instead of vanishing behind the field.
    eap_section = pick(sections, EAP_NAMES, _placeholder_warner(warnings, key, "eap"))
    eap_raw = fields.get("customfield_39724") or eap_section
    ga_raw = fields.get("customfield_39725") or pick(
        sections, GA_NAMES, _placeholder_warner(warnings, key, "ga")
    )

    DROP_REASONS = {
        "unclassified": "matched no link section and no keyword — dropped",
        "superseded": "classified, but that slot was already filled — dropped",
        "malformed": "is written as a link but its URL is empty or not http(s)",
    }

    def dropped_link(label, url, reason="unclassified"):
        warnings.append(
            "%s: link %r %s" % (key, label, DROP_REASONS[reason])
        )

    return {
        "key": key,
        "url": BROWSE_BASE + key,
        "name": _summary_of(issue),
        "status": _status_of(issue),
        # A capability carries `scope` only — see the SINGLE-NARRATIVE MODEL note
        # above. There is deliberately no `vision`/`vision_raw` key here.
        "scope": None,
        "scope_raw": scope_raw,
        # Optional grouping label; see capability_group() and
        # generate-lib.js capabilityGroupLanes().
        "group": capability_group(
            sections, _placeholder_warner(warnings, key, "capability group")
        ),
        "milestones": {
            "c0": _milestone(
                pick(sections, C0_NAMES, _placeholder_warner(warnings, key, "c0")),
                quarter, key, "c0", warnings,
            ),
            "eap": _milestone(eap_raw, quarter, key, "eap", warnings),
            "beta": _milestone(
                pick(sections, BETA_NAMES, _placeholder_warner(warnings, key, "beta")),
                quarter, key, "beta", warnings,
            ),
            "ga": _milestone(ga_raw, quarter, key, "ga", warnings),
        },
        "links": extract_links(description, dropped_link),
    }


# How the deck shows the pillar's L2s that sit under an L1 it does not own. The
# user picks one (SKILL.md Step 2); this file only validates it and passes it on.
# See reference.md "Work under other initiatives".
OTHER_INITIATIVE_LAYOUTS = ("separate", "inline")


def _owned(issue, label, warnings):
    """Whether the pillar owns this L1.

    An explicit `owned` flag in jira_raw.json wins. Otherwise, with a pillar
    label, the L1 is the pillar's own when it carries that label. With no label
    every L1 is the pillar's own, which is how the deck behaved before `owned`.
    """
    flag = issue.get("owned")
    if isinstance(flag, str) and flag.strip().lower() in ("true", "false"):
        flag = flag.strip().lower() == "true"
    if isinstance(flag, bool):
        return flag
    if flag is not None:
        warnings.append(
            "%s: \"owned\" is %r, not true or false — ignored" % (issue.get("key", ""), flag)
        )
    if not label:
        return True
    labels = (issue.get("fields") or {}).get("labels")
    if labels is None:
        # Not fetched is not the same as unlabelled: never demote an L1 on a
        # missing field.
        warnings.append(
            "%s: no labels field in jira_raw.json — treated as the pillar's own; "
            "fetch `labels` to tell" % issue.get("key", "")
        )
        return True
    return label.casefold() in {str(item).casefold() for item in labels}


def build_initiative(issue, capabilities, quarter, warnings, color, owned=True):
    key = issue.get("key", "")
    preamble, sections = split_sections(_description_of(issue))
    vision_raw = l1_vision(
        preamble, sections, _placeholder_warner(warnings, key, "vision")
    )
    if not vision_raw:
        _warn_missing_text(warnings, key, "vision", L1_VISION_NAMES, sections)
    return {
        "key": key,
        "url": BROWSE_BASE + key,
        "name": _summary_of(issue),
        "status": _status_of(issue),
        "color": color,
        # False when the L1 is not the pillar's: it is on the plan only because
        # one of the pillar's L2s sits under it.
        "owned": owned,
        # An initiative carries `vision` only — see the SINGLE-NARRATIVE MODEL
        # note above. There is deliberately no `scope`/`scope_raw` key here.
        "vision": None,
        "vision_raw": vision_raw,
        # The per-L1 overview slide's other blocks. Each is independently
        # optional: generate.js leaves a block off rather than drawing an empty
        # one, and a pillar whose L1s carry none of these renders as before.
        "brief": {
            "priorities": pick(
                sections, L1_PRIORITIES_NAMES, _placeholder_warner(warnings, key, "priorities")
            ),
            "north_star": pick_prefixed(
                sections, L1_NORTH_STAR_PREFIX, _placeholder_warner(warnings, key, "north star metric")
            ),
            "rationale": pick(
                sections, L1_RATIONALE_NAMES, _placeholder_warner(warnings, key, "rationale")
            ),
            "partner_strategy": pick(
                sections, L1_PARTNER_NAMES, _placeholder_warner(warnings, key, "partner strategy")
            ),
            # Kept raw: generate.js pulls the wiki link out of it for the visuals
            # slide's chip, and shows nothing when there is no link to show.
            "demo": pick(sections, L1_DEMO_NAMES, _placeholder_warner(warnings, key, "vision demo")),
        },
        "capabilities": capabilities,
    }


def _has_plan_date(capability, show_c0=False):
    """True when the capability has an EAP or a GA date at all (or a C0 date, when
    the pillar shows Customer Zero on the plan — `show_c0`).

    Only those milestones can place a bar on the plan slide; Beta, and C0 when it is
    not shown, appear on the detail card only. A capability with none can never draw a bar,
    whatever quarter is being rendered, which is why it is recorded here.

    THIS IS A PARSE-TIME RECORD, NOT THE SLIDE'S RULE. Whether a capability actually
    draws a bar also depends on the quarter's bounds — a milestone dated BEFORE the
    quarter is not drawn — and that is the renderer's question. generate.js builds
    the coverage slide's "Capabilities with no plan bar" block from
    lib.capabilitiesWithoutBars(), which is derived from the same bucketing that
    places the bars. The list below is always a SUBSET of that block; do not
    duplicate the quarter-relative rule here, or the two will drift.
    """
    milestones = capability.get("milestones") or {}
    for name in ("c0", "eap", "ga") if show_c0 else ("eap", "ga"):
        slot = milestones.get(name) or {}
        if slot.get("date"):
            return True
    return False


def _excluded_by_request(cap_issue, initiative_key, by_request, out):
    """Record `cap_issue` as left out by request, if the user asked for that.

    Returns True when it was recorded, so the caller skips the capability. This
    runs for every capability, whatever its parent L1's status, so the reason the
    user gave is what the coverage slide shows.
    """
    cap_key = str(cap_issue.get("key", "")).upper()
    if cap_key not in by_request:
        return False
    out.append(
        {
            "initiative": initiative_key,
            "key": cap_issue.get("key", ""),
            "name": _summary_of(cap_issue),
            "status": _status_of(cap_issue),
            "reason": by_request[cap_key],
        }
    )
    return True


def build_pillar_data(raw, warnings=None):
    """Convert the jira_raw.json structure into the pillar_data.json structure."""
    warnings = warnings if warnings is not None else []
    quarter = parse_quarter(raw.get("quarter"))
    year, quarter_num = quarter
    months = MONTH_ABBR[(quarter_num - 1) * 3 : quarter_num * 3]

    initiatives = []
    excluded_by_status = []
    excluded_no_caps = []
    excluded_caps = []
    excluded_orphan_caps = []
    undated_caps = []
    # Capabilities the user asked to leave out (pillar_config.md "Left out by
    # request"), carried in jira_raw.json as `exclude: [{key, reason}]`. They are
    # dropped before any other rule and named on the coverage slide with the
    # reason, so leaving one out never makes it vanish unaccounted for.
    by_request = {
        str(item.get("key", "")).strip().upper(): item.get("reason") or "left out by request"
        for item in raw.get("exclude") or []
        if item.get("key")
    }
    excluded_by_request = []
    label = str(raw.get("label") or "").strip()
    # Customer Zero badges on the plan: the user's choice, asked when any
    # capability has a C0 date (SKILL.md Step 2). None until chosen; off then.
    show_c0 = raw.get("show_c0")
    if isinstance(show_c0, str) and show_c0.strip().lower() in ("true", "false"):
        show_c0 = show_c0.strip().lower() == "true"
    if show_c0 is not None and not isinstance(show_c0, bool):
        warnings.append("show_c0 %r is not true or false — ignored" % (show_c0,))
        show_c0 = None
    layout = str(raw.get("other_initiatives") or "").strip().lower() or None
    if layout and layout not in OTHER_INITIATIVE_LAYOUTS:
        warnings.append(
            "other_initiatives '%s' is not one of %s — ignored"
            % (raw.get("other_initiatives"), ", ".join(OTHER_INITIATIVE_LAYOUTS))
        )
        layout = None

    raw_initiatives = raw.get("initiatives") or []
    # For the "nothing owned" check below: an explicit flag, or the label on any
    # fetched L1 (even one excluded by status), means ownership was decided on
    # purpose and must not be overridden.
    explicit_owned = any("owned" in issue for issue in raw_initiatives)
    label_on_any = bool(label) and any(
        label.casefold()
        in {str(item).casefold() for item in ((issue.get("fields") or {}).get("labels") or [])}
        for issue in raw_initiatives
    )

    for issue in raw_initiatives:
        key = issue.get("key", "")
        initiative_status = _status_of(issue)
        owned = _owned(issue, label, warnings)
        if initiative_status not in ELIGIBLE_STATUSES and not owned:
            # Another team's L1 that only hosts our L2s: its status is theirs to
            # set. Our L2s under it keep their own status check below.
            warnings.append(
                "%s %s is %s, but it is not the pillar's own and only hosts its L2s "
                "— they stay on the plan" % (key, _summary_of(issue), initiative_status)
            )
        elif initiative_status not in ELIGIBLE_STATUSES:
            excluded_by_status.append(
                {"key": key, "name": _summary_of(issue), "status": initiative_status}
            )
            for cap_issue in issue.get("capabilities") or []:
                cap_status = _status_of(cap_issue)
                # The user's own reason outranks the parent's status. Without
                # this, a capability they asked to leave out was filed under the
                # L1's exclusion instead and the coverage slide never showed the
                # reason they gave. Checked in BOTH loops so the reason survives
                # wherever the capability's parent ends up.
                if _excluded_by_request(cap_issue, key, by_request, excluded_by_request):
                    continue
                if cap_status in ELIGIBLE_STATUSES:
                    excluded_orphan_caps.append(
                        {
                            "initiative": key,
                            "initiative_status": initiative_status,
                            "key": cap_issue.get("key", ""),
                            "name": _summary_of(cap_issue),
                            "status": cap_status,
                        }
                    )
                else:
                    excluded_caps.append(
                        {
                            "initiative": key,
                            "key": cap_issue.get("key", ""),
                            "name": _summary_of(cap_issue),
                            "status": cap_status,
                        }
                    )
            continue
        eligible = []
        for cap_issue in issue.get("capabilities") or []:
            if _excluded_by_request(cap_issue, key, by_request, excluded_by_request):
                continue
            if _status_of(cap_issue) in ELIGIBLE_STATUSES:
                capability = build_capability(cap_issue, quarter, warnings)
                eligible.append(capability)
                # DUAL PRESENCE IS DELIBERATE — do not "fix" this as a duplicate.
                # A capability with neither an EAP nor a GA date draws no bar on the
                # plan slide, so it is recorded under
                # excluded["capabilities_without_dates"] to keep the coverage slide's
                # promise that every issue is either on a slide or on that list (the
                # slide's block is the quarter-aware superset — see
                # _has_plan_date). It
                # ALSO stays in `initiatives` because it still gets a detail card,
                # showing its dates as "—". Removing either entry breaks one of the
                # two: drop it from `initiatives` and it loses its card; drop it from
                # `excluded` and it vanishes from the deck unaccounted for.
                if not _has_plan_date(capability, show_c0 is True):
                    undated_caps.append(
                        {
                            "initiative": key,
                            "key": capability["key"],
                            "name": capability["name"],
                            "status": capability["status"],
                        }
                    )
            else:
                excluded_caps.append(
                    {
                        "initiative": key,
                        "key": cap_issue.get("key", ""),
                        "name": _summary_of(cap_issue),
                        "status": _status_of(cap_issue),
                    }
                )
        if not eligible:
            excluded_no_caps.append({"key": key, "name": _summary_of(issue)})
            continue
        initiatives.append(build_initiative(issue, eligible, quarter, warnings, 0, owned))

    if initiatives and not any(init["owned"] for init in initiatives):
        if explicit_owned:
            warnings.append(
                "every included initiative is marked \"owned\": false — the deck "
                "draws them as the pillar's own (inline)"
            )
        elif label_on_any:
            warnings.append(
                "every initiative carrying '%s' is excluded (by status, or with no "
                "eligible capabilities); only L1s that host the pillar's L2s remain, "
                "so the deck draws them inline" % label
            )
        else:
            # More likely a wrong label, or a pillar that labels only its Epics,
            # than a pillar with no initiatives of its own.
            warnings.append(
                "no fetched initiative carries the pillar label '%s' — every "
                "initiative is treated as the pillar's own. Check the label in "
                "pillar_config.md; if this pillar labels only its Epics, leave "
                "`label` out of jira_raw.json" % label
            )
            for init in initiatives:
                init["owned"] = True
    # The pillar's own L1s first, then the L1s that only host its L2s, each group
    # in Jira order; colours follow that order so the pillar's own lanes always
    # take the first palette colours.
    initiatives.sort(key=lambda init: not init["owned"])

    # An L2 under both one of the pillar's L1s and a host L1 (or under two host
    # L1s) is shown once: under the first in this order, so the pillar's own L1
    # wins. An L2 under two of the pillar's own L1s is left as it was.
    first_parent = {}
    dropped = set()
    for init in initiatives:
        kept = []
        for capability in init["capabilities"]:
            parent = first_parent.setdefault(capability["key"], init)
            if parent is init or init["owned"]:
                kept.append(capability)
                continue
            dropped.add((init["key"], capability["key"]))
            warnings.append(
                "%s sits under %s and %s — shown once, under %s"
                % (capability["key"], parent["key"], init["key"], parent["key"])
            )
        init["capabilities"] = kept
    for init in [i for i in initiatives if not i["capabilities"]]:
        initiatives.remove(init)
        excluded_no_caps.append({"key": init["key"], "name": init["name"]})
    undated_caps[:] = [c for c in undated_caps if (c["initiative"], c["key"]) not in dropped]

    for index, init in enumerate(initiatives):
        init["color"] = index % PALETTE_SIZE

    return {
        "pillar": raw.get("pillar") or "",
        "quarter": "%d Q%d" % (year, quarter_num),
        "months": months,
        "generated": datetime.date.today().isoformat(),
        "label": label or None,
        # None until the user picks; generate.js then defaults to "separate".
        "other_initiatives": layout,
        # None until the user picks; generate.js then leaves C0 off the plan.
        "show_c0": show_c0,
        "initiatives": initiatives,
        "excluded": {
            "initiatives_by_status": excluded_by_status,
            "initiatives_no_capabilities": excluded_no_caps,
            "capabilities_by_status": excluded_caps,
            "capabilities_under_excluded_initiatives": excluded_orphan_caps,
            # Always present, empty list when unused, so renderers need no guard.
            "capabilities_without_dates": undated_caps,
            "capabilities_by_request": excluded_by_request,
        },
        "warnings": warnings,
    }


def main(argv):
    if len(argv) != 3:
        print("usage: parse_jira.py <jira_raw.json> <pillar_data.json>", file=sys.stderr)
        return 2
    with open(argv[1], encoding="utf-8") as handle:
        raw = json.load(handle)
    data = build_pillar_data(raw)
    with open(argv[2], "w", encoding="utf-8") as handle:
        json.dump(data, handle, indent=2, ensure_ascii=False)
    excluded = data["excluded"]
    print(
        "parsed %d initiatives, %d capabilities"
        % (
            len(data["initiatives"]),
            sum(len(i["capabilities"]) for i in data["initiatives"]),
        ),
        file=sys.stderr,
    )
    print(
        "excluded: %d initiatives by status, %d initiatives with no eligible "
        "capabilities, %d capabilities by status, %d capabilities under "
        "excluded initiatives, %d capabilities with no %s date "
        "(detail card only, no plan bar; the deck's \"no plan bar\" count "
        "also includes capabilities whose every date precedes the quarter), "
        "%d capabilities left out by request"
        % (
            len(excluded["initiatives_by_status"]),
            len(excluded["initiatives_no_capabilities"]),
            len(excluded["capabilities_by_status"]),
            len(excluded["capabilities_under_excluded_initiatives"]),
            len(excluded["capabilities_without_dates"]),
            "C0, EAP or GA" if data["show_c0"] else "EAP or GA",
            len(excluded["capabilities_by_request"]),
        ),
        file=sys.stderr,
    )
    c0_keys = [
        cap["key"]
        for init in data["initiatives"]
        for cap in init["capabilities"]
        if ((cap.get("milestones") or {}).get("c0") or {}).get("date")
    ]
    if c0_keys:
        choice = {True: "yes", False: "no"}.get(data["show_c0"])
        print(
            "customer zero: %d capabilities have a C0 date: %s. C0 on the plan: %s"
            % (
                len(c0_keys),
                ", ".join(c0_keys),
                choice or "not chosen — ask the user (SKILL.md Step 2); the deck leaves C0 off the plan",
            ),
            file=sys.stderr,
        )
    hosts = [init for init in data["initiatives"] if not init["owned"]]
    if hosts:
        print(
            "other initiatives: %d L1s are not the pillar's own and only host its "
            "L2s: %s. Layout: %s"
            % (
                len(hosts),
                ", ".join("%s %s" % (init["key"], init["name"]) for init in hosts),
                data["other_initiatives"]
                or "not chosen — ask the user (SKILL.md Step 2); the deck defaults to separate",
            ),
            file=sys.stderr,
        )
    for warning in data["warnings"]:
        print("warning: " + warning, file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
