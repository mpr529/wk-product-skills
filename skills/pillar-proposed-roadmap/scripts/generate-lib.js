// Pure layout logic for the pillar quarterly plan deck.
// No third-party requires — this file must be loadable with nothing installed.

const MONTH_ABBR = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const QUARTER_RE = /^(?:(\d{4})[ \-_]*Q([1-4])|Q([1-4])[ \-_]*(\d{4}))$/i;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function quarterBounds(quarter) {
  const match = String(quarter || '').trim().match(QUARTER_RE);
  if (!match) throw new Error(`Unrecognized quarter: ${quarter} (expected e.g. "2026 Q4")`);
  const year = Number(match[1] || match[4]);
  const q = Number(match[2] || match[3]);
  const firstMonth = (q - 1) * 3 + 1;
  const lastMonth = q * 3;
  const endDay = new Date(Date.UTC(year, lastMonth, 0)).getUTCDate();
  return {
    year,
    quarter: q,
    months: MONTH_ABBR.slice(firstMonth - 1, lastMonth),
    start: `${year}-${pad2(firstMonth)}-01`,
    end: `${year}-${pad2(lastMonth)}-${pad2(endDay)}`,
  };
}

// `pillar_data.json` carries BOTH `quarter` and `months`; parse_jira.py derives
// the latter from the former. generate.js derives its own month columns from
// `quarter`, so a mismatch means the file was hand-edited inconsistently and the
// deck would render columns that contradict its own data. Fail loud.
// A file with no `months` key at all is accepted (nothing to contradict).
function assertMonthsMatch(months, bounds) {
  if (months === undefined || months === null) return;
  const actual = Array.isArray(months) ? months : [];
  const expected = bounds.months;
  if (actual.length === expected.length && actual.every((m, i) => m === expected[i])) return;
  throw new Error(
    `pillar_data.json "months" (${JSON.stringify(actual)}) does not match the months of ` +
      `quarter ${bounds.year} Q${bounds.quarter} (${JSON.stringify(expected)}). ` +
      `Fix "months" or "quarter" so they agree.`
  );
}

// A date BEFORE the quarter, and no date at all, both bucket to a SENTINEL rather
// than to a column: 'earlier' and 'undated'. Neither is ever rendered.
//
// Nothing resolves either one. resolveColumns() adds no column for them and
// indexOf() throws on both, because neither draws a bar. A pre-quarter milestone is
// simply not drawn — the capability may still draw its OTHER milestone, and
// routinely does (a pre-quarter EAP with an in-quarter GA renders one GA-badged
// bar). A capability left with no bar at all, whether because it has no dates or
// because every date it has is pre-quarter, is reported on the coverage slide (see
// capabilitiesWithoutBars) and still keeps its own detail card. The sentinels exist
// so a caller that reaches indexOf() with one fails loudly rather than landing a bar
// in an arbitrary column.
//
// 'later' is the one overflow bucket that still renders: work genuinely scheduled
// after the quarter is news the reader needs, whereas work dated before the quarter
// is not what this deck is for.
function bucketOf(isoDate, bounds) {
  if (!isoDate) return 'undated';
  if (isoDate < bounds.start) return 'earlier';
  if (isoDate > bounds.end) return 'later';
  const month = Number(isoDate.slice(5, 7));
  return month - ((bounds.quarter - 1) * 3 + 1);
}

function dateOf(slot) {
  return slot && slot.date ? slot.date : null;
}

// True for a bucket resolveColumns() will render as a column. The two sentinels
// above are the only buckets that are not renderable.
function isRenderableBucket(bucket) {
  return bucket !== 'earlier' && bucket !== 'undated';
}

// Customer Zero (C0) on the plan is a per-pillar choice (pillar_data.json
// `show_c0`). Every function below that places, buckets or explains bars takes
// `opts.c0`; without it they consider EAP and GA only, exactly as before C0.
function planMilestoneNames(opts = {}) {
  return opts.c0 ? ['c0', 'eap', 'ga'] : ['eap', 'ga'];
}

// The reason noBarReason() gives a capability with none of the plan's dates. The
// Dates not set slide and the spanning TBD bar both match on it.
function noDateReason(opts = {}) {
  return opts.c0 ? 'no C0, EAP or GA date' : 'no EAP or GA date';
}

// THE one place that decides which of a capability's milestones may be drawn.
// bucketsForCapability() (which builds the columns) and planItemsFor() (which
// builds the bars) both go through it, so they cannot disagree about a milestone
// and trip indexOf()'s throw. C0 is null unless `opts.c0`.
function renderableMilestoneDates(capability, bounds, opts = {}) {
  const milestones = capability.milestones || {};
  const keep = (date) => (date && isRenderableBucket(bucketOf(date, bounds)) ? date : null);
  return {
    c0: opts.c0 ? keep(dateOf(milestones.c0)) : null,
    eap: keep(dateOf(milestones.eap)),
    ga: keep(dateOf(milestones.ga)),
  };
}

// Every bucket a capability's DRAWABLE milestones occupy. A capability with
// no drawable milestone occupies no bucket at all — it returns [] and therefore
// contributes no column and no bar. It is not dropped from the deck: it keeps its
// detail card and is listed on the coverage slide by capabilitiesWithoutBars().
function bucketsForCapability(capability, bounds, opts = {}) {
  const { c0, eap, ga } = renderableMilestoneDates(capability, bounds, opts);
  return [c0, eap, ga].filter(Boolean).map((date) => bucketOf(date, bounds));
}

// Why a capability draws no bar, phrased for the reader — or null when it does draw
// one. The coverage slide prints this verbatim, so the slide states the REASON and
// not merely the fact.
function noBarReason(capability, bounds, opts = {}) {
  if (bucketsForCapability(capability, bounds, opts).length > 0) return null;
  const milestones = capability.milestones || {};
  const dated = planMilestoneNames(opts)
    .filter((name) => dateOf(milestones[name]))
    .map((name) => name.toUpperCase());
  if (!dated.length) return noDateReason(opts);
  if (dated.length === 1) return `${dated[0]} dated before the quarter`;
  const list = `${dated.slice(0, -1).join(', ')} and ${dated[dated.length - 1]}`;
  return `${list} ${dated.length === 2 ? 'both' : 'all'} dated before the quarter`;
}

// Every eligible capability that draws NO bar on the plan, with its reason.
// This is the single source for the coverage slide's "no bar" block, derived from
// the same bucketing that places the bars, so the block cannot drift from the
// slide it accounts for.
function capabilitiesWithoutBars(initiatives, bounds, opts = {}) {
  const rows = [];
  (initiatives || []).forEach((initiative) => {
    (initiative.capabilities || []).forEach((capability) => {
      const reason = noBarReason(capability, bounds, opts);
      if (!reason) return;
      rows.push({
        initiative: initiative.key || initiative.name || '',
        key: capability.key,
        name: capability.name,
        status: capability.status,
        reason,
      });
    });
  });
  return rows;
}

// IMPORTANT: resolveColumns must be called with the full initiatives list that will
// later be rendered on the slide. The one overflow column it can expose (Later) is
// derived by scanning that same data for buckets in use. If callers
// build columns from a different (e.g. empty or partial) list and then pass
// planItemsFor() a capability whose bucket wasn't seen, indexOf() below will throw
// rather than silently misplacing the item in an unrelated column.
function resolveColumns(initiatives, bounds, opts = {}) {
  const used = new Set();
  (initiatives || []).forEach((init) => {
    (init.capabilities || []).forEach((capability) => {
      bucketsForCapability(capability, bounds, opts).forEach((bucket) => used.add(bucket));
    });
  });

  const labels = [];
  const order = [];
  // There is NO Earlier column. A milestone dated before the quarter is dropped by
  // renderableMilestoneDates(), so 'earlier' never reaches `used` and the quarter's
  // three months get the width an Earlier column used to take.
  bounds.months.forEach((month, i) => {
    labels.push(month);
    order.push(i);
  });
  // Later renders only for work genuinely dated AFTER the quarter. Neither an
  // undated capability nor a pre-quarter milestone contributes a bucket, so neither
  // can conjure a Later column that nothing is drawn in.
  if (used.has('later')) {
    labels.push('Later');
    order.push('later');
  }
  return {
    labels,
    indexOf(bucket) {
      // No aliasing: 'undated' and 'earlier' are deliberately unresolvable, so a bar
      // that should never have been built throws here instead of appearing in some
      // column.
      const index = order.indexOf(bucket);
      if (index === -1) {
        throw new Error(
          `Column bucket "${bucket}" was not resolved. resolveColumns() must be called ` +
            `with the same initiatives passed to planItemsFor().`
        );
      }
      return index;
    },
  };
}

let ROW_SEQ = 0;

// Returns ZERO or more plan items for a capability, one per month column its
// DRAWABLE milestones occupy (renderableMilestoneDates drops anything dated before
// the quarter): zero when nothing is drawable, one when every drawable milestone
// lands in the same column, more when they straddle columns.
//
// A pre-quarter EAP with an in-quarter GA therefore yields ONE GA-badged bar in the
// GA column — not a row-pinned pair whose EAP half has nowhere to go.
//
// With `opts.c0`, Customer Zero gets its own badge in its own month: it shows
// progress ahead of EAP and GA. In a month EAP or GA already occupies, the later
// milestone supersedes it (as GA supersedes EAP), so a bar never carries two chips.
// A capability whose only date is C0 still draws a C0-badged bar.
//
// `row` (from ROW_SEQ) is only meaningful as an equality/grouping key that links
// the items of one capability when they land in different columns. Values are not
// dense and are not absolute vertical positions — do not treat `row` as a
// layout/row index when rendering the slide.
function planItemsFor(capability, columns, bounds, opts = {}) {
  const { c0, eap, ga } = renderableMilestoneDates(capability, bounds, opts);
  const base = { label: capability.name, status: capability.status, key: capability.key };
  const colOf = (date) => columns.indexOf(bucketOf(date, bounds));

  const milestones = [];
  if (eap && ga && colOf(eap) === colOf(ga)) {
    // Both milestones share a column, so there is one bar and one badge.
    //
    // Inside the quarter, GA supersedes EAP: the month is the delivery month
    // and GA is what lands in it.
    //
    // In `Later`, the column spans everything after the quarter, so the badge
    // should answer "what is the next major milestone?" rather than "what is
    // the biggest one eventually?". When EAP genuinely precedes GA, EAP is
    // next and GA could be far beyond it. An EAP and GA on the same date have
    // no "next", so GA still wins.
    // Ask the resolved column for its label rather than looking up the
    // 'later' bucket: indexOf() throws for a bucket this deck never rendered,
    // and a plan with nothing after the quarter has no Later column at all.
    const gaCol = colOf(ga);
    const inLater = columns.labels[gaCol] === 'Later';
    milestones.push({ column: gaCol, kind: inLater && eap < ga ? 'EAP' : 'GA' });
  } else {
    if (eap) milestones.push({ column: colOf(eap), kind: 'EAP' });
    if (ga) milestones.push({ column: colOf(ga), kind: 'GA' });
  }
  if (c0 && !milestones.some((m) => m.column === colOf(c0))) {
    milestones.unshift({ column: colOf(c0), kind: 'C0' });
  }
  // No drawable milestone: NO bar. Such a capability is not placed in Later (or
  // anywhere else) on the plan — it appears only on its initiative's detail
  // slide, with its dates shown as they are, and on the coverage slide.
  if (!milestones.length) return [];

  // Left to right, whatever order the dates came in (a GA dated before its C0 is
  // a Jira data problem, but it still draws in column order).
  const items = milestones
    .sort((a, b) => a.column - b.column)
    .map((m) => ({ ...base, column: m.column, milestones: [m] }));
  if (items.length > 1) {
    const row = ROW_SEQ++;
    items.forEach((item) => {
      item.row = row;
    });
  }
  return items;
}

const STATUS_STRIPE = {
  'In Progress': '1E7A34',
  Scoping: 'B5610A',
  Discovery: 'B5610A',
  'Prioritized To Do': '6B7280',
  'Not Started': '6B7280',
  'On Hold': 'A33B32',
  Done: '1F6F8B',
  Closed: '5C6570',
  // Cross-pillar asks (status from the Pillar-to-Pillar Asks list).
  Committed: '0074E8',
  'In Discussion': '8C4CBD',
};

const STATUS_LABEL = {
  'In Progress': 'In Progress',
  Scoping: 'Scoping',
  Discovery: 'Discovery',
  'Prioritized To Do': 'Prioritized',
  'Not Started': 'Not started',
  'On Hold': 'On hold',
  Done: 'Done',
  Closed: 'Closed',
};

function statusStripe(status) {
  return STATUS_STRIPE[status] || '6B7280';
}

function statusLabel(status) {
  return STATUS_LABEL[status] || status || '';
}

// Slide geometry for detail pages (mirrors generate.js layout constants).
const DETAIL_SLIDE_TOP = 1.29; // CONTENT_Y (1.41) - 0.12
const DETAIL_SLIDE_BOTTOM = 6.95;
const DETAIL_CARD_GAP = 0.16;
const DETAIL_HEADER_H = 1.28;
const DETAIL_BODY_TEXT_W = 11.75; // CARD_W - 0.5 at the deck's 13.33" content width
const DETAIL_HEADER_TEXT_W = 11.93;
const DETAIL_BODY_FONT_SIZE = 11;
const DETAIL_HEADER_FONT_SIZE = 11;
const DETAIL_SCOPE_PREFIX_CHARS = 7; // inline "Scope  " prefix
const DETAIL_VISION_PREFIX_CHARS = 8; // inline "Vision  " prefix
// Use the vertical space available on a slide rather than the old 1.55" cap that
// forced tiny text and ellipsis truncation.
const DETAIL_CARD_MAX_H = 4.5;
const DETAIL_CARDS_PER_SLIDE = 2;
// Two short capabilities may share a slide; longer narrative cards go one per page.
const DETAIL_TWO_UP_MAX_CARD_H = 2.05;

// ---------------------------------------------------------------------------
// Initiative overview slide
//
// Sits directly before the plan slide so a presenter can cover WHY each L1
// exists before the audience sees the WHEN grid. One card per initiative,
// carrying that initiative's swimlane colour so the two slides read together.

const OVERVIEW_TOP = 1.28;
const OVERVIEW_BOTTOM = 6.72; // the Workiva logo sits near 6.9
const OVERVIEW_CARD_GAP = 0.14;
// Below this a card cannot hold a title row plus a readable line of vision, so
// the remaining initiatives move to a "(cont.)" slide instead of being crushed.
const OVERVIEW_MIN_CARD_H = 0.95;
const OVERVIEW_MAX_CARD_H = 5.0;
const OVERVIEW_VISION_FONT_SIZE = 12;
const OVERVIEW_VISION_PAD_TOP = 0.36; // title row + gap before vision text
const OVERVIEW_VISION_PAD_BOTTOM = 0.1;

// How many cards fit on one overview slide at a readable height.
function overviewCardsPerPage(opts = {}) {
  const top = opts.top !== undefined ? opts.top : OVERVIEW_TOP;
  const bottom = opts.bottom !== undefined ? opts.bottom : OVERVIEW_BOTTOM;
  const gap = opts.gap !== undefined ? opts.gap : OVERVIEW_CARD_GAP;
  const minH = opts.minH !== undefined ? opts.minH : OVERVIEW_MIN_CARD_H;
  const available = bottom - top;
  return Math.max(1, Math.floor((available + gap) / (minH + gap)));
}

// Card height for a page holding `count` cards: fill the band, but never grow a
// sparse page into slabs, and never fall below the readable minimum (pagination
// is what prevents that, so a page built by overviewPages always clears it).
function overviewCardHeight(count, opts = {}) {
  const top = opts.top !== undefined ? opts.top : OVERVIEW_TOP;
  const bottom = opts.bottom !== undefined ? opts.bottom : OVERVIEW_BOTTOM;
  const gap = opts.gap !== undefined ? opts.gap : OVERVIEW_CARD_GAP;
  const maxH = opts.maxH !== undefined ? opts.maxH : OVERVIEW_MAX_CARD_H;
  const minRequired = opts.minRequired !== undefined ? opts.minRequired : OVERVIEW_MIN_CARD_H;
  const n = Math.max(1, count);
  const even = (bottom - top - gap * (n - 1)) / n;
  const h = Math.max(minRequired, even);
  return Math.min(maxH, h);
}

function overviewVisionTextW(opts = {}) {
  const stripeW = 0.1;
  const padL = stripeW + 0.22;
  const cardW = opts.cardW !== undefined ? opts.cardW : 13.33 - 2 * 0.27;
  return cardW - padL - 0.3;
}

function overviewCardHeightForVision(vision, opts = {}) {
  const visionW = overviewVisionTextW(opts);
  const visionFont = opts.visionFont !== undefined ? opts.visionFont : OVERVIEW_VISION_FONT_SIZE;
  const minH = opts.minH !== undefined ? opts.minH : OVERVIEW_MIN_CARD_H;
  const maxH = opts.maxH !== undefined ? opts.maxH : OVERVIEW_MAX_CARD_H;
  const text = String(vision == null ? '' : vision).trim() || 'Not documented in Jira';
  let lo = minH;
  let hi = maxH;
  const visionArea = (cardH) =>
    Math.max(0, cardH - OVERVIEW_VISION_PAD_TOP - OVERVIEW_VISION_PAD_BOTTOM);
  while (hi - lo > 0.02) {
    const mid = (lo + hi) / 2;
    const m = wrapEstimate(text, visionW, visionFont);
    if (m.lines * m.lineH <= visionArea(mid) + 1e-9 && m.maxLineChars <= m.cpl) hi = mid;
    else lo = mid;
  }
  return Math.min(maxH, Math.max(minH, hi));
}

// Pages of initiative cards. The first page carries the plain title; later ones
// are suffixed "(cont.)", matching how detail and coverage slides spill.
function overviewPages(initiatives, title, opts = {}) {
  const list = initiatives || [];
  if (!list.length) return [];
  const perPage = overviewCardsPerPage(opts);
  return paginate(list, perPage).map((cards, index) => ({
    title: index === 0 ? title : `${title} (cont.)`,
    isContinuation: index > 0,
    initiatives: cards,
    cardH: overviewCardHeight(cards.length, opts),
  }));
}

// Vision-aware packing: fewer initiatives per slide when their Vision blocks need
// more vertical room at the overview font size — no ellipsis truncation.
function overviewPagesForVisions(initiatives, title, opts = {}) {
  const list = initiatives || [];
  if (!list.length) return [];
  const pages = [];
  let page = [];
  let minRequired = OVERVIEW_MIN_CARD_H;

  const flush = () => {
    if (!page.length) return;
    pages.push({
      title: pages.length === 0 ? title : `${title} (cont.)`,
      isContinuation: pages.length > 0,
      initiatives: page,
      cardH: overviewCardHeight(page.length, { ...opts, minRequired }),
    });
    page = [];
    minRequired = OVERVIEW_MIN_CARD_H;
  };

  list.forEach((initiative) => {
    const vision = detailSource(initiative.vision, initiative.vision_raw);
    const need = overviewCardHeightForVision(vision, opts);
    if (page.length && need > minRequired + 1e-6) flush();
    page.push(initiative);
    minRequired = Math.max(minRequired, need);
    const perPage = overviewCardsPerPage(opts);
    if (page.length >= perPage) flush();
  });
  flush();
  return pages;
}

// ---------------------------------------------------------------------------
// Work under other initiatives
//
// An L1 the pillar does not own (parse_jira.py `owned: false`) is on the plan only
// because one of the pillar's L2s sits under it. Two layouts, chosen by the user
// and carried as pillar_data.json `other_initiatives`:
//
// - 'separate' (default): the overview's cards and the pillar's roadmap hold only
//   the pillar's own L1s. The overview closes with a band naming the work done
//   outside them. The host L1s get their own roadmap slide, and their L2s share
//   one detail section whose cards name the host instead of showing a host
//   Vision header. Another team's L1 never reads as one of ours.
// - 'inline': every L1 is drawn as one of the pillar's initiatives, as before
//   `owned` existed.

const OTHER_INITIATIVE_LAYOUTS = ['separate', 'inline'];
const DEFAULT_OTHER_INITIATIVES = 'separate';

// { layout, owned, hosts }. layout is 'none' when every L1 is the pillar's own.
// 'separate' needs at least one L1 of the pillar's own to lead with; without one
// it falls back to 'inline' (fallback: true) rather than open on empty slides.
function splitInitiatives(data) {
  const all = (data && data.initiatives) || [];
  const hosts = all.filter((init) => init.owned === false && (init.capabilities || []).length > 0);
  if (!hosts.length) return { layout: 'none', owned: all, hosts: [], fallback: false };
  const owned = all.filter((init) => !hosts.includes(init));
  const chosen = OTHER_INITIATIVE_LAYOUTS.includes(data.other_initiatives)
    ? data.other_initiatives
    : DEFAULT_OTHER_INITIATIVES;
  if (chosen === 'inline' || !owned.length) {
    return { layout: 'inline', owned: all, hosts: [], fallback: chosen !== 'inline' };
  }
  return { layout: 'separate', owned, hosts, fallback: false };
}

// ---------- Capability groups ----------
// An L2's `h2. Capability Group` section (parse_jira.py puts it on the
// capability as `group`) names a set of capabilities that ship together — e.g.
// "NextGen Carbon CA Climate". The roadmap draws each group as its OWN lane
// under the same L1: same swimlane colour, the L1 name as the chip's eyebrow,
// the group name as the chip's name. Consecutive same-colour lanes therefore
// read as sub-bands inside that L1's band.
//
// Capabilities with no group are NOT invented into one. They follow the groups
// in a single trailing lane that is labelled with the L1 name exactly as a
// whole lane is today, so an initiative where nobody filled the section in
// renders byte-for-byte as it did before groups existed. That no-change
// property is what the regression test pins.
// A defensive cap on a pathological Jira value, NOT a width budget: the chip
// fits the text itself (generate.js fitTextToBox + its font step-down). 48 was
// a width guess and it clipped a real group name that is 49 characters long
// ("Sustainability Intelligent Projects Customer Zero") one character short of
// whole, which the fitter would otherwise have rendered in full.
const CAPABILITY_GROUP_MAX_CHARS = 120;

function groupKeyOf(capability) {
  const raw = capability && capability.group;
  const text = typeof raw === 'string' ? raw.trim() : '';
  return text || null;
}

// Groups in order of FIRST APPEARANCE among the capabilities, never alphabetical:
// the order of `initiatives[].capabilities` is the order the TPM arranged in
// pillar_data.json, and re-sorting here would silently override it. The
// ungrouped lane is always last and carries `group: null`.
function capabilityGroupLanes(capabilities) {
  const lanes = [];
  const byGroup = new Map();
  const ungrouped = [];
  (capabilities || []).forEach((capability) => {
    const key = groupKeyOf(capability);
    if (key === null) {
      ungrouped.push(capability);
      return;
    }
    if (!byGroup.has(key)) {
      const lane = { group: key, capabilities: [] };
      byGroup.set(key, lane);
      lanes.push(lane);
    }
    byGroup.get(key).capabilities.push(capability);
  });
  if (ungrouped.length) lanes.push({ group: null, capabilities: ungrouped });
  return lanes;
}

// The capabilities of one initiative, reordered so every group's members are
// adjacent and in lane order. Used for the DETAIL slides, so a reader meets the
// capabilities there in the same order the roadmap put them in.
function capabilitiesByGroup(capabilities) {
  return capabilityGroupLanes(capabilities).flatMap((lane) => lane.capabilities);
}

// The plan lanes one initiative contributes. `itemsFor(capability)` is the
// caller's plan-item builder (generate.js keeps the pptxgenjs-adjacent part).
// An initiative whose capabilities carry no group at all yields exactly ONE
// lane, with no eyebrow — identical to the pre-groups shape.
function planLanesForInitiative(initiative, itemsFor) {
  const lanes = capabilityGroupLanes(initiative.capabilities);
  const single = lanes.length === 1 && lanes[0].group === null;
  return lanes.map((lane) => ({
    name: single ? initiative.name : truncate(lane.group || initiative.name, CAPABILITY_GROUP_MAX_CHARS),
    eyebrow: single || lane.group === null ? undefined : initiative.name,
    color: initiative.color,
    items: lane.capabilities.flatMap((capability) => itemsFor(capability)),
  })).filter((lane) => lane.items.length > 0);
}

// The overview band's rows: one per host L1 (its name, then our L2s under it),
// then one per pillar we deliver L3s to (planned inbound asks only).
//
// A host row takes its L1's swimlane colour, linking it to the host roadmap,
// unless one of the pillar's own L1s on the overview has that colour (the
// palette cycles after four); it is then null and drawn neutral.
function otherWorkRows(hosts, inbound, ownColors = []) {
  const taken = new Set(ownColors);
  const rows = (hosts || []).map((init) => ({
    kind: 'host',
    key: init.key,
    color: taken.has(init.color) ? null : init.color,
    eyebrow: init.name || init.key,
    text: (init.capabilities || []).map((c) => [c.name, c.key && `(${c.key})`].filter(Boolean).join(' ')).join('  ·  '),
  }));
  askPillars(inbound).forEach((pillar) => {
    const l2s = [];
    (inbound || [])
      .filter((a) => isPlannedAsk(a) && a.asking_pillar === pillar)
      .forEach((a) => {
        const name = a.l2_name || a.l2_key || NO_L2;
        if (!l2s.includes(name)) l2s.push(name);
      });
    rows.push({
      kind: 'asks',
      pillar,
      eyebrow: `Supporting ${pillar || 'another pillar'}`,
      text: `our L3s on ${l2s.join('  ·  ')}`,
    });
  });
  return rows;
}

const OTHER_BAND_HEAD_H = 0.34;
const OTHER_BAND_ROW_H = 0.42;
const OTHER_BAND_GAP = 0.1;
// Cards sharing a page with the band keep at least this height (three lines of
// Vision) rather than the bare readable minimum.
const OTHER_BAND_CARD_MIN_H = 1.2;

// How many band rows fit in `maxH`; when not all do, the last slot becomes a
// "+N more" row so nothing is dropped silently. `height` is the band's full
// height including its heading. null when not even one row fits.
function otherBandLayout(rows, maxH) {
  const list = rows || [];
  if (!list.length) return { rows: [], more: 0, height: 0 };
  const slot = OTHER_BAND_ROW_H + OTHER_BAND_GAP;
  const fit = Math.floor((maxH - OTHER_BAND_HEAD_H + 1e-9) / slot);
  if (fit < 1) return null;
  const shown = list.length <= fit ? list : list.slice(0, fit - 1);
  const more = list.length - shown.length;
  return { rows: shown, more, height: OTHER_BAND_HEAD_H + (shown.length + (more ? 1 : 0)) * slot };
}

// Overview pages for the 'separate' layout: the pillar's own L1 cards, with the
// band of outside work under the LAST page's cards when every row fits there
// with those cards still OTHER_BAND_CARD_MIN_H tall. Otherwise the band gets a
// "(cont.)" page of its own, where it has the full height: a shared band is never
// cut down to a "+N more" stub.
function overviewPagesWithBand(owned, rows, title, opts = {}) {
  const pages = overviewPagesForVisions(owned, title, opts);
  if (!rows || !rows.length) return pages;
  const top = opts.top !== undefined ? opts.top : OVERVIEW_TOP;
  const bottom = opts.bottom !== undefined ? opts.bottom : OVERVIEW_BOTTOM;
  const gap = opts.gap !== undefined ? opts.gap : OVERVIEW_CARD_GAP;
  const last = pages[pages.length - 1];
  if (last) {
    const k = last.initiatives.length;
    const room = bottom - top - k * OTHER_BAND_CARD_MIN_H - k * gap;
    const band = otherBandLayout(rows, room);
    if (band && !band.more) {
      last.cardH = overviewCardHeight(k, { ...opts, bottom: bottom - band.height });
      // Directly under the cards: a sparse page keeps the band next to them
      // rather than pinned to the bottom.
      last.band = { ...band, top: top + k * last.cardH + (k - 1) * gap + OTHER_BAND_GAP };
      return pages;
    }
  }
  pages.push({
    title: pages.length ? `${title} (cont.)` : title,
    isContinuation: pages.length > 0,
    initiatives: [],
    cardH: 0,
    band: { ...otherBandLayout(rows, bottom - top), top },
  });
  return pages;
}

// Slide titles for the host L1 slides. The roadmap title is 28pt across the
// full width and a "(cont.)" may follow it, so a long pillar name drops "our
// L2s" rather than wrap into the month headers.
const OTHER_TITLE_MAX_CHARS = 60;
function otherInitiativeTitles(pillar, quarter) {
  const full = `${pillar} — ${quarter}: our L2s under other initiatives`;
  return {
    roadmap: full.length <= OTHER_TITLE_MAX_CHARS ? full : `${pillar} — ${quarter}: under other initiatives`,
    detail: `${pillar} — our L2s under other initiatives`,
  };
}

// Detail pages for the pillar's L2s under other L1s: one shared section, four
// cards a page, no Vision header (the host's Vision is not the pillar's to
// present). Each capability carries `hostL1` so its card can name the host.
function hostedDetailPages(hosts, title) {
  const capabilities = (hosts || []).flatMap((init) =>
    // Grouped, exactly as the host ROADMAP lane orders them (generate.js builds
    // that lane with capabilitiesByGroup too). Walking init.capabilities raw here
    // left the hosted detail section in a different order from the lane it
    // describes, while owned initiatives reordered both.
    capabilitiesByGroup(init.capabilities).map((c) => ({
      ...c,
      hostL1: { key: init.key, name: init.name, url: init.url },
    }))
  );
  // Four cards a page; a lone leftover is folded back by starting with three.
  const first = capabilities.length > 4 && capabilities.length % 4 === 1 ? 3 : 4;
  return detailSlidesFor({ name: title, capabilities }, first, 4).map((page) => ({
    ...page,
    showHeader: false,
    headerVision: '',
  }));
}

// A hosted card's title line: our L2's name, then the L1 that hosts it. The host
// gives way first, down to just its key, so the L2 name keeps its room; only then
// is the name shortened. Widths use the deck's one character estimate.
function hostedCardTitle(name, host, boxW, nameFont = 13, hostFont = 10) {
  const width = (text, font) => (String(text).length * font * CHAR_W_RATIO) / 72;
  const full = host.name ? `   under ${host.name} (${host.key})` : `   under ${host.key}`;
  const short = `   under ${host.key}`;
  const nameText = String(name || '');
  const hostText = width(nameText, nameFont) + width(full, hostFont) <= boxW ? full : short;
  const nameRoom = Math.max(0.5, boxW - width(hostText, hostFont));
  const maxChars = Math.max(4, Math.floor((nameRoom * 72) / (nameFont * CHAR_W_RATIO)));
  return { name: truncate(nameText, maxChars), host: hostText };
}



function detailSource(primary, raw) {
  const p = primary == null ? '' : String(primary).trim();
  const r = raw == null ? '' : String(raw).trim();
  if (!p && !r) return 'Not documented in Jira';
  if (!p) return r;
  if (!r) return p;
  return r.length >= p.length ? r : p;
}

// Pages hold references to the caller's capability objects, not copies. Treat a
// page's capabilities as read-only; mutating one mutates the source data too.
function paginate(items, perPage = DETAIL_CARDS_PER_SLIDE) {
  const list = items || [];
  const size = Math.trunc(perPage);
  // A zero or negative page size would never advance the loop and hang the
  // generator with no error. Fail loud instead — a computed size is the likely
  // source, and a silent hang is undiagnosable.
  if (!(size >= 1)) {
    throw new Error(`paginate() needs a page size of at least 1, got ${perPage}`);
  }
  if (list.length === 0) return [[]];
  const pages = [];
  for (let i = 0; i < list.length; i += size) {
    pages.push(list.slice(i, i + size));
  }
  return pages;
}

// detailSlidesFor() is defined after the text-fitting helpers (below).

// ---------- Text fitting ----------
// ONE character-width heuristic for the whole deck. generate.js used to carry
// its own copy (estPlanLines); it now calls estLines() here so the measuring
// pass, the per-bar fitter and the regression tests can never disagree about how
// wide a string is.
//
// The model: a character averages CHAR_W_RATIO * fontSize wide, a line is
// LINE_H_RATIO * fontSize tall (both in points, converted to inches), and words
// wrap greedily. It is an estimate, not a font metric — which is precisely why
// everything that depends on it must depend on the SAME estimate.

const CHAR_W_RATIO = 0.55;
const LINE_H_RATIO = 1.2;
const TEXT_FIT_EPS = 1e-9;

function charsPerLine(boxW, fontSize) {
  const avgCharW = (fontSize * CHAR_W_RATIO) / 72;
  return Math.max(5, Math.floor(boxW / avgCharW));
}

// Greedy wrap of `text` into `boxW` at `fontSize`. Reports the line count AND
// the longest resulting line, because a single unbreakable word longer than the
// box overflows horizontally even when the line count is fine.
function wrapEstimate(text, boxW, fontSize) {
  const cpl = charsPerLine(boxW, fontSize);
  const lineH = (fontSize * LINE_H_RATIO) / 72;
  const words = String(text == null ? '' : text).split(' ');
  let lines = 1;
  let len = 0;
  let longest = 0;
  words.forEach((w) => {
    const wl = w.length + 1;
    if (len + wl > cpl && len > 0) {
      if (len > longest) longest = len;
      lines++;
      len = w.length + 1;
    } else {
      len += wl;
    }
  });
  if (len > longest) longest = len;
  // `len` carries a trailing space for every word; the rendered line is one
  // character shorter than the accumulator.
  return { lines, cpl, lineH, maxLineChars: Math.max(0, longest - 1) };
}

function estLines(text, boxW, fontSize) {
  return wrapEstimate(text, boxW, fontSize).lines;
}

// True when `text` fits `boxW` x `boxH` at `fontSize`: the wrapped lines are no
// taller than the box AND no line is wider than the box.
function textFitsBox(text, boxW, boxH, fontSize) {
  const m = wrapEstimate(text, boxW, fontSize);
  return m.lines * m.lineH <= boxH + TEXT_FIT_EPS && m.maxLineChars <= m.cpl;
}

// Shortest-sufficient truncation: step back one WORD at a time (falling back to
// one character at a time once no spaces remain), appending an ellipsis, until
// `fits` accepts the result. Returns '' only when not even a lone ellipsis fits,
// so the caller never receives text that overflows.
function truncateToFit(text, fits) {
  let candidate = String(text == null ? '' : text).trim();
  if (candidate === '' || fits(candidate)) return candidate;
  while (candidate.length > 0) {
    const space = candidate.lastIndexOf(' ');
    candidate = space > 0 ? candidate.slice(0, space) : candidate.slice(0, candidate.length - 1);
    candidate = candidate.replace(/[\s,;:.\u2013\u2014(\-]+$/, '');
    if (candidate === '') break;
    if (fits(`${candidate}\u2026`)) return `${candidate}\u2026`;
  }
  return fits('\u2026') ? '\u2026' : '';
}

// Truncate `text` so it fits `boxW` x `boxH` at a FIXED `fontSize`. Used for the
// detail-slide narrative boxes (initiative Vision, capability Scope), which have
// a font size chosen by the card
// geometry. `opts.reserveChars` accounts for an inline bold prefix rendered in
// the same box (e.g. "Vision  ").
function fitTextToBox(text, boxW, boxH, fontSize, opts = {}) {
  const reserve = Math.max(0, Math.trunc(opts.reserveChars || 0));
  const w = Math.max(0.05, boxW);
  const h = Math.max(0, boxH);
  const fits = (candidate) =>
    textFitsBox(reserve > 0 ? `${'X'.repeat(reserve)} ${candidate}` : candidate, w, h, fontSize);
  return truncateToFit(text, fits);
}

function narrativeFitsInBox(text, boxW, boxH, fontSize, opts = {}) {
  const reserve = Math.max(0, Math.trunc(opts.reserveChars || 0));
  const candidate = String(text == null ? '' : text).trim();
  const probe = reserve > 0 ? `${'X'.repeat(reserve)} ${candidate}` : candidate;
  return textFitsBox(probe, boxW, boxH, fontSize);
}

function longestNarrativePrefix(text, boxW, boxH, fontSize, opts = {}) {
  const s = String(text == null ? '' : text).trim();
  const fits = (candidate) => narrativeFitsInBox(candidate, boxW, boxH, fontSize, opts);
  if (!s || fits(s)) return { head: s, tail: '' };
  const words = s.split(/\s+/);
  for (let n = words.length - 1; n >= 1; n--) {
    const head = words.slice(0, n).join(' ');
    if (fits(head)) return { head, tail: words.slice(n).join(' ').trim() };
  }
  for (let n = s.length - 1; n >= 1; n--) {
    const head = s.slice(0, n);
    if (fits(head)) return { head, tail: s.slice(n).trim() };
  }
  return { head: s, tail: '' };
}

// Split a narrative into chunks that each fit their box at a fixed font size.
// Used for initiative Vision headers and capability Scope bodies instead of
// ellipsis truncation.
function splitNarrativeIntoChunks(text, boxW, boxH, fontSize, opts = {}) {
  const chunks = [];
  let rest = String(text == null ? '' : text).trim();
  if (!rest) return [''];
  while (rest) {
    if (narrativeFitsInBox(rest, boxW, boxH, fontSize, opts)) {
      chunks.push(rest);
      break;
    }
    const { head, tail } = longestNarrativePrefix(rest, boxW, boxH, fontSize, opts);
    chunks.push(head);
    rest = tail;
    if (!tail) break;
  }
  return chunks;
}

function detailBodyBandHeight(cardH) {
  return Math.max(0, cardH - DETAIL_TITLE_BAND_H - DETAIL_FOOTER_BAND_H);
}

function minCardHeightForScope(scope, opts = {}) {
  const bodyW = opts.bodyW !== undefined ? opts.bodyW : DETAIL_BODY_TEXT_W;
  const fontSize = opts.fontSize !== undefined ? opts.fontSize : DETAIL_BODY_FONT_SIZE;
  const reserveChars = opts.reserveChars !== undefined ? opts.reserveChars : DETAIL_SCOPE_PREFIX_CHARS;
  const text = String(scope == null ? '' : scope).trim() || 'Not documented in Jira';
  let lo = DETAIL_TITLE_BAND_H + DETAIL_FOOTER_BAND_H + 0.05;
  let hi = DETAIL_CARD_MAX_H;
  const fits = (cardH) => {
    const bodyH = detailBodyBandHeight(cardH);
    return narrativeFitsInBox(text, bodyW, bodyH, fontSize, { reserveChars });
  };
  if (!fits(hi)) return hi;
  while (hi - lo > 0.02) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  return Math.max(DETAIL_TITLE_BAND_H + DETAIL_FOOTER_BAND_H + DETAIL_MIN_MIDDLE_H, hi);
}

function expandCapabilityCards(capability) {
  const scope = detailSource(capability.scope, capability.scope_raw);
  const maxBodyH = detailBodyBandHeight(DETAIL_CARD_MAX_H);
  const chunks = splitNarrativeIntoChunks(scope, DETAIL_BODY_TEXT_W, maxBodyH, DETAIL_BODY_FONT_SIZE, {
    reserveChars: DETAIL_SCOPE_PREFIX_CHARS,
  });
  return chunks.map((chunk, index) => ({
    ...capability,
    detailScope: chunk,
    scopeContinuation: index > 0,
  }));
}

function detailCardsStartY(showHeader) {
  let y = DETAIL_SLIDE_TOP;
  if (showHeader) y += DETAIL_HEADER_H + DETAIL_CARD_GAP;
  return y;
}

function detailPageCardHeight(showHeader, count, requiredHeights) {
  const startY = detailCardsStartY(showHeader);
  const remaining = DETAIL_SLIDE_BOTTOM - startY - DETAIL_CARD_GAP * Math.max(0, count - 1);
  const needed = Math.max(...requiredHeights);
  const even = count > 0 ? remaining / count : remaining;
  return Math.min(DETAIL_CARD_MAX_H, Math.max(needed, even));
}

function takeDetailPageCards(cards, startIndex, showHeader) {
  if (startIndex >= cards.length) return 0;
  const card = cards[startIndex];
  if (card.scopeContinuation) return 1;
  const y = detailCardsStartY(showHeader);
  const avail = DETAIL_SLIDE_BOTTOM - y;
  const firstNeed = minCardHeightForScope(card.detailScope);
  if (firstNeed > DETAIL_TWO_UP_MAX_CARD_H || firstNeed > avail - 1e-6) return 1;
  if (startIndex + 1 >= cards.length) return 1;
  const second = cards[startIndex + 1];
  if (second.scopeContinuation) return 1;
  const secondNeed = minCardHeightForScope(second.detailScope);
  const twoNeed = firstNeed + DETAIL_CARD_GAP + secondNeed;
  if (twoNeed <= avail + 1e-6 && firstNeed <= DETAIL_TWO_UP_MAX_CARD_H && secondNeed <= DETAIL_TWO_UP_MAX_CARD_H) {
    return 2;
  }
  return 1;
}

// Pages pack capability cards (and initiative Vision headers) so narrative text
// fits at readable fixed font sizes, spilling onto "(cont.)" slides or scope
// continuation cards rather than ellipsis truncation.
//
// SINGLE-NARRATIVE MODEL: an initiative has a vision and no scope; a capability
// has a scope and no vision. See scripts/parse_jira.py.
function detailSlidesFor(initiative, perPage = DETAIL_CARDS_PER_SLIDE, contPerPage) {
  void perPage;
  void contPerPage;
  const initiativeName = initiative.name || 'Initiative';
  const headerVisionFull = detailSource(initiative.vision, initiative.vision_raw);
  const headerBox = singleBox(DETAIL_HEADER_H, { topPad: 0.1, bottomPad: 0.1 });
  const visionChunks = splitNarrativeIntoChunks(
    headerVisionFull,
    DETAIL_HEADER_TEXT_W,
    headerBox.h,
    DETAIL_HEADER_FONT_SIZE,
    { reserveChars: DETAIL_VISION_PREFIX_CHARS }
  );

  const cards = (initiative.capabilities || []).flatMap(expandCapabilityCards);
  const pages = [];
  let visionIndex = 0;
  let cardIndex = 0;

  const pushPage = ({ showHeader, headerVision, headerContinuation, pageCards }) => {
    const required = pageCards.map((c) => minCardHeightForScope(c.detailScope));
    const cardH =
      pageCards.length > 0
        ? detailPageCardHeight(showHeader, pageCards.length, required)
        : DETAIL_HEADER_H;
    pages.push({
      title: pages.length === 0 ? initiativeName : `${initiativeName} (cont.)`,
      isContinuation: pages.length > 0,
      showHeader,
      headerVision: showHeader ? headerVision : '',
      headerContinuation: !!headerContinuation,
      capabilities: pageCards,
      cardH,
    });
  };

  if (!cards.length && !headerVisionFull) {
    return [
      {
        title: initiativeName,
        isContinuation: false,
        showHeader: true,
        headerVision: headerVisionFull,
        headerContinuation: false,
        capabilities: [],
        cardH: DETAIL_CARD_MAX_H,
      },
    ];
  }

  while (visionIndex < visionChunks.length || cardIndex < cards.length) {
    const showHeader = visionIndex < visionChunks.length;
    const headerVision = showHeader ? visionChunks[visionIndex] : '';
    const headerContinuation = showHeader && visionIndex > 0;
    if (showHeader) visionIndex += 1;

    const pageCards = [];
    if (cardIndex < cards.length) {
      const take = takeDetailPageCards(cards, cardIndex, showHeader);
      for (let j = 0; j < take && cardIndex < cards.length; j++) {
        pageCards.push(cards[cardIndex]);
        cardIndex += 1;
      }
    }

    if (!showHeader && !pageCards.length) break;
    pushPage({ showHeader, headerVision, headerContinuation, pageCards });
  }

  if (!pages.length) {
    pages.push({
      title: initiativeName,
      isContinuation: false,
      showHeader: true,
      headerVision: headerVisionFull,
      headerContinuation: false,
      capabilities: [],
      cardH: DETAIL_CARD_MAX_H,
    });
  }

  return pages;
}

// Which of two candidate label fits is better: the one that keeps more of the
// label, tie-broken by the larger font size. Used to choose between the
// inline-badge and top-strip bar layouts per bar — the strip is wider but costs
// vertical room, so which one wins depends on the bar's own proportions.
function betterBarLabelFit(candidate, incumbent) {
  if (!incumbent) return true;
  if (candidate.text.length !== incumbent.text.length) {
    return candidate.text.length > incumbent.text.length;
  }
  return candidate.fontSize > incumbent.fontSize;
}

const BAR_LABEL_MAX_FONT = 10;
const BAR_LABEL_MIN_FONT = 6;

// Fit ONE plan bar's capability label into that bar's own usable area.
//
// The slide-level font search sizes ROWS; it says nothing about whether a given
// label fits the bar it is drawn in. A bar is separately capped by
// PLAN_MAX_SLOT_H and its width by the column width, so with six columns a
// 45-character label at 10pt wanted eight lines in a 0.6" bar — and pptxgenjs
// does not clip, so it drew outside the shape. This is the per-bar check.
//
// Searches down from `maxFontSize` to `minFontSize`; if the label still does not
// fit at the minimum it is truncated (on a word boundary where possible) so the
// returned `text` is GUARANTEED to fit `usableW` x `usableH`.
function fitBarLabel(label, usableW, usableH, opts = {}) {
  const maxFont = opts.maxFontSize !== undefined ? opts.maxFontSize : BAR_LABEL_MAX_FONT;
  const minFont = opts.minFontSize !== undefined ? opts.minFontSize : BAR_LABEL_MIN_FONT;
  const step = opts.step !== undefined ? opts.step : 0.5;
  const w = Math.max(0.05, usableW);
  const h = Math.max(0, usableH);
  const full = String(label == null ? '' : label).trim();
  if (full === '') return { text: '', fontSize: maxFont, lines: 0, truncated: false };

  const top = Math.max(maxFont, minFont);
  for (let fs = top; fs >= minFont - 1e-6; fs -= step) {
    if (textFitsBox(full, w, h, fs)) {
      return { text: full, fontSize: fs, lines: estLines(full, w, fs), truncated: false };
    }
  }

  const fs = minFont;
  const text = truncateToFit(full, (candidate) => textFitsBox(candidate, w, h, fs));
  return {
    text,
    fontSize: fs,
    lines: text === '' ? 0 : estLines(text, w, fs),
    truncated: true,
  };
}

// ---------- Plan slide fitting ----------
// The plan slide draws each initiative as a swimlane of stacked bars. Two
// numbers must agree or bars run off the slide: the SLOT COUNT used to size a
// row, and the slot count the draw loop actually stacks. They are computed here,
// once, and generate.js consumes this plan rather than re-deriving it — a row
// sized from a column-depth estimate while the draw loop stacks row-pinned
// EAP/GA pairs into higher slots is exactly how bars ended up past the legend.

// ---------- Plan milestone badge ----------
// The EAP/GA chip is a FIXED size on EVERY bar, independent of the bar's chosen
// font size and of which label layout (inline or top strip) the bar uses.
//
// It used to scale with the bar's font (Math.max(0.16, fontSize * 0.024)) and was
// then clamped per layout, so a bar that won the inline layout at 10pt drew a
// 0.24" chip while a strip bar next to it drew 0.10" — the same milestone in two
// visibly different sizes, and the large one squeezed the label into a narrow
// strip. 0.16" is the low end the top strip already used, and it is below
// PLAN_MIN_SLOT_H so the chip fits even the shortest bar the plan can produce.
const PLAN_BADGE_H = 0.16;
const PLAN_BADGE_ASPECT = 2.4;
const PLAN_BADGE_W = PLAN_BADGE_H * PLAN_BADGE_ASPECT; // 0.384"
// Badge text ("EAP" / "GA") at this size fits inside the chip above — asserted in
// test/plan-label-fit.test.js rather than left to the constant's say-so.
const PLAN_BADGE_FONT = 6;

// Two lines of the minimum 6pt bar font plus the vertical pad: 2*(6*1.2)/72 +
// 0.09. A one-line minimum (it was 0.17) packed more bars onto a slide but gave
// every bar in a dense lane a single line, so any L2 whose summary runs past
// ~40 characters was ellipsized. Holding two lines makes planRowLayout report
// `fits: false` sooner, which spills to another (cont.) slide instead of
// shrinking the bars — more slides, readable titles.
const PLAN_MIN_SLOT_H = 0.29;
const PLAN_MAX_SLOT_H = 0.6;
const FIT_EPS = 1e-6;

// The month column an item is drawn in: the GA milestone's column if there is
// one, else the earliest milestone column, else the item's explicit
// deliveryMonth, else the last column.
function deliveryColumnOf(item, nColumns) {
  const ms = item.milestones || (item.badge ? [{ month: item.startMonth, kind: item.badge }] : []);
  if (ms.length) {
    const ga = ms.find((m) => m.kind === 'GA');
    return ga ? ga.month : Math.min(...ms.map((m) => m.month));
  }
  return item.deliveryMonth !== undefined ? item.deliveryMonth : nColumns - 1;
}

// Assign every item a (column, vertical slot). Each column fills top-down
// independently; items sharing a `row` key are pinned to the SAME slot across
// their columns so a split EAP/GA capability stays on one horizontal line.
// That pinning is what makes nSlots able to exceed the deepest single column,
// so nSlots — not column depth — is the number a row must be sized for.
function assignPlanSlots(items, nColumns) {
  const list = items || [];
  const slotOfItem = new Array(list.length);
  const colOfItem = list.map((it) => deliveryColumnOf(it, nColumns));
  const occupiedByColumn = Array.from({ length: nColumns }, () => new Set());
  const groupedIndices = new Map();
  list.forEach((item, index) => {
    if (item.row === undefined) return;
    const key = `r${item.row}`;
    if (!groupedIndices.has(key)) groupedIndices.set(key, []);
    groupedIndices.get(key).push(index);
  });

  const assignedRows = new Set();
  list.forEach((item, index) => {
    const key = item.row === undefined ? null : `r${item.row}`;
    if (key && assignedRows.has(key)) return;
    const indices = key ? groupedIndices.get(key) : [index];
    // A spanAll item is one bar drawn across every column. It occupies the slot
    // in every column so a dated bar cannot land on top of it.
    const span = indices.some((itemIndex) => list[itemIndex].spanAll);
    const columns = span
      ? Array.from({ length: nColumns }, (_, i) => i)
      : [...new Set(indices.map((itemIndex) => colOfItem[itemIndex]))];
    let slot = 0;
    while (columns.some((column) => occupiedByColumn[column].has(slot))) slot++;
    indices.forEach((itemIndex) => {
      slotOfItem[itemIndex] = slot;
    });
    columns.forEach((column) => occupiedByColumn[column].add(slot));
    if (key) assignedRows.add(key);
  });

  const nSlots = Math.max(1, ...slotOfItem.map((slot) => slot + 1));
  return { colOfItem, slotOfItem, nSlots };
}

function planItemGroups(items) {
  const groups = [];
  const byRow = new Map();
  (items || []).forEach((item) => {
    if (item.row === undefined) {
      groups.push([item]);
      return;
    }
    const key = `r${item.row}`;
    if (!byRow.has(key)) {
      const group = [];
      byRow.set(key, group);
      groups.push(group);
    }
    byRow.get(key).push(item);
  });
  return groups;
}

function splitPlanInitiative(initiative, fitsItems) {
  const groups = planItemGroups(initiative.items);
  const pages = [];
  let offset = 0;
  while (offset < groups.length) {
    let end = groups.length;
    let fitted = false;
    while (end > offset) {
      const items = groups.slice(offset, end).flat();
      if (fitsItems(items)) {
        pages.push({ ...initiative, items });
        offset = end;
        fitted = true;
        break;
      }
      end--;
    }
    if (!fitted) {
      throw new Error(
        `Plan capability row in initiative "${initiative.name || ''}" cannot fit on a slide`
      );
    }
  }
  return pages;
}

// ---------- Bar-label links: text run -> shape ----------
// WHY THIS EXISTS, and why it cannot be done in generate.js.
//
// A hyperlink on a TEXT RUN is restyled by the reader, not by us. pptxgenjs
// writes the run's own colour and `u="none"`, and PowerPoint honours both --
// but Google Slides, which is where these decks are actually read, discards
// them on import and repaints every linked run in its theme hyperlink blue with
// an underline. On a green or blue swimlane bar that is both unreadable and, at
// one link per bar, pure noise. Checking the .pptx XML does NOT catch this: the
// file is correct and the renderer overrides it.
//
// A hyperlink on the SHAPE carries no text styling in either reader -- and
// pptxgenjs already writes one: for a linked text box it emits `a:hlinkClick`
// inside `p:cNvPr` AND inside every run's `a:rPr`. The shape link is all that is
// needed, so the run-level copy is removed afterwards, in group.js, which
// already unpacks and repacks the deck. The bar stays clickable; only the run
// that made Slides repaint it goes away.
//
// Only plan-item shapes are touched (`IT_<n>`, the objectName generate.js tags
// every bar shape with). The deck's other links -- an initiative key, an ask
// row's ticket, a detail card's chip -- are SUPPOSED to look like links, and
// they are left exactly as they are.
const SHAPE_NAME_RE = /<p:cNvPr\b[^>]*\bname="([^"]*)"/;
// Matches BOTH forms. The shape-level link pptxgenjs writes into p:cNvPr is
// self-closing, but the run-level one is a PAIRED element: it wraps an
// `a:extLst` carrying Microsoft's `ahyp:hlinkClr` extension (the "use the text
// colour, not the hyperlink colour" hint that PowerPoint honours and Google
// Slides ignores). A self-closing-only pattern silently matches nothing here,
// which is exactly the bug that let the blue links ship.
const RUN_LINK_RE = /<a:hlinkClick\b[^>]*?r:id="([^"]+)"[^>]*?(?:\/>|>[\s\S]*?<\/a:hlinkClick>)/g;

// True for the shapes generate.js tags as one plan item.
function isPlanItemShape(spXml) {
  const name = SHAPE_NAME_RE.exec(spXml || '');
  return !!name && /^IT_\d+$/.test(name[1]);
}

// Strip a plan-item shape's RUN-level hyperlink, keeping the shape-level one.
//
// Returns the rewritten XML, unchanged when there is nothing to strip. Refuses
// to strip when the shape has no `p:cNvPr` link of its own, because then the run
// is the only thing making the bar clickable and removing it would silently turn
// the link into plain text. pptxgenjs writes both, so that is a guard against a
// future change in pptxgenjs rather than a case seen today -- and it is the
// difference between "the link is unstyled" and "the link is gone".
function stripRunLinkFromShape(spXml) {
  const xml = typeof spXml === 'string' ? spXml : '';
  if (!isPlanItemShape(xml)) return xml;
  const bodyAt = xml.indexOf('<p:txBody>');
  if (bodyAt === -1) return xml;
  const head = xml.slice(0, bodyAt);
  const body = xml.slice(bodyAt);
  if (!new RegExp(RUN_LINK_RE.source).test(body)) return xml;
  // The shape must already carry the link before the run's copy may go.
  if (!/<p:cNvPr\b[^>]*>[\s\S]*?<a:hlinkClick/.test(head)) return xml;

  let cleanBody = body.replace(RUN_LINK_RE, '');
  // u="none" was only ever there to stop PowerPoint underlining the linked RUN.
  // With no run link left it is noise, and it would override a deliberate
  // underline if one is ever wanted on a bar label.
  cleanBody = cleanBody.replace(/(<a:(?:rPr|endParaRPr)\b[^>]*?)\su="none"/g, '$1');
  return head + cleanBody;
}

// ---------- L1 overview and visuals slides ----------
// The per-L1 block is three slides: this overview (Vision plus the brief
// fields), a visuals placeholder, then that L1's own roadmap. parse_jira.py puts
// the brief on `initiative.brief`; every field is independently optional,
// because a Jira template section that nobody filled in is the normal case and a
// deck should show the gap by leaving the block out, not by drawing an empty one.
//
// Order here is the order on the slide, and it is the order of the user's
// request, not alphabetical: Priorities, North Star Metric, Rationale, Partner
// Strategy.
const L1_BRIEF_FIELDS = [
  { key: 'priorities', label: 'Priorities' },
  { key: 'north_star', label: 'North Star Metric' },
  { key: 'rationale', label: 'Rationale for Initiative' },
  { key: 'partner_strategy', label: 'Partner Strategy' },
];

// The brief fields this L1 actually has, in slide order. A field holding only
// "TBD" IS kept: that is what the ticket says, and showing it is how the gap
// reaches the people who can close it. Only genuinely absent text is dropped.
function l1BriefBlocks(initiative) {
  const brief = (initiative && initiative.brief) || {};
  return L1_BRIEF_FIELDS.map((field) => ({
    key: field.key,
    label: field.label,
    text: typeof brief[field.key] === 'string' ? brief[field.key].trim() : '',
  })).filter((block) => block.text);
}

// Boxes for `count` brief cards inside `area`, left to right then down. A lone
// card in the last row spans the full width rather than leaving a hole beside
// it -- with four optional fields, an odd count is the common case, not the edge.
function briefGrid(count, area) {
  const { x, y, w, h } = area;
  const gap = area.gap !== undefined ? area.gap : 0.18;
  const columns = area.columns !== undefined ? area.columns : 2;
  if (!count) return [];
  const rows = Math.ceil(count / columns);
  const rowH = (h - gap * (rows - 1)) / rows;
  const colW = (w - gap * (columns - 1)) / columns;
  const boxes = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / columns);
    const col = i % columns;
    const inRow = Math.min(columns, count - row * columns);
    const full = inRow === 1;
    boxes.push({
      x: full ? x : x + col * (colW + gap),
      y: y + row * (rowH + gap),
      w: full ? w : colW,
      h: rowH,
    });
  }
  return boxes;
}

// A Jira wiki link `[Label|https://...]` anywhere in `text`, or null. Used for
// the visuals slide's demo chip: the Vision Demo section is usually one link, so
// the slide shows it as a chip rather than rendering the markup as prose.
const WIKI_LINK_RE = /\[([^|\]\n]+)\|(https?:\/\/[^\]\s]+)\]/;
const BARE_URL_RE = /(https?:\/\/[^\s\]]+)/;

function firstLinkIn(text) {
  const body = typeof text === 'string' ? text : '';
  const wiki = WIKI_LINK_RE.exec(body);
  if (wiki) return { label: wiki[1].trim(), url: wiki[2] };
  const bare = BARE_URL_RE.exec(body);
  if (bare) return { label: bare[1], url: bare[1] };
  return null;
}

// ---------- Lane chip ----------
// The lane chip's geometry, shared between the renderer (generate.js draws the
// chip) and planRowLayout's row-height floor. They have to agree: the floor
// decides how short a row may be, and the renderer then has to fit the eyebrow
// AND the lane name inside that height. When they disagreed, a lane holding one
// or two bars got the bare 0.66" floor, a two-line eyebrow took 0.36" of it, and
// the ~0.20" left held a single 8pt line -- so a capability group name that
// needs two ("Sustainability Intelligent Projects Customer Zero") was ellipsized
// even at the font floor meant to keep it whole.
const LANE_EYEBROW_FS = 8.5;
const LANE_EYEBROW_LINE_H = 0.18;
// The step-down floor in generate.js's chip, and the number of lines of it the
// row must leave room for.
const LANE_NAME_MIN_FONT = 8;
const LANE_NAME_MIN_LINES = 2;
// Vertical padding the chip spends outside its text (0.04 above the name plus
// 0.04 below), and the floor for a lane with no eyebrow at all.
const LANE_CHIP_PAD = 0.08;
const LANE_ROW_MIN_H = 0.66;

// The chip's text width, given the plan's label column. One definition, because
// both the eyebrow measurement and the renderer need the same number.
function laneNameW(labelW) {
  return labelW - 0.28;
}

// 0 for a lane with no eyebrow, else 1 or 2 -- the renderer lets a long L1 name
// take a second line rather than cut it, so the floor has to know which.
function laneEyebrowLines(eyebrow, nameW) {
  if (!eyebrow) return 0;
  const text = String(eyebrow).toUpperCase();
  const oneLine = fitTextToBox(text, nameW * 0.8, LANE_EYEBROW_LINE_H, LANE_EYEBROW_FS);
  return oneLine === text ? 1 : 2;
}

// How tall a row must be for its chip to draw an `eyebrowLines`-line eyebrow and
// still leave LANE_NAME_MIN_LINES lines for the lane name at the smallest font
// the chip steps down to. Never below LANE_ROW_MIN_H, which is what a chip with
// no eyebrow has always had.
function laneChipMinRowH(eyebrowLines) {
  const nameH = (LANE_NAME_MIN_LINES * LANE_NAME_MIN_FONT * 1.2) / 72 + 0.02;
  return Math.max(
    LANE_ROW_MIN_H,
    LANE_CHIP_PAD + LANE_EYEBROW_LINE_H * (eyebrowLines || 0) + nameH
  );
}

// Lay out the rows of one plan slide and report exactly where the lowest bar
// ends up. `slotsByRow[i]` is the slot count from assignPlanSlots;
// `naturalSlotH[i]` is that row's preferred bar height at the current font size.
//
// Scale is solved exactly (bar gaps are fixed, only slot heights scale) and is
// allowed to be BELOW 1 — rows must be able to shrink, not only grow, or content
// that overflows simply draws past the slide edge. Slot height is clamped to
// [minSlotH, maxSlotH]; when the clamp binds, contentTotal exceeds the available
// space and `fits` comes back false so the caller can spill or fail instead of
// drawing off-slide.
function planRowLayout(slotsByRow, naturalSlotH, opts = {}) {
  const gridTop = opts.gridTop !== undefined ? opts.gridTop : 1.55;
  const gridBottom = opts.gridBottom !== undefined ? opts.gridBottom : 6.55;
  const rowGap = opts.rowGap !== undefined ? opts.rowGap : 0.1;
  const barGap = opts.barGap !== undefined ? opts.barGap : 0.09;
  const maxSlotH = opts.maxSlotH !== undefined ? opts.maxSlotH : PLAN_MAX_SLOT_H;
  const minSlotH = opts.minSlotH !== undefined ? opts.minSlotH : PLAN_MIN_SLOT_H;

  const nRows = slotsByRow.length;
  if (nRows === 0) {
    return { rows: [], scale: 1, fits: true, maxBarBottom: gridTop, gridBottom, availForRows: 0 };
  }
  const availForRows = gridBottom - gridTop - rowGap * (nRows - 1);

  const gapsTotal = slotsByRow.reduce((sum, n) => sum + barGap * Math.max(0, n - 1), 0);
  const slotMass = slotsByRow.reduce((sum, n, i) => sum + n * naturalSlotH[i], 0);
  // Exact solution of: sum(n_i * h_i * scale) + gapsTotal = availForRows
  const scale = slotMass > 0 ? (availForRows - gapsTotal) / slotMass : 1;

  const slotH = naturalSlotH.map((h) =>
    Math.min(Math.max(h * scale, minSlotH), Math.max(minSlotH, maxSlotH))
  );
  const rowContent = slotsByRow.map((n, i) => n * slotH[i] + barGap * Math.max(0, n - 1));
  const contentTotal = rowContent.reduce((sum, h) => sum + h, 0);

  // Leftover space used to become row padding, so one or two bars sat in a track
  // the height of the grid. Keep the row as tall as its bars. The rest of the
  // slide stays empty.
  // A one-bar row can be shorter than the wrapped initiative name. Hold a
  // minimum so the name stays inside the chip, and let pagination spill
  // before the labels collide.
  // A number, or one minimum PER ROW: a lane whose chip carries an eyebrow needs
  // a taller floor than a plain one (laneChipMinRowH), and a single scalar would
  // either starve the eyebrowed lanes or make every lane tall.
  const minRowHOpt = opts.minRowH !== undefined ? opts.minRowH : LANE_ROW_MIN_H;
  const minRowHAt = (i) =>
    Array.isArray(minRowHOpt)
      ? minRowHOpt[i] !== undefined
        ? minRowHOpt[i]
        : LANE_ROW_MIN_H
      : minRowHOpt;
  const rowHeights = rowContent.map((h, i) => Math.max(minRowHAt(i), h));

  const rows = [];
  let maxBarBottom = gridTop;
  let y = gridTop;
  for (let i = 0; i < nRows; i++) {
    const h = rowHeights[i];
    const usedH = rowContent[i];
    // Centre the stack in its row, but never push it below the row's own top:
    // when the row is exactly as tall as its bars there is no slack to spend, and
    // an unconditional top pad here would put the last bar of the last row past
    // gridBottom by exactly that pad.
    const stackTop = y + Math.max(0, (h - usedH) / 2);
    const barsBottom = stackTop + usedH;
    rows.push({ y, h, slotH: slotH[i], nSlots: slotsByRow[i], stackTop, barsBottom });
    if (barsBottom > maxBarBottom) maxBarBottom = barsBottom;
    y += h + rowGap;
  }

  return {
    rows,
    scale,
    slotH,
    rowHeights,
    contentTotal,
    availForRows,
    gridBottom,
    maxBarBottom,
    fits: maxBarBottom <= gridBottom + FIT_EPS,
  };
}

// ---------- Detail / coverage slide geometry ----------
// Pure functions describing the internal layout of the detail-slide capability
// cards and the coverage-slide blocks. generate.js calls these rather than
// duplicating the maths, so the geometry regression test actually guards the
// rendering code instead of re-deriving and comparing the same formula.

// Truncates `text` to at most `maxLen` characters, appending an ellipsis when
// cut. Used defensively anywhere raw Jira text (unbounded length) reaches a
// `wrap: false` text box, or a display line with a fixed neighbor.
function truncate(text, maxLen) {
  const s = String(text == null ? '' : text);
  if (s.length <= maxLen) return s;
  if (maxLen <= 1) return s.slice(0, Math.max(0, maxLen));
  return s.slice(0, maxLen - 1) + '…';
}

// XML 1.0 forbids every C0 control character except tab, newline and carriage
// return. pptxgenjs writes text into <a:t> verbatim — it neither strips nor
// escapes them — so a single \x0b in a Jira Vision yields a slide whose XML is
// not well formed, and nothing downstream notices: group.js splices the spTree
// by index without ever parsing it. PowerPoint then offers to repair the deck,
// or drops the slide. Text pasted out of Word carries these routinely, and
// Jira stores them without complaint.
//
// U+FFFE and U+FFFF are excluded for the same reason, as are unpaired
// surrogates: neither can be encoded as well-formed XML.
const XML_FORBIDDEN_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
const LONE_SURROGATE_RE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])([\uDC00-\uDFFF])/g;

// Strips the characters above from a string. Returns non-strings untouched so
// it is safe to map over a pptxgenjs options object.
function stripXmlForbidden(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(XML_FORBIDDEN_RE, '')
    .replace(LONE_SURROGATE_RE, (m, before) => (before === undefined ? '' : before));
}

// Deep variant for whatever shape is handed to slide.addText: a bare string, an
// array of text runs, or an options object carrying a hyperlink tooltip — all
// three end up in the slide XML.
function stripXmlForbiddenDeep(value) {
  if (typeof value === 'string') return stripXmlForbidden(value);
  if (Array.isArray(value)) return value.map(stripXmlForbiddenDeep);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = stripXmlForbiddenDeep(v);
    return out;
  }
  return value;
}

// normalize_date() can emit up to ~23 raw characters for an unparseable date
// (e.g. "TBD, waiting on legal t"); with four slots plus labels/separators
// that can run past 120 characters and straight through the link chips. The
// line renders wrap:false (unbounded), so each slot is capped here — the full
// untruncated date still lives in the underlying data.
//
// The cap is 13, not 12, because 13 is the longest display string parse_jira.py
// emits ON PURPOSE: a parsed date is "Nov 15, 2026" (12 characters) and a
// milestone that is planned but undated is "Planned — TBD" (13, em dash). At 12
// that second one clipped to "Planned — T…", so a card read "Beta Planned — T…"
// — the cap meant for runaway raw strings was eating a label the parser had
// deliberately shortened already. Anything past 13 is an unparseable raw string
// and is still cut.
const MILESTONE_SLOT_MAX_CHARS = 13;

// The strings parse_jira.py emits for a milestone slot that it understood.
// MILESTONE_SLOT_MAX_CHARS must never clip one of these; the test asserts it.
const MILESTONE_INTENDED_DISPLAYS = ['Planned — TBD', 'Nov 15, 2026'];

function milestoneLine(milestones) {
  const m = milestones || {};
  const part = (label, slot) =>
    `${label} ${truncate((slot && slot.display) || '—', MILESTONE_SLOT_MAX_CHARS)}`;
  return [part('C0', m.c0), part('EAP', m.eap), part('Beta', m.beta), part('GA', m.ga)].join(
    '   ·   '
  );
}

const DETAIL_TITLE_BAND_H = 0.3;
const DETAIL_FOOTER_BAND_H = 0.32;
const DETAIL_MIN_MIDDLE_H = 0.5;
const DETAIL_MIN_FONT_SCALE = 1;

// Computes the capability card height the same way buildDetail does: shrink
// to fit `count` cards (with CARD_GAP between them) between `y` and `bottom`,
// capped at `maxH` so a single card never balloons.
function computeDetailCardHeight(y, count, opts = {}) {
  const bottom = opts.bottom !== undefined ? opts.bottom : 6.95;
  const gap = opts.gap !== undefined ? opts.gap : 0.16;
  const maxH = opts.maxH !== undefined ? opts.maxH : DETAIL_CARD_MAX_H;
  const remaining = bottom - y;
  const n = Math.max(1, count);
  return Math.min(maxH, (remaining - gap * (n - 1)) / n);
}

// Splits a capability card of height `cardH` into three vertical bands that
// can never overlap by construction:
//   - a title band at the top (name / key / status chip)
//   - a footer band at the bottom (date row / link chips)
//   - a body band bounded strictly between the other two, holding the card's
//     ONE text block (its Scope).
// Under the single-narrative model the body band is the whole middle: the room
// the old vision and scope boxes shared, minus the gap that separated them, now
// belongs to the single block.
// If the body band would be smaller than a readable minimum, `fontScale`
// is reduced below 1 so the caller can shrink text instead of overlapping.
function detailCardBands(cardH, opts = {}) {
  const titleH = opts.titleH !== undefined ? opts.titleH : DETAIL_TITLE_BAND_H;
  const footerH = opts.footerH !== undefined ? opts.footerH : DETAIL_FOOTER_BAND_H;
  const minMiddleH = opts.minMiddleH !== undefined ? opts.minMiddleH : DETAIL_MIN_MIDDLE_H;
  const middleH = Math.max(0, cardH - titleH - footerH);
  const fontScale =
    middleH >= minMiddleH ? 1 : Math.max(DETAIL_MIN_FONT_SCALE, middleH / minMiddleH);
  return {
    titleY: 0,
    titleH,
    bodyY: titleH,
    bodyH: middleH,
    middleH,
    footerY: cardH - footerH,
    footerH,
    fontScale,
  };
}

// The header card's single text area (the initiative's Vision): the container
// height less real top/bottom padding, derived from the container rather than
// hard-coded offsets. Replaces the two-box split the old vision + scope pair
// needed; the single block now gets the full inner height.
function singleBox(totalH, opts = {}) {
  const topPad = opts.topPad !== undefined ? opts.topPad : 0.1;
  const bottomPad = opts.bottomPad !== undefined ? opts.bottomPad : 0.1;
  return {
    y: topPad,
    h: Math.max(0, totalH - topPad - bottomPad),
  };
}

// y-position of the top of the i-th card (0-indexed) in a stack of cards each
// of height `cardH` separated by `gap`, starting at `startY`.
function detailCardY(startY, index, cardH, gap) {
  return startY + index * (cardH + gap);
}

// Reserved space at the top of a coverage block (heading text box + its
// padding before the body text starts) and the per-line height of the body
// text at its rendered font size (10pt, 1.2 line-height multiple).
const COVERAGE_BLOCK_HEADING_H = 0.44;
const COVERAGE_LINE_H = (10 * 1.2) / 72;

// Bottom padding inside a coverage block, below its last line of body text.
const COVERAGE_BLOCK_BOTTOM_PAD = 0.1;
// A block never grows by more than this when leftover space is redistributed,
// so three short blocks don't stretch into three near-empty slabs.
const COVERAGE_BLOCK_MAX_EXTRA = 0.6;

// The natural height of a coverage block holding `lineCount` body lines. An
// EMPTY block still needs one line (it renders "None"), and that is all it
// needs — an empty category must not consume an equal quarter of the slide
// while a 12-entry category is truncated to four visible keys.
function coverageBlockNaturalHeight(lineCount, opts = {}) {
  const headingH = opts.headingH !== undefined ? opts.headingH : COVERAGE_BLOCK_HEADING_H;
  const lineH = opts.lineH !== undefined ? opts.lineH : COVERAGE_LINE_H;
  const bottomPad = opts.bottomPad !== undefined ? opts.bottomPad : COVERAGE_BLOCK_BOTTOM_PAD;
  return headingH + Math.max(1, lineCount) * lineH + bottomPad;
}

// Lays the coverage blocks out across one or more slides.
//
// Blocks are sized to the content they actually hold, and a block whose lines do
// not all fit on the current slide is CONTINUED onto the next one — the same
// spill pattern detailSlidesFor() uses for capability cards. Nothing is dropped
// and nothing is summarised away as "+N more": every excluded issue key the
// parser reported is reachable somewhere in the deck, which is the only reason
// this slide exists.
//
// Returns an array of pages; each page is an array of laid-out blocks carrying
// their own `y`, `h`, display `lines`, and `isContinuation` flag.
function planCoverageBlocks(blocks, opts = {}) {
  const top = opts.y !== undefined ? opts.y : 1.29;
  const bottom = opts.bottom !== undefined ? opts.bottom : 6.95;
  const gap = opts.gap !== undefined ? opts.gap : 0.16;
  const headingH = opts.headingH !== undefined ? opts.headingH : COVERAGE_BLOCK_HEADING_H;
  const lineH = opts.lineH !== undefined ? opts.lineH : COVERAGE_LINE_H;
  const bottomPad = opts.bottomPad !== undefined ? opts.bottomPad : COVERAGE_BLOCK_BOTTOM_PAD;
  const maxExtra = opts.maxExtra !== undefined ? opts.maxExtra : COVERAGE_BLOCK_MAX_EXTRA;
  const hOpts = { headingH, lineH, bottomPad };

  const pageH = bottom - top;
  const maxLinesPerPage = Math.floor((pageH - headingH - bottomPad) / lineH);
  if (!(maxLinesPerPage >= 1)) {
    throw new Error(
      `Coverage slide is too short to hold even one line of a block ` +
        `(available ${pageH.toFixed(2)}", heading ${headingH}", line ${lineH.toFixed(3)}").`
    );
  }

  const pages = [];
  let page = [];
  let y = top;

  const flush = () => {
    if (page.length) pages.push(page);
    page = [];
    y = top;
  };

  (blocks || []).forEach((block) => {
    const all = block.lines || [];
    let remaining = all.slice();
    let first = true;
    // An empty category still renders exactly one block, showing "None".
    let done = false;
    while (!done) {
      const avail = bottom - y;
      const capacity = Math.floor((avail - headingH - bottomPad) / lineH);
      if (capacity < 1) {
        flush();
        continue;
      }
      const take = Math.min(capacity, Math.max(1, remaining.length));
      const taken = remaining.length ? remaining.slice(0, take) : [];
      const h = coverageBlockNaturalHeight(taken.length, hOpts);
      page.push({
        heading: block.heading,
        totalLines: all.length,
        lines: taken.length ? taken : ['None'],
        isContinuation: !first,
        y,
        h,
        // Opaque passthrough, so a caller that paginates something other than
        // coverage text (the Dates-not-set cards) can carry its own styling
        // data — the initiative, its colour — alongside each chunk.
        ...(block.meta !== undefined ? { meta: block.meta } : {}),
      });
      remaining = remaining.slice(taken.length);
      y += h + gap;
      first = false;
      done = remaining.length === 0;
      if (!done) flush();
    }
  });
  flush();

  // Redistribute leftover vertical space on each page so blocks are not all
  // crammed against the title. Boxes only ever GROW here, so a layout that fit
  // before still fits.
  return pages.map((pageBlocks) => {
    const used = pageBlocks.reduce((sum, b) => sum + b.h, 0) + gap * (pageBlocks.length - 1);
    const leftover = Math.max(0, bottom - top - used);
    const extra = Math.min(maxExtra, leftover / pageBlocks.length);
    let cursor = top;
    return pageBlocks.map((b) => {
      const laid = { ...b, y: cursor, h: b.h + extra };
      cursor += laid.h + gap;
      return laid;
    });
  });
}

// ---------- CROSS-PILLAR ASKS ----------
// `asks` is written by parse_asks.py from the P&T Pillar-to-Pillar Asks list:
// `inbound` holds asks other pillars made of this pillar (L3 work we deliver for
// their L2), `outbound` holds asks this pillar made of others. Committed,
// Previously Committed and In Discussion asks are planned work; Previously
// Committed is work the pillar already agreed to and is re-confirming this
// cycle. Anything else (Completed, Deferred, Flagged, Needs Scoping, New, Not
// Committed) is reported on the coverage slide rather than drawn, so an
// unreviewed ask never reads as a commitment. parse_asks.py KNOWN_STATUSES
// holds the sheet's full list and splits it the same way.
const PLANNED_ASK_STATUSES = ['Committed', 'Previously Committed', 'In Discussion'];
// Of those, the ones that are an actual commitment. A lane's bar takes the
// Committed stripe when any of its asks is one of these, so Previously
// Committed does not render in the "in discussion" colour.
const COMMITTED_ASK_STATUSES = ['Committed', 'Previously Committed'];
// Jira statuses that mean "not started", used only when an issue was saved
// without its status category (the category is authoritative when present).
const NOT_STARTED_JIRA_STATUSES = ['Open', 'New', 'To Do', 'Backlog', 'Not Started', 'Prioritized To Do'];

// Shown where the sheet left the asking L1 / L2 blank (parse_asks.py warns).
const NO_L1 = '(no L1 in sheet)';
const NO_L2 = '(no L2 in sheet)';

// Join the present parts of a coverage line, so a blank cell never prints "null".
function joinParts(parts, sep = ' · ') {
  return parts.filter((p) => p !== null && p !== undefined && p !== false && String(p).trim() !== '').join(sep);
}

function isPlannedAsk(ask) {
  return PLANNED_ASK_STATUSES.includes(ask && ask.status);
}

function shortDate(iso) {
  if (!iso) return 'no date';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${MONTH_ABBR[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// The ask's key, or where it sits in the sheet when it has no ticket.
function askRef(ask) {
  return ask.key || (ask.row ? `row ${ask.row}` : '(no ticket)');
}

// The date an ask is held to, labelled by its source: the sheet's Need-By, or
// failing that the L3's Jira due date. The two are never shown under one name.
function askDateLabel(ask) {
  if (ask.need_by) return `need-by ${shortDate(ask.need_by)}`;
  if (ask.jira_due) return `Jira due ${shortDate(ask.jira_due)}`;
  return 'no need-by';
}

function askNotStarted(ask) {
  if (ask.jira_category) return ask.jira_category === 'new';
  return NOT_STARTED_JIRA_STATUSES.includes(ask.jira_status);
}

// How many of our L3 epics an L2's asks name: distinct Jira keys only. A sheet
// row with no Dependency Ticket, or one that is not a single key (`ticket_raw`),
// is an ask with no L3 yet — never counted as one.
function askTicketCount(asks) {
  return new Set((asks || []).map((a) => a.key).filter(Boolean)).size;
}
// The chip on any bar whose asks name no L3. On a spanning bar it displaces the
// TBD / Late chip, whose meaning moves into the label.
const NO_L3_KIND = 'No L3';
const NO_L3_DATE_LABEL = { TBD: 'no need-by date', Late: 'need-by before the quarter' };

// Asking pillars of the planned inbound asks, in first-seen order. The asks plan
// slide and the dependencies slide both colour by this order, so a pillar keeps
// one colour across the two slides.
function askPillars(inbound) {
  return [...new Set((inbound || []).filter(isPlannedAsk).map((a) => a.asking_pillar))];
}

// Columns for the asks plan slide, resolved from the asks' own need-by dates the
// way resolveColumns() resolves the plan's from EAP/GA: the quarter's months, plus
// Later only when an ask is genuinely needed after the quarter. Pass the result
// to askLanes() so every bar resolves to a column.
function askColumns(inbound, bounds) {
  const planned = (inbound || []).filter(isPlannedAsk);
  return resolveColumns(
    [{ capabilities: planned.map((a) => ({ milestones: { ga: { date: a.need_by || null } } })) }],
    bounds
  );
}

// Cross-pillar work drawn in the same L1 -> L2 form as the plan: one lane per
// ASKING L1 (carrying its pillar), one bar per asking L2, badged with how many of
// our L3 tickets that L2 depends on. The bar sits in the month of the latest
// need-by among them. With no need-by it spans every column badged TBD; with every
// need-by before the quarter it spans badged Late (and is listed at risk).
// A bar is Committed when any of its asks is. Lanes and bars keep first-seen order.
function askLanes(inbound, columns, bounds) {
  const lanes = new Map();
  (inbound || []).filter(isPlannedAsk).forEach((ask) => {
    const laneKey = `${ask.asking_pillar}|${ask.l1_key || ask.l1_name}`;
    if (!lanes.has(laneKey)) {
      lanes.set(laneKey, {
        name: ask.l1_name || ask.l1_key || ask.asking_pillar || NO_L1,
        pillar: ask.asking_pillar,
        l2s: new Map(),
      });
    }
    const l2s = lanes.get(laneKey).l2s;
    const l2Key = ask.l2_key || ask.l2_name;
    if (!l2s.has(l2Key)) l2s.set(l2Key, { key: ask.l2_key, name: ask.l2_name, asks: [] });
    l2s.get(l2Key).asks.push(ask);
  });
  return [...lanes.values()].map((lane) => ({
    name: lane.name,
    pillar: lane.pillar,
    eyebrow: lane.pillar,
    items: [...lane.l2s.values()].map((l2) => {
      const label = [l2.key, l2.name].filter(Boolean).join(' ') || NO_L2;
      const status = l2.asks.some((a) => COMMITTED_ASK_STATUSES.includes(a.status))
        ? 'Committed'
        : 'In Discussion';
      const tickets = askTicketCount(l2.asks);
      const needBy = l2.asks.map((a) => a.need_by).filter(Boolean).sort().pop();
      const bucket = needBy ? bucketOf(needBy, bounds) : 'undated';
      if (bucket === 'undated' || bucket === 'earlier') {
        // A spanning bar has one chip and two things to say. No L3 behind a
        // planned ask is the bigger gap, so it takes the chip and the date problem
        // moves into the label; with L3s, the chip says what is wrong with the
        // date and the count moves into the label.
        const dateKind = bucket === 'undated' ? 'TBD' : 'Late';
        const kind = tickets ? dateKind : NO_L3_KIND;
        const suffix = tickets ? `${tickets} L3` : NO_L3_DATE_LABEL[dateKind];
        return {
          label: `${label} · ${suffix}`,
          status,
          spanAll: true,
          deliveryMonth: 0,
          milestones: [{ month: 0, kind }],
        };
      }
      const column = columns.indexOf(bucket);
      return {
        label,
        status,
        deliveryMonth: column,
        milestones: [{ month: column, kind: tickets ? `${tickets} L3` : NO_L3_KIND }],
      };
    }),
  }));
}

// Planned inbound asks grouped by the asking pillar's L2.
function askGroups(inbound) {
  const groups = new Map();
  (inbound || []).filter(isPlannedAsk).forEach((ask) => {
    const k = `${ask.asking_pillar}|${ask.l2_key || ask.l2_name}`;
    if (!groups.has(k)) {
      groups.set(k, {
        pillar: ask.asking_pillar,
        title: [ask.l2_key, ask.l2_name].filter(Boolean).join(' ') || NO_L2,
        rows: [],
      });
    }
    groups.get(k).rows.push(ask);
  });
  return [...groups.values()];
}

// One row of the dependencies slide. Only what a reader acts on: the ask status,
// the L3, what it delivers, which team carries it, and the date it is held to.
// Jira status, assignee and priority are deliberately left to the coverage
// slide's "at risk" block, which only lists the asks where they matter.
function dependencyRow(ask, text) {
  return {
    status: ask.status,
    key: ask.key || null,
    url: ask.url || null,
    text: text || ask.ask || '',
    team: ask.team || '',
    date: askDateLabel(ask),
  };
}

// The dependencies slide's content: what we deliver (one card per asking L2,
// titled with its pillar) and what we are waiting on (one card per pillar asked).
function dependencySections(asks) {
  const sections = [];
  const groups = askGroups(asks && asks.inbound);
  if (groups.length) {
    sections.push({
      heading: 'We deliver for other pillars',
      count: groups.reduce((n, g) => n + g.rows.length, 0),
      cards: groups.map((g) => ({ pillar: g.pillar, title: g.title, rows: g.rows.map((a) => dependencyRow(a)) })),
    });
  }
  const outbound = (asks && asks.outbound) || [];
  if (outbound.length) {
    const byPillar = new Map();
    outbound.forEach((a) => {
      const k = a.dependent_pillar || 'Other';
      if (!byPillar.has(k)) byPillar.set(k, []);
      byPillar.get(k).push(a);
    });
    sections.push({
      heading: 'We need from other pillars',
      count: outbound.length,
      cards: [...byPillar.entries()].map(([pillar, rows]) => ({
        pillar,
        title: '',
        outbound: true,
        rows: rows.map((a) => dependencyRow(a, `${a.l2_key ? `For ${a.l2_key}: ` : ''}${a.ask || ''}`)),
      })),
    });
  }
  return sections;
}

const DEPENDENCY_HEADING_H = 0.36;
const DEPENDENCY_CARD_HEAD_H = 0.38;
const DEPENDENCY_ROW_H = 0.32;
const DEPENDENCY_CARD_PAD = 0.1;
const DEPENDENCY_CARD_GAP = 0.12;

// Lay the dependencies slide out top-down and spill onto "(cont.)" slides instead
// of drawing past `bottom`. A card that does not fit is split between rows; its
// remainder repeats the card title, and a page that starts mid-section repeats the
// section heading. Rows are one line each (the renderer truncates their text).
function planDependencyPages(sections, opts = {}) {
  const top = opts.top !== undefined ? opts.top : 1.25;
  const bottom = opts.bottom !== undefined ? opts.bottom : 6.72;
  const pages = [];
  let page = [];
  let y = top;
  const newPage = () => {
    pages.push(page);
    page = [];
    y = top;
  };
  const room = () => Math.floor((bottom - y - DEPENDENCY_CARD_HEAD_H - DEPENDENCY_CARD_PAD + 1e-9) / DEPENDENCY_ROW_H);
  const heading = (section, cont) => {
    page.push({ kind: 'heading', text: section.heading, count: section.count, cont, y, h: DEPENDENCY_HEADING_H });
    y += DEPENDENCY_HEADING_H;
  };
  (sections || []).forEach((section) => {
    if (page.length && (y + DEPENDENCY_HEADING_H > bottom || bottom - y - DEPENDENCY_HEADING_H < DEPENDENCY_CARD_HEAD_H + DEPENDENCY_ROW_H + DEPENDENCY_CARD_PAD)) {
      newPage();
    }
    heading(section, false);
    section.cards.forEach((card) => {
      let rows = card.rows;
      let cont = false;
      while (rows.length) {
        if (room() < 1) {
          newPage();
          heading(section, true);
          if (room() < 1) {
            throw new Error('planDependencyPages: the page area cannot hold a single row');
          }
        }
        const take = rows.slice(0, room());
        const h = DEPENDENCY_CARD_HEAD_H + take.length * DEPENDENCY_ROW_H + DEPENDENCY_CARD_PAD;
        page.push({ kind: 'card', ...card, rows: take, cont, y, h });
        y += h + DEPENDENCY_CARD_GAP;
        rows = rows.slice(take.length);
        cont = true;
      }
    });
  });
  if (page.length) pages.push(page);
  return pages;
}

// Moves inbound asks whose asking L2 is one of this pillar's own L2s (it is on the
// pillar's roadmap already) into `own_l2`, so the asks slides do not show the same
// L2 twice. `ownKeys` is a Set of the deck's capability keys.
function splitOwnL2Asks(asks, ownKeys) {
  const inbound = (asks && asks.inbound) || [];
  const isOwn = (a) => !!a.l2_key && ownKeys.has(a.l2_key);
  return {
    ...asks,
    inbound: inbound.filter((a) => !isOwn(a)),
    own_l2: inbound.filter(isOwn),
    outbound: (asks && asks.outbound) || [],
  };
}

// Coverage-slide blocks for asks. Checks that need Jira data only run for asks
// whose L3 was looked up (`jira_status` set), so a run without the Jira step does
// not flag every ask as unassigned. `bounds` dates the overdue check.
function askCoverageBlocks(asks, bounds) {
  if (!asks) return [];
  const inbound = asks.inbound || [];
  const outbound = asks.outbound || [];
  const l2Of = (a) => joinParts([a.l2_key, a.l2_name], ' ');
  return [
    {
      heading: 'Asks on us not on the plan (not Committed or In Discussion)',
      lines: inbound
        .filter((a) => !isPlannedAsk(a))
        .map(
          (a) =>
            `${askRef(a)} — ${joinParts([a.ask, joinParts([`for ${a.asking_pillar || '?'}`, a.l2_key], ' '), a.status, askDateLabel(a), a.priority])}`
        ),
    },
    {
      heading: 'Asks at risk',
      lines: inbound.filter(isPlannedAsk).flatMap((a) => {
        const out = [];
        if (!a.key) out.push(`${askRef(a)} — ${a.status}, but no Dependency Ticket${a.ask ? `: ${a.ask}` : ''}`);
        if (bounds && a.need_by && a.need_by < bounds.start) {
          out.push(`${askRef(a)} — ${a.status}, need-by ${shortDate(a.need_by)} is before this quarter`);
        }
        if (a.jira_status && a.status === 'Committed' && askNotStarted(a)) {
          out.push(`${askRef(a)} — Committed in the asks list, but ${a.jira_status} in Jira`);
        }
        if (a.jira_status && !a.assignee) {
          out.push(
            `${askRef(a)} — ${joinParts([a.status, a.priority && `${a.priority} priority`, askDateLabel(a), 'no assignee in Jira'], ', ')}`
          );
        }
        return out;
      }),
    },
    ...((asks.own_l2 || []).length
      ? [
          {
            heading: 'Asks on our own L2s (on our roadmap, not repeated)',
            lines: asks.own_l2.map(
              (a) => `${askRef(a)} — ${joinParts([`${a.asking_pillar || '?'} on ${a.l2_key}`, a.ask, a.status])}`
            ),
          },
        ]
      : []),
    {
      heading: 'Our asks of other pillars',
      lines: outbound.map((a) => {
        const team = a.team ? `${a.team}${a.dependent_pillar ? ` (${a.dependent_pillar})` : ''}` : a.dependent_pillar;
        const jira = a.jira_status ? `Jira ${a.jira_status}${a.assignee ? '' : ', unassigned'}` : null;
        return `${askRef(a)} — ${joinParts([a.ask, team, a.status, jira, askDateLabel(a), l2Of(a) && `for ${l2Of(a)}`])}`;
      }),
    },
  ];
}

module.exports = {
  askTicketCount,
  NO_L3_KIND,
  planMilestoneNames,
  noDateReason,
  OTHER_INITIATIVE_LAYOUTS,
  DEFAULT_OTHER_INITIATIVES,
  OTHER_BAND_HEAD_H,
  OTHER_BAND_ROW_H,
  OTHER_BAND_GAP,
  OTHER_BAND_CARD_MIN_H,
  splitInitiatives,
  CAPABILITY_GROUP_MAX_CHARS,
  groupKeyOf,
  capabilityGroupLanes,
  capabilitiesByGroup,
  planLanesForInitiative,
  otherWorkRows,
  otherBandLayout,
  overviewPagesWithBand,
  otherInitiativeTitles,
  hostedDetailPages,
  hostedCardTitle,
  PLANNED_ASK_STATUSES,
  isPlannedAsk,
  shortDate,
  askRef,
  askDateLabel,
  askNotStarted,
  askPillars,
  askColumns,
  askLanes,
  askGroups,
  dependencySections,
  planDependencyPages,
  DEPENDENCY_HEADING_H,
  DEPENDENCY_CARD_HEAD_H,
  DEPENDENCY_ROW_H,
  askCoverageBlocks,
  splitOwnL2Asks,
  MONTH_ABBR,
  quarterBounds,
  assertMonthsMatch,
  bucketOf,
  isRenderableBucket,
  renderableMilestoneDates,
  bucketsForCapability,
  noBarReason,
  capabilitiesWithoutBars,
  resolveColumns,
  planItemsFor,
  statusStripe,
  statusLabel,
  paginate,
  detailSlidesFor,
  truncate,
  CHAR_W_RATIO,
  LINE_H_RATIO,
  charsPerLine,
  wrapEstimate,
  estLines,
  textFitsBox,
  truncateToFit,
  fitTextToBox,
  fitBarLabel,
  betterBarLabelFit,
  BAR_LABEL_MAX_FONT,
  BAR_LABEL_MIN_FONT,
  DETAIL_CARDS_PER_SLIDE,
  PLAN_MIN_SLOT_H,
  PLAN_MAX_SLOT_H,
  PLAN_BADGE_H,
  PLAN_BADGE_ASPECT,
  PLAN_BADGE_W,
  PLAN_BADGE_FONT,
  deliveryColumnOf,
  assignPlanSlots,
  planItemGroups,
  splitPlanInitiative,
  planRowLayout,
  isPlanItemShape,
  stripRunLinkFromShape,
  L1_BRIEF_FIELDS,
  l1BriefBlocks,
  briefGrid,
  firstLinkIn,
  LANE_EYEBROW_FS,
  LANE_EYEBROW_LINE_H,
  LANE_NAME_MIN_FONT,
  LANE_NAME_MIN_LINES,
  LANE_ROW_MIN_H,
  laneNameW,
  laneEyebrowLines,
  laneChipMinRowH,
  DETAIL_TITLE_BAND_H,
  DETAIL_FOOTER_BAND_H,
  DETAIL_MIN_MIDDLE_H,
  DETAIL_MIN_FONT_SCALE,
  computeDetailCardHeight,
  detailCardBands,
  singleBox,
  detailCardY,
  COVERAGE_BLOCK_HEADING_H,
  COVERAGE_LINE_H,
  COVERAGE_BLOCK_BOTTOM_PAD,
  coverageBlockNaturalHeight,
  planCoverageBlocks,
  OVERVIEW_TOP,
  OVERVIEW_BOTTOM,
  OVERVIEW_CARD_GAP,
  OVERVIEW_MIN_CARD_H,
  OVERVIEW_MAX_CARD_H,
  overviewCardsPerPage,
  overviewCardHeight,
  overviewPages,
  overviewPagesForVisions,
  overviewCardHeightForVision,
  overviewVisionTextW,
  OVERVIEW_VISION_FONT_SIZE,
  detailSource,
  splitNarrativeIntoChunks,
  narrativeFitsInBox,
  DETAIL_SLIDE_TOP,
  DETAIL_SLIDE_BOTTOM,
  DETAIL_CARD_GAP,
  DETAIL_HEADER_H,
  DETAIL_BODY_TEXT_W,
  DETAIL_HEADER_TEXT_W,
  DETAIL_BODY_FONT_SIZE,
  DETAIL_HEADER_FONT_SIZE,
  DETAIL_CARD_MAX_H,
  DETAIL_TWO_UP_MAX_CARD_H,
  MILESTONE_SLOT_MAX_CHARS,
  MILESTONE_INTENDED_DISPLAYS,
  milestoneLine,
  stripXmlForbidden,
  stripXmlForbiddenDeep,
};
