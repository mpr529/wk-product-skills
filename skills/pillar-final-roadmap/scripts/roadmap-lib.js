// Pure layout logic for the final roadmap: the month window, which milestones a
// row draws and where, ask grouping, and pagination. No pptxgenjs, so every rule
// here is unit-testable with nothing installed. Shared rules (quarter parsing,
// the separate/inline split, which asks are planned) come from the plan skill's
// generate-lib.js so the two decks cannot disagree about them.

const path = require('node:path');

const PLAN_LIB = path.join(__dirname, '..', '..', 'pillar-proposed-roadmap', 'scripts', 'generate-lib.js');
let plan;
try {
  plan = require(PLAN_LIB);
} catch (err) {
  if (err && err.code === 'MODULE_NOT_FOUND') {
    throw new Error(`pillar-final-roadmap needs its sibling skill: cannot load ${PLAN_LIB}. Install pillar-proposed-roadmap next to this skill (same repo, sibling folder).`);
  }
  throw err;
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MILESTONE_KINDS = [['c0', 'C0'], ['eap', 'EAP'], ['ga', 'GA']];
const DONE_STATUSES = ['Done', 'Closed', 'Released'];
// Outline pill text width model, matching generate.js outlinePill (7pt bold).
const PILL = { charW: 0.052, pad: 0.18, gap: 0.06 };
const pillW = (text) => text.length * PILL.charW + PILL.pad;

const pad2 = (n) => String(n).padStart(2, '0');
const dayMs = (iso) => Date.parse(`${iso}T00:00:00Z`);

function monthSpan(year, month) {
  const end = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { start: `${year}-${pad2(month)}-01`, end: `${year}-${pad2(month)}-${pad2(end)}` };
}

// The quarter's three months plus the month after it, then Later. The month that
// holds `today` is flagged so the slide can highlight it as "This month".
function windowColumns(quarter, today) {
  const b = plan.quarterBounds(quarter);
  const first = (b.quarter - 1) * 3 + 1;
  const cols = [];
  for (let i = 0; i < 4; i++) {
    const m0 = first - 1 + i;
    const year = b.year + Math.floor(m0 / 12);
    const month = (m0 % 12) + 1;
    const span = monthSpan(year, month);
    const current = !!today && today >= span.start && today <= span.end;
    cols.push({ label: MONTH_NAMES[month - 1], sub: current ? 'This month' : String(year), current, ...span });
  }
  return { months: cols, laterLabel: 'Later', laterSub: `After ${cols[3].label}`, start: cols[0].start, end: cols[3].end };
}

// Column index and the fraction through it for a date inside the window.
function locate(win, iso) {
  if (!iso) return null;
  const t = dayMs(iso);
  for (let i = 0; i < win.months.length; i++) {
    const a = dayMs(win.months[i].start);
    const b = dayMs(win.months[i].end) + 86400000;
    if (t >= a && t < b) return { col: i, frac: (t - a) / (b - a) };
  }
  return null;
}

// The milestones a capability row draws. In-window dates become markers on their
// day; the first date after the window becomes the Later marker; dates before the
// window are history and are not drawn. A milestone the Jira heading names but
// does not commit to (`tentative`) draws dashed.
function capabilityMarks(cap, win, today) {
  const done = DONE_STATUSES.includes(cap && cap.status);
  const marks = [];
  const later = [];
  MILESTONE_KINDS.forEach(([slot, kind]) => {
    const firm = (((cap || {}).milestones || {})[slot] || {}).date;
    const tent = (((cap || {}).tentative || {})[slot] || {}).date;
    const date = firm || tent;
    if (!date) return;
    const hedged = !!(((cap || {}).tentative || {})[slot] || {}).hedged;
    const mark = { kind, date, tentative: !firm || hedged, released: done && date <= today, passed: !done && !!firm && date < today };
    if (date > win.end) later.push(mark);
    else if (date >= win.start) marks.push(mark);
  });
  marks.sort((a, b) => a.date.localeCompare(b.date) || kindOrder(a.kind) - kindOrder(b.kind));
  later.sort((a, b) => a.date.localeCompare(b.date));
  return { marks, later: later[0] || null };
}

// Drawn text is clean XML text: C0 control characters (a stray \x08 or \x0b from a
// pasted Jira field) make a slide that PowerPoint offers to repair. Tab, newline
// and carriage return stay.
function cleanText(text) {
  return typeof text === 'string' ? text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '') : text;
}

function kindOrder(kind) {
  return { C0: 0, EAP: 1, GA: 2 }[kind] ?? 3;
}

// Marker centres (inches) for one row. Each marker stays inside its own month
// column. Close markers are separated by `gap`: prefer keeping the latest in
// place and nudging earlier ones left, then push later ones right if the left
// edge is full — always re-clamped so nothing slides into the previous month.
function placeMarkers(marks, win, geom) {
  const out = marks.map((m) => {
    const loc = locate(win, m.date);
    const c0 = geom.gridX + loc.col * geom.colW;
    const lo = c0 + geom.edge;
    const hi = c0 + geom.colW - geom.edge;
    const x = Math.max(lo, Math.min(hi, c0 + loc.frac * geom.colW));
    return { ...m, col: loc.col, lo, hi, x };
  });
  for (let i = out.length - 2; i >= 0; i--) {
    out[i].x = Math.max(out[i].lo, Math.min(out[i].x, out[i + 1].x - geom.gap));
  }
  for (let i = 1; i < out.length; i++) {
    out[i].x = Math.min(out[i].hi, Math.max(out[i].x, out[i - 1].x + geom.gap));
  }
  for (let i = out.length - 2; i >= 0; i--) {
    out[i].x = Math.max(out[i].lo, Math.min(out[i].x, out[i + 1].x - geom.gap));
  }
  return out.map(({ lo, hi, ...m }) => m);
}

function shorten(text, max) {
  return text.length <= max ? text : `${text.slice(0, Math.max(1, max - 1)).trimEnd()}\u2026`;
}

// The Solution pills a row has room for in `maxW` inches: up to `shown` names,
// then "+N". Only the longest names are shortened (with "…"), as little as
// needed; when two names would each be cut below `minChars`, one name and "+N"
// read better than two stubs. Each pill carries its Solution Group's index so a
// group keeps one colour.
function solutionPills(ids, catalog, maxW, opts = {}) {
  const shown = opts.shown || 2;
  const minChars = opts.minChars || 14;
  const groups = (catalog && catalog.groups) || [];
  const entries = (ids || []).map((id) => catalog && catalog.solutions && catalog.solutions[id]).filter(Boolean);
  if (!entries.length) return [];
  // Never "+1" when the last name fits in its place.
  const counts = entries.length === shown + 1 ? [shown + 1] : [];
  for (let n = Math.min(shown, entries.length); n >= 1; n--) counts.push(n);
  for (const count of counts) {
    const names = entries.slice(0, count).map((e) => e.name);
    const rest = entries.slice(count);
    const more = rest.length ? `+${rest.length}` : '';
    const room = maxW - (more ? pillW(more) + PILL.gap : 0) - PILL.gap * (count - 1);
    const width = (cap) => names.reduce((w, name) => w + pillW(shorten(name, cap)), 0);
    let cap = Math.max(...names.map((name) => name.length));
    while (cap > 1 && width(cap) > room) cap--;
    const floor = count > 1 ? Math.min(minChars, Math.max(...names.map((name) => name.length))) : 6;
    if (width(cap) <= room && cap >= floor) {
      const out = entries.slice(0, count).map((e) => ({ text: shorten(e.name, cap), name: e.name, group: groups.indexOf(e.group) }));
      if (more) out.push({ text: more, more: rest.map((e) => e.name), group: -1 });
      return out;
    }
  }
  const all = `+${entries.length}`;
  return pillW(all) <= maxW ? [{ text: all, more: entries.map((e) => e.name), group: -1 }] : [];
}

const DONE_CATEGORY = 'done';

// Where a commitment's need-by / Jira-due lands on the timeline. Dates before
// the window stay visible as a passed marker at the quarter start (so an overdue
// ask never looks undated); dates after the window become Later.
function commitmentDateMarks(date, win, today, opts = {}) {
  if (!date) return { marks: [], later: null };
  const done = !!opts.done;
  const passed = date < today && !done;
  const label = opts.label || monthDay(date);
  const m = {
    kind: opts.kind || 'Need-by',
    date,
    style: opts.style,
    label,
    hollow: done || opts.hollow,
    passed,
  };
  if (date > win.end) {
    const y = String(date).slice(2, 4);
    return { marks: [], later: { ...m, label: opts.laterLabel || `${monthDay(date)} '${y}` } };
  }
  if (date >= win.start) return { marks: [m], later: null };
  return { marks: [{ ...m, date: win.start, passed: !done, label }], later: null };
}

// One row per deliverable, sorted by date (undated last).
function byDate(a, b) {
  return (a.date || '9999').localeCompare(b.date || '9999') || String(a.key).localeCompare(String(b.key));
}

// Cross-pillar commitments in both directions, as lanes:
// - inbound: one lane per pillar that asked us, one row per deliverable (our L3),
//   naming the L2 it is for. Only planned asks (Committed / In Discussion, as the
//   plan deck draws them); asks on our own L2s are left out because those L2s are
//   rows on the roadmap already.
// - outbound: one lane per pillar we asked, one row per ask, dated by need-by or
//   else the ticket's Jira due date.
function commitmentLanes(asks, ownKeys) {
  const split = plan.splitOwnL2Asks(asks || {}, ownKeys || new Set());
  const row = (a, date, dateKind) => ({
    key: a.key || '',
    what: shortAsk(a.ask),
    forKey: a.l2_key || '',
    forName: a.l2_name || '',
    status: a.status,
    date,
    dateKind,
    jira: a.jira_status || null,
    done: a.jira_category === DONE_CATEGORY,
  });
  const lanes = (list, pillarOf, toRow, direction) => {
    const pillars = [...new Set(list.map(pillarOf))];
    return pillars.map((pillar) => ({
      direction,
      pillar,
      rows: list.filter((a) => pillarOf(a) === pillar).map(toRow).sort(byDate),
    }));
  };
  const inbound = (split.inbound || []).filter(plan.isPlannedAsk);
  const outbound = split.outbound || [];
  return {
    inbound: lanes(inbound, (a) => a.asking_pillar, (a) => row(a, a.need_by || null, 'Need-by'), 'inbound'),
    outbound: lanes(outbound, (a) => a.dependent_pillar || 'Other pillars',
      (a) => row(a, a.need_by || a.jira_due || null, a.need_by ? 'Need-by' : 'Jira due'), 'outbound'),
  };
}

// Split lanes across slides. A page fits `maxUnits` where a row costs `rowCost(row)`
// (1 by default; more for a row whose name wraps) and a lane header costs
// `laneCost`. When more than one slide is needed, pages are balanced at lane
// boundaries (11 + 2 rows becomes 5 + 8, not 11 + a near-empty slide). Only a lane
// too big for a page is split, and it repeats its header as (cont.).
function paginateLanes(lanes, maxUnits, laneCost, rowCost = () => 1) {
  const cost = (rows) => rows.reduce((n, row) => n + rowCost(row), 0);
  const fill = (cap) => {
    const pages = [];
    let page = [];
    let used = 0;
    lanes.forEach((lane) => {
      const whole = laneCost + cost(lane.rows);
      if (page.length && used + whole > cap && whole <= cap) {
        pages.push(page);
        page = [];
        used = 0;
      }
      let rows = lane.rows.slice();
      let cont = false;
      while (rows.length) {
        if (page.length && used + laneCost + rowCost(rows[0]) > cap) {
          pages.push(page);
          page = [];
          used = 0;
        }
        // As many rows as fit, and always at least one.
        let n = 0;
        let h = 0;
        while (n < rows.length && (n === 0 || used + laneCost + h + rowCost(rows[n]) <= cap)) h += rowCost(rows[n++]);
        const take = rows.slice(0, n);
        page.push({ ...lane, rows: take, cont });
        used += laneCost + h;
        rows = rows.slice(take.length);
        cont = true;
      }
    });
    if (page.length) pages.push(page);
    return pages;
  };
  const greedy = fill(maxUnits);
  if (greedy.length < 2) return greedy;
  const total = lanes.reduce((n, l) => n + laneCost + cost(l.rows), 0);
  for (let cap = total / greedy.length; cap < maxUnits; cap += 0.25) {
    const balanced = fill(cap);
    if (balanced.length === greedy.length) return balanced;
  }
  return greedy;
}

// How a roadmap slide set lays out: everything on one slide with two-line rows
// when it fits; else one slide with compact one-line rows when THAT fits (one
// slide beats two for an executive read); else compact rows across balanced
// pages. Large pillars (Platform-sized) paginate denser so leadership gets fewer
// (cont.) slides instead of many sparse two-line pages.
function roadmapLayout(lanes, usable, sizes) {
  // `rowH(row)` is a two-line row's height (taller when its name wraps); a null
  // `compactRow` rules out one-line rows, e.g. when they would cut a name short.
  const rowH = sizes.rowH || (() => sizes.row);
  const rows = lanes.reduce((n, l) => n + l.rows.length, 0);
  const comfortable = lanes.reduce((h, l) => h + sizes.lane + l.rows.reduce((m, r) => m + rowH(r), 0), 0);
  const onePage = (mode) => ({ mode, pages: [lanes.map((l) => ({ ...l, cont: false }))] });
  if (comfortable <= usable) return onePage('comfortable');
  if (!sizes.compactRow) {
    return { mode: 'comfortable', pages: paginateLanes(lanes, usable / sizes.row, sizes.lane / sizes.row, (r) => rowH(r) / sizes.row) };
  }
  if (rows * sizes.compactRow + lanes.length * sizes.compactLane <= usable) return onePage('compact');
  return {
    mode: 'compact',
    pages: paginateLanes(lanes, usable / sizes.compactRow, sizes.compactLane / sizes.compactRow),
  };
}

// An ask's sheet text as a slide title: the first sentence, and only the part
// before a colon or comma when the rest is detail.
function shortAsk(text) {
  let t = String(text || '').replace(/\s+/g, ' ').trim();
  t = t.split(/(?<=[a-z0-9)])\. /i)[0].replace(/\.$/, '');
  if (t.length > 48) {
    const m = t.match(/^(.{15,}?)(?::|,| — | - )\s/);
    if (m) t = m[1];
  }
  return t;
}

// Capability Group, as the Initiative Dashboard draws it: members of a group sit
// together (anchored where the first member was, ungrouped rows keep their
// order), each group gets one of 8 tones by an FNV-1a hash of its name, and a
// run of adjacent members knows its position (solo/start/middle/end).
const GROUP_TONES = ['7EA2FF', '4FC7BB', 'A593FF', 'F0A84A', 'A6B1C7', '5FD39C', 'F07AB8', '5CC0EC'];

function groupToneIndex(key) {
  let h = 0x811c9dc5;
  for (const ch of String(key || '')) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % GROUP_TONES.length;
}

const groupTone = (key) => GROUP_TONES[groupToneIndex(key)];
const groupKeyOf = (row) => (row && row.group && row.group.key) || '';

function clusterByGroup(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const members = new Map();
  list.forEach((r) => {
    const k = groupKeyOf(r);
    if (k) members.set(k, (members.get(k) || []).concat([r]));
  });
  if (!members.size) return list.slice();
  const out = [];
  const emitted = new Set();
  list.forEach((r) => {
    const k = groupKeyOf(r);
    if (!k) return out.push(r);
    if (emitted.has(k)) return;
    emitted.add(k);
    members.get(k).forEach((m) => out.push(m));
  });
  return out;
}

function groupRuns(rows) {
  const keys = (rows || []).map(groupKeyOf);
  return keys.map((k, i) => {
    if (!k) return '';
    const prev = i > 0 && keys[i - 1] === k;
    const next = i < keys.length - 1 && keys[i + 1] === k;
    return prev && next ? 'middle' : prev ? 'end' : next ? 'start' : 'solo';
  });
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function noteFor(notes, key) {
  return (notes || []).find((n) => n && n.key && n.key === key) || null;
}

function monthDay(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  return `${plan.MONTH_ABBR[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function laterLabel(mark, year) {
  const d = new Date(`${mark.date}T00:00:00Z`);
  const y = d.getUTCFullYear();
  const kind = `${mark.kind}${mark.tentative ? '?' : ''}`;
  const when = `${plan.MONTH_ABBR[d.getUTCMonth()]}${y !== year ? ` '${String(y).slice(2)}` : ''}`;
  return `${mark.released ? '✓ ' : ''}${kind} ${when}`;
}

module.exports = {
  plan,
  cleanText,
  PILL,
  windowColumns,
  locate,
  capabilityMarks,
  placeMarkers,
  solutionPills,
  shorten,
  commitmentDateMarks,
  commitmentLanes,
  paginateLanes,
  roadmapLayout,
  shortAsk,
  chunk,
  GROUP_TONES,
  groupToneIndex,
  groupTone,
  clusterByGroup,
  groupRuns,
  noteFor,
  monthDay,
  laterLabel,
};
