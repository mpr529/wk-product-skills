// Pure layout logic for the final roadmap: the month window, which milestones a
// row draws and where, ask grouping, and pagination. No pptxgenjs, so every rule
// here is unit-testable with nothing installed. Shared rules (quarter parsing,
// the separate/inline split, which asks are planned) come from the plan skill's
// generate-lib.js so the two decks cannot disagree about them.

const path = require('node:path');

const plan = require(path.join(__dirname, '..', '..', 'pillar-quarterly-plan', 'scripts', 'generate-lib.js'));

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MILESTONE_KINDS = [['c0', 'C0'], ['eap', 'EAP'], ['ga', 'GA']];
const DONE_STATUSES = ['Done', 'Closed', 'Released'];
const HEALTH = {
  on_track: { label: 'On Track', tone: 'green' },
  at_risk: { label: 'At Risk', tone: 'amber' },
  off_track: { label: 'Off Track', tone: 'red' },
};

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
    const mark = { kind, date, tentative: !firm, released: done && date <= today, passed: !done && !!firm && date < today };
    if (date > win.end) later.push(mark);
    else if (date >= win.start) marks.push(mark);
  });
  marks.sort((a, b) => a.date.localeCompare(b.date) || kindOrder(a.kind) - kindOrder(b.kind));
  later.sort((a, b) => a.date.localeCompare(b.date));
  return { marks, later: later[0] || null };
}

function kindOrder(kind) {
  return { C0: 0, EAP: 1, GA: 2 }[kind] ?? 3;
}

// Marker centres (inches) for one row. Each marker stays inside its own month
// column, then markers too close together are pushed left, latest first, so the
// last milestone keeps its column and none overlap.
function placeMarkers(marks, win, geom) {
  const out = marks.map((m) => {
    const loc = locate(win, m.date);
    const c0 = geom.gridX + loc.col * geom.colW;
    const x = c0 + loc.frac * geom.colW;
    return { ...m, col: loc.col, x: Math.max(c0 + geom.edge, Math.min(c0 + geom.colW - geom.edge, x)) };
  });
  for (let i = out.length - 2; i >= 0; i--) out[i].x = Math.min(out[i].x, out[i + 1].x - geom.gap);
  return out;
}

function healthOf(key) {
  return HEALTH[key] || null;
}

const ASK_RANK = ['Committed', 'In Discussion'];

// Planned inbound asks (Committed / In Discussion, as the plan skill draws them)
// grouped into one row per asking L2, lanes per asking pillar. Asks on our own L2s
// are left out: those L2s are already rows on the roadmap.
function askLanes(asks, ownKeys) {
  const split = plan.splitOwnL2Asks(asks || {}, ownKeys || new Set());
  const planned = (split.inbound || []).filter(plan.isPlannedAsk);
  return plan.askPillars(planned).map((pillar) => {
    const byL2 = new Map();
    planned.filter((a) => a.asking_pillar === pillar).forEach((a) => {
      const id = a.l2_key || `${a.l1_key}:${a.l2_name}`;
      if (!byL2.has(id)) byL2.set(id, []);
      byL2.get(id).push(a);
    });
    const rows = [...byL2.values()].map((list) => {
      const status = list.map((a) => a.status).sort((x, y) => ASK_RANK.indexOf(y) - ASK_RANK.indexOf(x))[0];
      const needs = [...new Set(list.map((a) => a.need_by).filter(Boolean))].sort();
      return {
        kind: 'ask',
        key: list[0].l2_key || '',
        name: list[0].l2_name || list[0].ask,
        l1: list[0].l1_key,
        tickets: list.map((a) => a.key).filter(Boolean),
        status,
        needs,
        jira: [...new Set(list.map((a) => a.jira_status).filter(Boolean))],
      };
    });
    return { kind: 'asks', pillar, l1s: [...new Set(rows.map((r) => r.l1).filter(Boolean))], rows };
  });
}

// Asks we made of other pillars, one row each.
function outboundRows(asks) {
  return ((asks && asks.outbound) || []).map((a) => ({
    kind: 'outbound',
    key: a.key || '',
    name: a.ask,
    forKey: a.l2_key,
    pillar: a.dependent_pillar,
    status: a.status,
    date: a.need_by || a.jira_due || null,
    dateKind: a.need_by ? 'Need-by' : 'Jira due',
  }));
}

// Split lanes across slides. A page fits `maxUnits` where a row costs 1 and a lane
// header costs `laneCost`; a lane split across pages repeats its header as (cont.).
function paginateLanes(lanes, maxUnits, laneCost) {
  const pages = [];
  let page = [];
  let used = 0;
  lanes.forEach((lane) => {
    let rows = lane.rows.slice();
    let cont = false;
    while (rows.length) {
      if (used + laneCost + 1 > maxUnits && page.length) {
        pages.push(page);
        page = [];
        used = 0;
      }
      const room = Math.max(1, Math.floor(maxUnits - used - laneCost));
      const take = rows.slice(0, room);
      page.push({ ...lane, rows: take, cont });
      used += laneCost + take.length;
      rows = rows.slice(take.length);
      cont = true;
    }
  });
  if (page.length) pages.push(page);
  return pages;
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
  return `${mark.kind} ${plan.MONTH_ABBR[d.getUTCMonth()]}${y !== year ? ` '${String(y).slice(2)}` : ''}`;
}

module.exports = {
  plan,
  HEALTH,
  windowColumns,
  locate,
  capabilityMarks,
  placeMarkers,
  healthOf,
  askLanes,
  outboundRows,
  paginateLanes,
  chunk,
  noteFor,
  monthDay,
  laterLabel,
};
