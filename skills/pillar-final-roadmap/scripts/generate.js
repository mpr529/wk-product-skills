// Renders the final roadmap deck from roadmap_data.json (build_roadmap.py):
// cover, the plan skill's initiative overview, the dated roadmap of every L2 we
// own, cross-pillar commitments in both directions, and what changed since the
// plan run.
//
// The cover and overview are drawn the way pillar-proposed-roadmap draws them, using
// that skill's layout helpers, so the final roadmap reads as the same deck family.

const path = require('node:path');
const fs = require('node:fs');
const lib = require('./roadmap-lib.js');
const { createRoadmap } = require(path.join(__dirname, '..', '..', 'pillar-proposed-roadmap', 'scripts', 'roadmap-render.js'));

const plan = lib.plan;

let pptxgen;
try {
  pptxgen = require('pptxgenjs');
} catch {
  console.error(
    'generate.js: pptxgenjs not found. Install it and set NODE_PATH, e.g.\n' +
      '  npm install --prefix ~/.local pptxgenjs\n' +
      '  export NODE_PATH="$HOME/.local/node_modules"'
  );
  process.exit(1);
}

const ASSETS_DIR =
  process.env.PQP_ASSETS_DIR ||
  path.join(require('node:os').homedir(), '.cache', 'wk-product-skills', 'pillar-proposed-roadmap', 'assets');
if (!fs.existsSync(path.join(ASSETS_DIR, 'workiva-logo-white.png'))) {
  console.warn(
    `generate.js: WARNING — no brand assets in ${ASSETS_DIR}; the deck builds without the logo and cover art.\n` +
      `  Run: python3 ${path.join(__dirname, '..', '..', 'pillar-proposed-roadmap', 'scripts', 'stage1_extract.py')}`
  );
}

const DATA_PATH = path.resolve(process.cwd(), process.env.PFR_DATA || 'roadmap_data.json');
const OUT_PATH = path.resolve(process.cwd(), process.env.PFR_OUT || 'final_roadmap.pptx');
// Every string that reaches a slide passes through cleanText here, once.
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'), (_key, value) => lib.cleanText(value));
const TODAY = data.today || new Date().toISOString().slice(0, 10);

const deck = new pptxgen();
deck.layout = 'LAYOUT_WIDE';
deck.author = 'Workiva Creative';
const SHAPE = deck.ShapeType;

const FONT = 'Roboto';
const SW = 13.33;
const SH = 7.5;
const CONTENT_PAD = 0.54;
const MX = CONTENT_PAD;
const TITLE_H = 0.55;

const C = {
  warmLight: 'FCF4E8',
  paper: 'FFFFFF',
  steel: '333333',
  darkMatter: '232323',
  zesty: '66CC66',
  blue: '0074E8',
  orange: 'FBAD17',
  purple: '8C4CBD',
  foggy: 'C4E2FF',
  morningDew: 'C0F3A7',
  lavender: 'D5B1EB',
  plasticCheese: 'F9CB76',
};
const A4 = [C.zesty, C.blue, C.orange, C.purple];
const A4label = (i) => A4[(typeof i === 'number' ? i : 0) % A4.length];
const ASK_PALETTE = [C.foggy, C.morningDew, C.lavender, C.warmLight];

const ASK_STATUS_TONE = { Committed: C.zesty, 'In Discussion': C.orange };

// ---------- shared chrome, cover and overview (as pillar-proposed-roadmap draws them) ----------

const LOGO_H = 0.42;
const LOGO_W = +(LOGO_H * (1697 / 743)).toFixed(3);
const asset = (f) => path.join(ASSETS_DIR, f);
const assetIsReal = (f, min = 10000) => fs.existsSync(asset(f)) && fs.statSync(asset(f)).size >= min;

function addChrome(slide, isCover = false) {
  if (assetIsReal('triangle-white.png', 200)) slide.addImage({ path: asset('triangle-white.png'), x: 0.4, y: 0.25, w: 0.29, h: 0.24 });
  if (!isCover && assetIsReal('workiva-logo-white.png')) {
    slide.addImage({ path: asset('workiva-logo-white.png'), x: SW - LOGO_W - 0.35, y: SH - 0.6, w: LOGO_W, h: LOGO_H });
  }
}

function darkSlide(title) {
  const s = deck.addSlide();
  s.background = { color: C.darkMatter };
  addChrome(s);
  if (title) {
    s.addText(plan.truncate(title, 70), {
      x: MX, y: CONTENT_PAD, w: SW - 2 * MX, h: TITLE_H, fontFace: FONT, fontSize: 28, bold: true,
      color: 'FFFFFF', align: 'left', valign: 'middle', margin: 0, wrap: false,
    });
  }
  return s;
}

function buildCover({ title, subtitle, date }) {
  const s = deck.addSlide();
  s.background = { color: C.darkMatter };
  if (assetIsReal('cover_dark_1.png')) s.addImage({ path: asset('cover_dark_1.png'), x: -0.01, y: -0.01, w: 13.35, h: 7.52 });
  addChrome(s, true);
  if (assetIsReal('workiva-logo-white.png')) {
    s.addImage({ path: asset('workiva-logo-white.png'), x: 0.82, y: 0.72, w: +(1.0 * (1697 / 743)).toFixed(3), h: 1.0 });
  }
  s.addText(title, { x: 0.82, y: 2.1, w: 9.5, h: 1.4, fontFace: FONT, fontSize: 34, bold: true, color: 'FFFFFF', align: 'left', valign: 'top' });
  s.addText(subtitle, { x: 0.82, y: 3.7, w: 8.5, h: 0.45, fontFace: FONT, fontSize: 16, color: 'FFFFFF', align: 'left', wrap: false });
  s.addText(date, { x: 0.82, y: 6.5, w: 6, h: 0.4, fontFace: FONT, fontSize: 12, color: 'FFFFFF', align: 'left' });
}

function addStatusChip(slide, { y, status, rightEdge }) {
  const color = plan.statusStripe(status);
  const text = plan.statusLabel(status);
  const w = Math.max(0.9, 0.09 * text.length + 0.3);
  const x = rightEdge - w;
  slide.addShape(SHAPE.roundRect, { x, y, w, h: 0.24, fill: { color }, line: { color }, rectRadius: 0.05 });
  slide.addText(text, { x, y, w, h: 0.24, fontFace: FONT, fontSize: 9, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', wrap: false });
}

function buildOverview(page, askColor) {
  const s = darkSlide(null);
  s.addText(plan.truncate(page.title, 70), {
    x: MX, y: CONTENT_PAD, w: SW - 2 * MX, h: TITLE_H, fontFace: FONT, fontSize: 26, bold: true,
    color: 'FFFFFF', align: 'left', valign: 'middle', wrap: false, shrinkText: true,
  });
  const cardW = SW - 2 * MX;
  const stripeW = 0.1;
  const padL = stripeW + 0.22;
  const titleH = 0.32;
  const visionTop = titleH + 0.04;
  const visionH = page.cardH - visionTop - 0.1;
  let y = plan.OVERVIEW_TOP;
  page.initiatives.forEach((init) => {
    const color = A4label(init.color);
    s.addShape(SHAPE.roundRect, { x: MX, y, w: cardW, h: page.cardH, fill: { color: '2E2E2E' }, line: { color: '3F3F3F' }, rectRadius: 0.07 });
    s.addShape(SHAPE.rect, { x: MX, y, w: stripeW, h: page.cardH, fill: { color }, line: { color } });
    s.addText(plan.truncate(init.name, 64), {
      x: MX + padL, y: y + 0.04, w: cardW - padL - 3.0, h: titleH, fontFace: FONT, fontSize: 15, bold: true,
      color: 'FFFFFF', align: 'left', valign: 'middle', wrap: false, shrinkText: true,
    });
    s.addText(init.key, {
      x: MX + cardW - 1.4 - 1.1 - 0.26, y: y + 0.06, w: 1.1, h: 0.28, fontFace: FONT, fontSize: 11, color: C.foggy,
      align: 'right', valign: 'middle', hyperlink: { url: init.url, tooltip: init.key },
    });
    addStatusChip(s, { rightEdge: MX + cardW - 0.16, y: y + 0.08, status: init.status });
    const vision = init.vision || init.vision_raw || 'Not documented in Jira';
    const boxW = cardW - padL - 0.3;
    s.addText(plan.fitTextToBox(vision, boxW, visionH, 11), {
      x: MX + padL, y: y + visionTop, w: boxW, h: visionH, fontFace: FONT, fontSize: 11, color: 'E6E6E6',
      align: 'left', valign: 'top', wrap: true, shrinkText: true,
    });
    y += page.cardH + plan.OVERVIEW_CARD_GAP;
  });
  if (page.band) addOtherWorkBand(s, page.band, askColor);
}

function addOtherWorkBand(s, band, askColor) {
  const slot = plan.OTHER_BAND_ROW_H + plan.OTHER_BAND_GAP;
  const cardW = SW - 2 * MX;
  let y = band.top;
  s.addText('Also delivering outside our initiatives', {
    x: MX, y, w: cardW, h: plan.OTHER_BAND_HEAD_H - 0.06, fontFace: FONT, fontSize: 13, bold: true, color: 'C4C4C4',
    align: 'left', valign: 'middle', margin: 0,
  });
  y += plan.OTHER_BAND_HEAD_H;
  const rows = band.rows.map((row) => ({
    ...row,
    accent: row.kind === 'asks' ? askColor(row.pillar) : typeof row.color === 'number' ? A4label(row.color) : G.mute,
  }));
  if (band.more) rows.push({ accent: G.mute, eyebrow: `+${band.more} more`, text: 'see the roadmap slides that follow' });
  const eyebrowW = 3.6;
  rows.forEach((row) => {
    s.addShape(SHAPE.roundRect, { x: MX, y, w: cardW, h: plan.OTHER_BAND_ROW_H, fill: { color: '2E2E2E' }, line: { color: '3F3F3F' }, rectRadius: 0.06 });
    s.addShape(SHAPE.rect, { x: MX, y, w: 0.08, h: plan.OTHER_BAND_ROW_H, fill: { color: row.accent }, line: { color: row.accent } });
    const eyebrowLineH = (9.5 * plan.LINE_H_RATIO) / 72;
    s.addText(plan.fitTextToBox(String(row.eyebrow).toUpperCase(), eyebrowW * 0.8, eyebrowLineH, 9.5), {
      x: MX + 0.24, y, w: eyebrowW, h: plan.OTHER_BAND_ROW_H, fontFace: FONT, fontSize: 9.5, bold: true,
      color: row.accent, charSpacing: 1.5, align: 'left', valign: 'middle', margin: 0, wrap: false,
    });
    const textX = MX + 0.24 + eyebrowW + 0.15;
    const textW = MX + cardW - 0.2 - textX;
    s.addText(plan.fitTextToBox(row.text, textW, (12 * plan.LINE_H_RATIO) / 72, 12), {
      x: textX, y, w: textW, h: plan.OTHER_BAND_ROW_H, fontFace: FONT, fontSize: 12, color: 'FFFFFF',
      align: 'left', valign: 'middle', margin: 0, wrap: false,
    });
    y += slot;
  });
}

// ---------- dated roadmap (Initiative Dashboard style, shared with pillar-proposed-roadmap) ----------

const { G, MARK, CATALOG, roadmapSlides, capabilityLane, noteText } = createRoadmap({
  deck, darkSlide, quarter: data.quarter, today: TODAY, catalog: data.solution_catalog, notes: data.notes,
  C, laneColor: A4label, font: FONT, geometry: { SW, MX, CONTENT_PAD, TITLE_H }, months: 4,
});

// ---------- rows ----------

const SPLIT = plan.splitInitiatives(data);
const NOTES = data.notes || [];


function noteFor(key) {
  const n = key && lib.noteFor(NOTES, key);
  return n ? noteText(n) : null;
}


const OWN_KEYS = new Set(data.initiatives.flatMap((i) => i.capabilities.map((c) => c.key)));
const ASKS = plan.splitOwnL2Asks(data.asks || { inbound: [], outbound: [] }, OWN_KEYS);
const ASK_PILLARS = plan.askPillars(ASKS.inbound);
const askColor = (pillar) => ASK_PALETTE[Math.max(0, ASK_PILLARS.indexOf(pillar)) % ASK_PALETTE.length];

// A cross-pillar deliverable: what it is, who it is for, and one marker that
// carries its date. Committed draws solid, In Discussion hollow, delivered with a
// check, and a passed date that is not delivered dashed.
function deliverableRow(r) {
  const style = r.direction === 'outbound' ? MARK['Jira due'] : MARK['Need-by'];
  const label = r.date
    ? `${r.done ? '✓ ' : ''}${lib.monthDay(r.date)}${r.dateKind === 'Jira due' ? ' due' : ''}`
    : '';
  const { marks, later } = lib.commitmentDateMarks(r.date, WIN, TODAY, {
    kind: r.dateKind, style, label, done: r.done, hollow: r.status !== 'Committed',
  });
  const forText = r.direction === 'outbound'
    ? `for our ${r.forName || r.forKey}`
    : `for ${r.forName || r.forKey}`;
  return {
    key: r.key, url: r.key ? `https://jira.atl.workiva.net/browse/${r.key}` : null,
    name: r.what, meta: forText, metaDot: false, metaColor: G.mute,
    pill: { text: r.status || '—', color: ASK_STATUS_TONE[r.status] || G.mute },
    marks, later, note: noteFor(r.key) || (r.date ? null : r.direction === 'outbound' ? 'no date yet' : 'no need-by date'),
  };
}

// ---------- changes since the plan ----------

// Risks in amber/red, good news in green, user-stated lines in blue.
const CHANGE_TONE = {
  REMOVED: 'F4A3A3', SLIPPED: 'F4A3A3', 'DATE REMOVED': 'F4A3A3', DROPPED: 'F4A3A3',
  UNCONFIRMED: C.orange, 'NEED-BY MOVED': C.orange, 'ON HOLD': C.orange, ASK: C.orange,
  ADDED: C.zesty, COMMITTED: C.zesty, DATED: C.zesty, 'PULLED IN': C.zesty, RELEASED: C.zesty,
};

// Only changes the user confirmed reach this slide (build_roadmap.py Step 4b);
// each keeps the evidence it was proposed with, or the person who stated it.
function changeSlides(changes) {
  const since = data.changes_since ? lib.monthDay(String(data.changes_since).slice(0, 10)) : null;
  const title = since ? `What changed since the ${since} plan` : 'What changed since the plan';
  const line = (c) => `${c.key} ${c.name}: ${c.text} (${c.source})`;
  const pages = lib.chunk(changes, 9);
  const cols = { chip: 1.35, item: 4.0, source: 1.9 };
  pages.forEach((rows, pi) => {
    const s = darkSlide(pi ? `${title} (cont.)` : title);
    let y = CONTENT_PAD + TITLE_H + 0.12;
    s.addText('Confirmed with the pillar team; each line shows its source', {
      x: MX, y, w: SW - 2 * MX, h: 0.26, fontFace: FONT, fontSize: 11, color: G.mute, margin: 0, valign: 'middle',
    });
    y += 0.42;
    rows.forEach((c) => {
      const tone = CHANGE_TONE[c.kind] || C.foggy;
      const textX = MX + 0.14 + cols.chip + 0.2 + cols.item + 0.2;
      const textW = SW - MX - cols.source - 0.2 - textX;
      s.addShape(SHAPE.rect, { x: MX, y, w: SW - 2 * MX, h: 0.5, fill: { color: G.panel }, line: { color: G.panel } });
      s.addShape(SHAPE.rect, { x: MX, y, w: 0.06, h: 0.5, fill: { color: tone }, line: { color: tone } });
      s.addShape(SHAPE.roundRect, { x: MX + 0.16, y: y + 0.14, w: cols.chip, h: 0.22, fill: { color: tone }, line: { color: tone }, rectRadius: 0.05 });
      s.addText(String(c.kind), { x: MX + 0.16, y: y + 0.14, w: cols.chip, h: 0.22, fontFace: FONT, fontSize: 7.5, bold: true, color: C.darkMatter, align: 'center', valign: 'middle', margin: 0 });
      const itemX = MX + 0.14 + cols.chip + 0.2;
      const itemTitle = c.name || c.key || '';
      const keyLine = c.key && c.key !== itemTitle ? c.key : '';
      s.addText([
        { text: plan.fitTextToBox(itemTitle, cols.item * 1.1, (10 * plan.LINE_H_RATIO) / 72, 10), options: { bold: true, color: 'FFFFFF', fontSize: 10, breakLine: !!keyLine } },
        ...(keyLine ? [{ text: plan.fitTextToBox(keyLine, cols.item * 1.1, (8.5 * plan.LINE_H_RATIO) / 72, 8.5), options: { color: C.foggy, fontSize: 8.5 } }] : []),
      ], { x: itemX, y, w: cols.item, h: 0.5, fontFace: FONT, valign: 'middle', margin: 0 });
      s.addText(plan.fitTextToBox(c.text || '', textW, 0.44, 10.5), { x: textX, y, w: textW, h: 0.5, fontFace: FONT, fontSize: 10.5, color: 'FFFFFF', valign: 'middle', margin: 0 });
      s.addText(plan.fitTextToBox(c.source || '', cols.source * 1.1, 0.44, 8.5), { x: SW - MX - cols.source - 0.12, y, w: cols.source, h: 0.5, fontFace: FONT, fontSize: 8.5, italic: true, color: G.mute, align: 'right', valign: 'middle', margin: 0 });
      y += 0.54;
    });
    s.addNotes(`Confirmed changes since ${since || 'the plan'}:\n${rows.map(line).join('\n')}`);
  });
}

// ---------- the deck ----------

if (SPLIT.fallback) console.warn("warning: no initiative is the pillar's own, so other-initiative L2s are drawn inline");

buildCover({
  title: `${data.pillar} Final Roadmap`,
  subtitle: data.quarter,
  date: new Date(`${TODAY}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
});

const overviewTitle = `${data.pillar} — Initiatives`;
(SPLIT.layout === 'separate'
  ? plan.overviewPagesWithBand(SPLIT.owned, plan.otherWorkRows(SPLIT.hosts, ASKS.inbound, SPLIT.owned.map((i) => i.color)), overviewTitle)
  : plan.overviewPages(SPLIT.owned, overviewTitle)
).forEach((page) => buildOverview(page, askColor));

// Our L2s under other teams' L1s are still our roadmap: they follow our own L1s
// as lanes named for the host, and spill onto a (cont.) slide like any lane.
roadmapSlides(`${data.pillar} — ${data.quarter} roadmap`, [
  ...SPLIT.owned.map((init) => capabilityLane(init)),
  ...SPLIT.hosts.map((init) => capabilityLane(init, { eyebrow: 'UNDER', color: C.lavender })),
], {
  notes: 'Markers sit on their Jira dates: EAP/GA from the date fields, C0 from the description. The orange line is today. A dashed marker with "?" is a date the Jira heading names but does not commit to. Lanes marked UNDER are our L2s that sit under another team\u2019s L1.' +
    (Object.keys(CATALOG.solutions).length ? ' Pills are the GTM Solutions each capability drives toward (its solution-* Jira labels, set in the Initiative Dashboard), coloured by Solution Group; dashed pills on a lane roll them up for the L1.' : '') +
    (CATALOG.solutions.platform ? ' A grey Platform pill marks work that serves all or most Solutions.' : ''),
});

const COMMIT = lib.commitmentLanes(ASKS, new Set());
const commitmentLanes = [
  ...COMMIT.inbound.map((lane) => ({ eyebrow: 'WE DELIVER FOR', name: lane.pillar, color: askColor(lane.pillar), unit: ['deliverable', 'deliverables'], rows: lane.rows.map((r) => deliverableRow({ ...r, direction: 'inbound' })) })),
  ...COMMIT.outbound.map((lane) => ({ eyebrow: 'WE NEED FROM', name: lane.pillar, color: C.plasticCheese, unit: ['ask', 'asks'], rows: lane.rows.map((r) => deliverableRow({ ...r, direction: 'outbound' })) })),
];
if (commitmentLanes.length) {
  roadmapSlides(`${data.pillar} — cross-pillar commitments`, commitmentLanes, {
    firstLabel: 'DELIVERABLE', legend: 'commitments',
    notes: 'From the P&T asks list. WE DELIVER FOR: what other pillars need from us (Committed and In Discussion asks; asks on our own L2s are on the roadmap instead), one row per deliverable, marked at its need-by date. WE NEED FROM: our asks of other pillars, at their need-by or else the ticket\u2019s Jira due date.',
  });
}

if (Array.isArray(data.changes) && data.changes.length) changeSlides(data.changes);

deck.writeFile({ fileName: OUT_PATH }).then(() => console.log('done:', OUT_PATH));
