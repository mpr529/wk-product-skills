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

// Dashboard grid tones on the dark Workiva background.
const G = { panel: '2A2A2A', line: '3A3A3A', lane: '303030', now: '2E3440', today: 'E8553A', mute: '9AA0A6', pillLine: '4A5568' };
const MARK = {
  C0: { fill: C.purple, ink: 'FFFFFF' },
  EAP: { fill: C.blue, ink: 'FFFFFF' },
  GA: { fill: C.zesty, ink: C.darkMatter },
  'Need-by': { fill: C.orange, ink: C.darkMatter },
  'Jira due': { fill: C.plasticCheese, ink: C.darkMatter },
};
// One outline colour per Solution Group (catalog group order); "+N" is muted.
const SOLUTION_TONES = [C.foggy, C.morningDew, C.lavender, C.plasticCheese];
const solutionTone = (group) => (group >= 0 ? SOLUTION_TONES[group % SOLUTION_TONES.length] : G.mute);
const CATALOG = data.solution_catalog || { groups: [], solutions: {} };
const solutionNames = (ids) => (ids || []).map((id) => (CATALOG.solutions[id] || {}).name).filter(Boolean);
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

// ---------- dated roadmap (Initiative Dashboard style) ----------

const WIN = lib.windowColumns(data.quarter, TODAY);
const YEAR = plan.quarterBounds(data.quarter).year;
const GRID = (() => {
  const x0 = MX;
  const x1 = SW - MX;
  const labelW = 3.8;
  const colW = (x1 - x0 - labelW) / (WIN.months.length + 1);
  const top = CONTENT_PAD + TITLE_H + 0.16;
  return { x0, x1, labelW, colW, gridX: x0 + labelW, laterX: x0 + labelW + WIN.months.length * colW, top, headH: 0.5, bottom: 6.72, edge: 0.25, gap: 0.46 };
})();
const LANE_H = 0.3;
const MIN_ROW_H = 0.38;
const MAX_ROW_H = 0.5;
// Compact mode: one-line rows, so a pillar that just overflows stays on one slide.
const COMPACT_LANE_H = 0.26;
const COMPACT_ROW_H = 0.28;
// L2 names are never cut short: a name wraps at full label width, and its row
// grows a line per extra name line.
const NAME_FONT = 9.5;
const NAME_LINE_H = (NAME_FONT * plan.LINE_H_RATIO) / 72;
// An L2's Jira key, small and muted under its name.
const KEY_FONT = 7.5;
const KEY_CHAR_W = 0.056;

function todayX() {
  const loc = lib.locate(WIN, TODAY);
  return loc ? GRID.gridX + (loc.col + loc.frac) * GRID.colW : null;
}

function gridLines(s, y, h, withToday = true) {
  for (let i = 0; i <= WIN.months.length; i++) {
    s.addShape(SHAPE.line, { x: GRID.gridX + i * GRID.colW, y, w: 0, h, line: { color: G.line, width: 0.75 } });
  }
  const tx = todayX();
  if (withToday && tx !== null) s.addShape(SHAPE.line, { x: tx, y, w: 0, h, line: { color: G.today, width: 1.75 } });
}

function header(s, firstLabel) {
  s.addShape(SHAPE.rect, { x: GRID.x0, y: GRID.top, w: GRID.x1 - GRID.x0, h: GRID.headH, fill: { color: G.panel }, line: { color: G.line, width: 0.75 } });
  WIN.months.forEach((m, i) => {
    const x = GRID.gridX + i * GRID.colW;
    if (m.current) s.addShape(SHAPE.rect, { x, y: GRID.top, w: GRID.colW, h: GRID.headH, fill: { color: G.now }, line: { color: G.line, width: 0.75 } });
    s.addText([{ text: m.label, options: { bold: true, fontSize: 10.5, color: m.current ? C.foggy : 'FFFFFF', breakLine: true } }, { text: m.sub, options: { fontSize: 8, color: G.mute } }],
      { x: x + 0.1, y: GRID.top + 0.04, w: GRID.colW - 0.14, h: GRID.headH - 0.08, fontFace: FONT, valign: 'middle', margin: 0 });
  });
  s.addText([{ text: WIN.laterLabel, options: { bold: true, fontSize: 10.5, color: 'FFFFFF', breakLine: true } }, { text: WIN.laterSub, options: { fontSize: 8, color: G.mute } }],
    { x: GRID.laterX + 0.1, y: GRID.top + 0.04, w: GRID.colW - 0.14, h: GRID.headH - 0.08, fontFace: FONT, valign: 'middle', margin: 0 });
  s.addText(firstLabel, { x: GRID.x0 + 0.14, y: GRID.top, w: GRID.labelW - 0.2, h: GRID.headH, fontFace: FONT, fontSize: 8, bold: true, color: G.mute, charSpacing: 1, valign: 'middle', margin: 0 });
  gridLines(s, GRID.top, GRID.headH, false);
}

function outlinePill(s, x, y, text, color, opts = {}) {
  const w = text.length * lib.PILL.charW + lib.PILL.pad;
  s.addShape(SHAPE.roundRect, { x, y, w, h: 0.17, fill: { color: G.panel }, line: { color, width: 0.75, dashType: opts.dashed ? 'dash' : 'solid' }, rectRadius: 0.085 });
  s.addText(text, { x, y, w, h: 0.17, fontFace: FONT, fontSize: 7, bold: true, color, align: 'center', valign: 'middle', margin: 0 });
  return w;
}

// Solution pills left to right from x; returns the width drawn.
function solutionPillsAt(s, x, y, pills, opts = {}) {
  let cx = x;
  pills.forEach((p) => {
    cx += outlinePill(s, cx, y, p.text, solutionTone(p.group), opts) + lib.PILL.gap;
  });
  return pills.length ? cx - x - lib.PILL.gap : 0;
}

const pillsWidth = (pills) => pills.reduce((w, p) => w + p.text.length * lib.PILL.charW + lib.PILL.pad, 0) + Math.max(0, pills.length - 1) * lib.PILL.gap;

function marker(s, cx, y, text, style, opts = {}) {
  const w = Math.max(0.36, text.length * 0.064 + 0.16);
  const hollow = opts.hollow || opts.dashed;
  s.addShape(SHAPE.roundRect, {
    x: cx - w / 2, y, w, h: 0.21, rectRadius: 0.105,
    fill: { color: hollow ? G.panel : style.fill },
    line: { color: style.fill, width: hollow ? 1 : 0.75, dashType: opts.dashed ? 'dash' : 'solid' },
  });
  s.addText(text, { x: cx - w / 2, y, w, h: 0.21, fontFace: FONT, fontSize: 7.5, bold: true, color: hollow ? style.fill : style.ink, align: 'center', valign: 'middle', margin: 0 });
  return w;
}

function laneHeader(s, y, lane, count, LANE_H) {
  s.addShape(SHAPE.rect, { x: GRID.x0, y, w: GRID.x1 - GRID.x0, h: LANE_H, fill: { color: G.lane }, line: { color: G.line, width: 0.75 } });
  gridLines(s, y, LANE_H);
  s.addShape(SHAPE.roundRect, { x: GRID.x0 + 0.14, y: y + LANE_H / 2 - 0.06, w: 0.12, h: 0.12, fill: { color: lane.color }, line: { color: lane.color }, rectRadius: 0.02 });
  const runs = [];
  if (lane.eyebrow) runs.push({ text: `${lane.eyebrow}  `, options: { bold: true, color: lane.color, fontSize: 8, charSpacing: 1 } });
  if (lane.name) runs.push({ text: `${lane.name}${lane.cont ? ' (cont.)' : ''}  `, options: { bold: true, color: 'FFFFFF', fontSize: 10 } });
  if (lane.key) runs.push({ text: lane.key, options: { bold: true, color: C.foggy, fontSize: 9.5, ...(lane.url ? { hyperlink: { url: lane.url } } : {}) } });
  s.addText(runs, { x: GRID.x0 + 0.34, y, w: GRID.labelW + GRID.colW * 2, h: LANE_H, fontFace: FONT, valign: 'middle', margin: 0, wrap: false });
  const t = `${count} ${count === 1 ? lane.unit[0] : lane.unit[1]}`;
  const w = t.length * 0.058 + 0.24;
  // An L1 lane's Solutions roll up from its capabilities: dashed, like the dashboard.
  // It gets the header room the lane's name leaves (estimated from its text).
  const nameEnd = GRID.x0 + 0.34 + (lane.eyebrow || '').length * 0.09 + ((lane.name || '').length + (lane.cont ? 8 : 0)) * 0.09 + (lane.key || '').length * 0.08 + 0.4;
  const rollup = lib.solutionPills(lane.solutions, CATALOG, Math.min(GRID.colW * 3, GRID.x1 - w - 0.24 - nameEnd), { shown: 3 });
  if (rollup.length) solutionPillsAt(s, GRID.x1 - w - 0.24 - pillsWidth(rollup), y + LANE_H / 2 - 0.085, rollup, { dashed: true });
  s.addShape(SHAPE.roundRect, { x: GRID.x1 - w - 0.12, y: y + LANE_H / 2 - 0.1, w, h: 0.2, fill: { color: G.lane }, line: { color: G.pillLine, width: 0.75 }, rectRadius: 0.05 });
  s.addText(t, { x: GRID.x1 - w - 0.12, y: y + LANE_H / 2 - 0.1, w, h: 0.2, fontFace: FONT, fontSize: 7.5, bold: true, color: C.foggy, align: 'center', valign: 'middle', margin: 0 });
}

// The label side of a row: a name line, then key · status · pill.
// Compact rows: key and name on one line, the pill right-aligned in the label column.
function compactLabel(s, y, rh, row) {
  // One name and "+N" at most: the capability name needs the room more.
  const pills = row.solutions ? lib.solutionPills(row.solutions, CATALOG, 1.35, { shown: 1 }) : [];
  const pillW = row.pill ? pillsWidth([row.pill]) : pillsWidth(pills);
  let x = GRID.x0 + 0.14;
  if (row.key) {
    const small = row.wrapName;
    s.addText(row.key, { x, y, w: 1.2, h: rh, fontFace: FONT, fontSize: small ? KEY_FONT : 8.5, bold: !small, color: small ? G.mute : C.foggy, valign: 'middle', margin: 0, ...(row.url ? { hyperlink: { url: row.url } } : {}) });
    x += row.key.length * (small ? KEY_CHAR_W : 0.07) + 0.1;
  }
  const nameW = GRID.x0 + GRID.labelW - 0.12 - pillW - 0.1 - x;
  s.addText(plan.fitTextToBox(row.name || '', nameW * 1.1, (9 * plan.LINE_H_RATIO) / 72, 9), {
    x, y, w: nameW, h: rh, fontFace: FONT, fontSize: 9, color: 'FFFFFF', valign: 'middle', margin: 0, wrap: false,
  });
  if (row.pill) outlinePill(s, GRID.x0 + GRID.labelW - 0.12 - pillW, y + rh / 2 - 0.085, row.pill.text, row.pill.color);
  else solutionPillsAt(s, GRID.x0 + GRID.labelW - 0.12 - pillW, y + rh / 2 - 0.085, pills);
}

// A wrapped name's lines, broken here at a conservative width rather than left
// to Slides: each line then fits for sure, the line count is known, and the name
// and key block can sit exactly centred in its row.
function nameLinesOf(row) {
  // The same 10% width allowance as the deck's other fits; Roboto at 9.5pt
  // still has room to spare at this count.
  const cpl = plan.charsPerLine((GRID.labelW - 0.2) * 1.1, NAME_FONT);
  const lines = [];
  let line = '';
  String(row.name || '').split(/\s+/).filter(Boolean).forEach((word) => {
    if (line && line.length + 1 + word.length > cpl) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  });
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
const nameLines = (row) => (row.wrapName ? nameLinesOf(row).length : 1);
const rowHeight = (row) => MIN_ROW_H + (nameLines(row) - 1) * NAME_LINE_H;

// One-line rows only when every wrapped name fits whole beside its key and pill.
function compactNameFits(row) {
  if (!row.wrapName) return true;
  const pills = row.solutions ? lib.solutionPills(row.solutions, CATALOG, 1.35, { shown: 1 }) : [];
  const x = GRID.x0 + 0.14 + (row.key ? row.key.length * KEY_CHAR_W + 0.1 : 0);
  const nameW = GRID.x0 + GRID.labelW - 0.12 - pillsWidth(pills) - 0.1 - x;
  return plan.textFitsBox(row.name || '', nameW, (9 * plan.LINE_H_RATIO) / 72, 9);
}

function rowLabel(s, y, rh, row) {
  if (rh < MIN_ROW_H - 0.05) return compactLabel(s, y, rh, row);
  let my;
  if (row.wrapName) {
    // The name block (all its lines, then the key line) sits centred in the row.
    const nameText = nameLinesOf(row);
    const lines = nameText.length;
    const top = y + (rh - rowHeight(row)) / 2;
    s.addText(nameText.map((text, i) => ({ text, options: { breakLine: i < lines - 1 } })), {
      x: GRID.x0 + 0.14, y: top + 0.03, w: GRID.labelW - 0.2, h: lines * NAME_LINE_H, fontFace: FONT, fontSize: NAME_FONT, color: 'FFFFFF', valign: 'middle', margin: 0, wrap: true,
    });
    my = top + 0.04 + lines * NAME_LINE_H;
  } else {
    const nameH = rh * 0.42;
    s.addText(plan.fitTextToBox(row.name || '', (GRID.labelW - 0.2) * 1.1, (9.5 * plan.LINE_H_RATIO) / 72, 9.5), {
      x: GRID.x0 + 0.14, y: y + rh * 0.06, w: GRID.labelW - 0.2, h: nameH, fontFace: FONT, fontSize: 9.5, color: 'FFFFFF', valign: 'middle', margin: 0, wrap: false,
    });
    my = y + rh * 0.52;
  }
  let x = GRID.x0 + 0.14;
  if (row.key) {
    // An L2's key is a small link: its name and Solutions carry the row.
    const small = row.wrapName;
    s.addText(row.key, { x, y: my, w: 1.2, h: 0.18, fontFace: FONT, fontSize: small ? KEY_FONT : 9.5, bold: !small, color: small ? G.mute : C.foggy, valign: 'middle', margin: 0, ...(row.url ? { hyperlink: { url: row.url } } : {}) });
    x += row.key.length * (small ? KEY_CHAR_W : 0.078) + 0.1;
  }
  const end = GRID.x0 + GRID.labelW - 0.12;
  let pills = [];
  let pillW = row.pill ? pillsWidth([row.pill]) : 0;
  if (row.solutions && row.solutions.length) {
    // Solutions get what the key and any status leave; a status gives up room
    // before the pills drop below one name and "+N".
    const metaNatural = row.meta ? 0.1 + row.meta.length * 0.064 + 0.1 : 0;
    pills = lib.solutionPills(row.solutions, CATALOG, end - x - metaNatural);
    if (pills.length < 2 && row.solutions.length > 1) pills = lib.solutionPills(row.solutions, CATALOG, end - x - 0.75);
    pillW = pillsWidth(pills);
  }
  if (row.meta) {
    const dot = row.metaDot !== false;
    if (dot) s.addShape(SHAPE.ellipse, { x, y: my + 0.06, w: 0.06, h: 0.06, fill: { color: C.blue }, line: { color: C.blue } });
    const mx = x + (dot ? 0.1 : 0);
    // The meta text gives way to the pill: it is cut short rather than run under it.
    const metaW = Math.max(0.4, end - pillW - 0.1 - mx);
    const meta = plan.fitTextToBox(row.meta, metaW * 1.1, (8 * plan.LINE_H_RATIO) / 72, 8);
    s.addText(meta, { x: mx, y: my, w: metaW, h: 0.18, fontFace: FONT, fontSize: 8, color: row.metaColor || 'FFFFFF', valign: 'middle', margin: 0, wrap: false });
    x = mx + Math.min(metaW, meta.length * 0.064) + 0.1;
  }
  if (row.pill) outlinePill(s, x, my + 0.005, row.pill.text, row.pill.color);
  else if (pills.length) solutionPillsAt(s, x, my + 0.005, pills);
}

function drawRow(s, y, rh, row, notesOnPage, run = '') {
  s.addShape(SHAPE.rect, { x: GRID.x0, y, w: GRID.x1 - GRID.x0, h: rh, fill: { color: C.darkMatter }, line: { color: G.line, width: 0.5 } });
  WIN.months.forEach((m, i) => {
    if (m.current) s.addShape(SHAPE.rect, { x: GRID.gridX + i * GRID.colW, y, w: GRID.colW, h: rh, fill: { color: G.now, transparency: 40 }, line: { color: G.now, transparency: 40 } });
  });
  gridLines(s, y, rh);
  rowLabel(s, y, rh, row);
  // Capability Group: a tone bar down the row's left edge. Adjacent members join
  // into one spine; the ends and a lone member are inset so runs read apart.
  if (row.group) {
    const inset = run === 'solo' ? 0.05 : run === 'start' ? 0.05 : 0;
    const inset2 = run === 'solo' || run === 'end' ? 0.05 : 0;
    s.addShape(SHAPE.rect, { x: GRID.x0, y: y + inset, w: 0.07, h: rh - inset - inset2, fill: { color: lib.groupTone(row.group.key) }, line: { color: lib.groupTone(row.group.key), width: 0 } });
  }

  const my = y + rh / 2 - 0.105;
  const placed = lib.placeMarkers(row.marks || [], WIN, { gridX: GRID.gridX, colW: GRID.colW, edge: GRID.edge, gap: GRID.gap });
  const laterX = GRID.laterX + 0.5;
  const xs = placed.map((m) => m.x).concat(row.later ? [laterX] : []);
  if (xs.length > 1) {
    const first = placed[0] || row.later;
    s.addShape(SHAPE.line, { x: Math.min(...xs), y: y + rh / 2, w: Math.max(...xs) - Math.min(...xs), h: 0, line: { color: (first.style || MARK[first.kind] || MARK.EAP).fill, width: 2, transparency: 35 } });
  }
  placed.forEach((m) => {
    const label = m.label || `${m.released ? '✓ ' : ''}${m.kind}${m.tentative ? '?' : ''}`;
    marker(s, m.x, my, label, m.style || MARK[m.kind], { hollow: m.released || m.hollow, dashed: m.passed || m.tentative });
  });
  if (row.later) {
    const later = row.later;
    marker(s, laterX, my, later.label || lib.laterLabel(later, YEAR), later.style || MARK[later.kind], {
      hollow: later.released || later.hollow,
      dashed: later.passed || later.tentative,
    });
  }

  // A note (leadership call or a missing-date remark) goes in the widest empty
  // stretch of the timeline so it never sits on a marker.
  if (row.note) {
    const left = GRID.gridX + 0.1;
    const right = GRID.x1 - 0.1;
    const taken = xs.map((x) => [x - 0.35, x + 0.35]).sort((a, b) => a[0] - b[0]);
    let best = [left, right];
    let cursor = left;
    let bestW = 0;
    taken.concat([[right, right]]).forEach(([a, b]) => {
      if (a - cursor > bestW) { bestW = a - cursor; best = [cursor, a]; }
      cursor = Math.max(cursor, b);
    });
    if (notesOnPage) notesOnPage.push(`${row.key}: ${row.note}`);
    if (bestW >= 1.0) {
      // Up to two lines, so a leadership call is not cut off mid-sentence.
      const noteH = Math.min(rh - 0.06, (2 * 7.5 * plan.LINE_H_RATIO) / 72);
      s.addText(plan.fitTextToBox(row.note, bestW - 0.2, noteH, 7.5), {
        x: best[0] + 0.1, y: y + (rh - noteH) / 2, w: bestW - 0.2, h: noteH, fontFace: FONT, fontSize: 7.5, italic: true, color: row.noteColor || G.mute, valign: 'middle', margin: 0, wrap: true,
      });
    }
  }
}

function legend(s, y, extra, kind = 'milestones') {
  let x = MX;
  const item = (text, style, label, opts = {}) => {
    const w = marker(s, x + 0.25, y, text, style, opts);
    s.addText(label, { x: x + 0.25 + w / 2 + 0.06, y, w: 1.8, h: 0.21, fontFace: FONT, fontSize: 8, color: G.mute, valign: 'middle', margin: 0 });
    x += 0.25 + w / 2 + 0.14 + label.length * 0.058;
  };
  if (kind === 'commitments') {
    item('Dec 15', MARK['Need-by'], 'Committed, needed by', {});
    item('Dec 15', MARK['Need-by'], 'Still In Discussion', { hollow: true });
    item('✓ Dec 15', MARK['Need-by'], 'Delivered', { hollow: true });
    item('Oct 1', MARK['Need-by'], 'Date passed, not delivered', { dashed: true });
  } else {
    item('C0', MARK.C0, 'Customer Zero');
    item('EAP', MARK.EAP, 'Early access');
    item('GA', MARK.GA, 'General availability');
    item('✓ GA', MARK.GA, 'Released', { hollow: true });
    item('GA', MARK.GA, 'Date passed, not released', { dashed: true });
  }
  (extra || []).forEach((e) => item(e.text, e.style, e.label, e.opts));
  s.addText(`Jira as of ${lib.monthDay(TODAY)}`, { x: SW - MX - 3.7, y, w: 2.3, h: 0.21, fontFace: FONT, fontSize: 8, color: G.mute, align: 'right', valign: 'middle', margin: 0 });
}

// The Solution Group colours, right of the slide title, for the groups this deck
// shows. Left off when a long title leaves no room; the speaker notes still
// explain the pills.
function solutionKey(s, title) {
  const used = new Set(Object.values(CATALOG.solutions).map((x) => x.group));
  const pills = CATALOG.groups.map((g, i) => ({ text: g, group: i })).filter((p) => used.has(p.text));
  if (!pills.length) return;
  const label = 'SOLUTION GROUPS';
  const labelW = label.length * 0.062 + 0.12;
  const x = SW - MX - labelW - pillsWidth(pills);
  if (x < MX + Math.min(title.length, 70) * 0.19 + 0.3) return;
  const y = CONTENT_PAD + (TITLE_H - 0.17) / 2;
  s.addText(label, { x, y, w: labelW, h: 0.17, fontFace: FONT, fontSize: 7, bold: true, color: G.mute, charSpacing: 1, valign: 'middle', margin: 0 });
  solutionPillsAt(s, x + labelW, y, pills);
}

// The Capability Groups on this slide, one tone swatch and name each, under the
// milestone legend. Nothing is drawn when no row on the slide has a group.
function groupKey(s, y, page) {
  const seen = new Map();
  page.forEach((lane) => lane.rows.forEach((r) => {
    if (r.group && !seen.has(r.group.key)) seen.set(r.group.key, r.group.label);
  }));
  if (!seen.size) return;
  let x = MX;
  s.addText('CAPABILITY GROUPS', { x, y, w: 1.35, h: 0.21, fontFace: FONT, fontSize: 7, bold: true, color: G.mute, charSpacing: 1, valign: 'middle', margin: 0 });
  x += 1.4;
  seen.forEach((label, key) => {
    const w = label.length * 0.056 + 0.3;
    if (x + w > SW - MX) return;
    s.addShape(SHAPE.rect, { x, y: y + 0.045, w: 0.07, h: 0.12, fill: { color: lib.groupTone(key) }, line: { color: lib.groupTone(key), width: 0 } });
    s.addText(label, { x: x + 0.12, y, w: w - 0.1, h: 0.21, fontFace: FONT, fontSize: 8, color: G.mute, valign: 'middle', margin: 0, wrap: false });
    x += w + 0.12;
  });
}

function roadmapSlides(title, lanes, opts = {}) {
  const usable = GRID.bottom - (GRID.top + GRID.headH);
  lanes.forEach((lane) => { if (lane.total === undefined) lane.total = lane.rows.length; });
  const wrap = lanes.some((l) => l.rows.some((r) => r.wrapName));
  const layout = lib.roadmapLayout(lanes, usable, {
    row: MIN_ROW_H, lane: LANE_H, compactLane: COMPACT_LANE_H,
    rowH: wrap ? rowHeight : undefined,
    compactRow: lanes.every((l) => l.rows.every(compactNameFits)) ? COMPACT_ROW_H : null,
  });
  const compact = layout.mode === 'compact';
  const laneH = compact ? COMPACT_LANE_H : LANE_H;
  layout.pages.forEach((page, pi) => {
    const pageTitle = pi ? `${title} (cont.)` : title;
    const s = darkSlide(pageTitle);
    const tagged = lanes.some((l) => (l.solutions || []).length);
    if (tagged) solutionKey(s, pageTitle);
    header(s, opts.firstLabel || (tagged ? 'INITIATIVE / CAPABILITY  \u00b7  SOLUTIONS' : 'INITIATIVE / CAPABILITY'));
    const nRows = page.reduce((n, l) => n + l.rows.length, 0);
    const fit = (usable - page.length * laneH) / Math.max(1, nRows);
    const rh = compact ? Math.min(MIN_ROW_H - 0.06, fit) : Math.max(MIN_ROW_H - 0.02, Math.min(MAX_ROW_H, fit));
    // Two-line rows with wrapped names: each row's own height, plus an even share
    // of the slack so a short page still fills the slide.
    const baseH = page.reduce((h, l) => h + l.rows.reduce((m, r) => m + rowHeight(r), 0), 0);
    const slack = Math.max(0, Math.min(MAX_ROW_H - MIN_ROW_H, (usable - page.length * laneH - baseH) / Math.max(1, nRows)));
    const heightOf = (row) => (wrap && !compact ? rowHeight(row) + slack : rh);
    let y = GRID.top + GRID.headH;
    const overflowNotes = [];
    let tentative = false;
    page.forEach((lane) => {
      laneHeader(s, y, lane, lane.total || lane.rows.length, laneH);
      y += laneH;
      const runs = lib.groupRuns(lane.rows);
      lane.rows.forEach((row, ri) => {
        if ((row.marks || []).some((m) => m.tentative)) tentative = true;
        // Pills shorten names and fold the rest into "+N"; the notes keep them whole.
        if (row.solutions && row.solutions.length) overflowNotes.push(`${row.key} Solutions: ${solutionNames(row.solutions).join('; ')}`);
        if (row.group) overflowNotes.push(`${row.key} Capability Group: ${row.group.label}`);
        drawRow(s, y, heightOf(row), row, overflowNotes, runs[ri]);
        y += heightOf(row);
      });
    });
    const extra = (opts.legendExtra || []).slice();
    if (tentative) extra.unshift({ text: 'C0?', style: MARK.C0, label: 'Tentative in Jira', opts: { dashed: true } });
    legend(s, y + 0.12, extra, opts.legend);
    groupKey(s, y + 0.12 + 0.26, page);
    const notes = [opts.notes, ...overflowNotes].filter(Boolean).join('\n');
    if (notes) s.addNotes(notes);
  });
}

// ---------- rows ----------

const SPLIT = plan.splitInitiatives(data);
const NOTES = data.notes || [];

function noteText(n) {
  const who = [n.by && n.by.split(' ')[0], n.on && lib.monthDay(n.on)].filter(Boolean).join(', ');
  return `${n.note}${who ? ` (${who})` : ''}`;
}

function noteFor(key) {
  const n = key && lib.noteFor(NOTES, key);
  return n ? noteText(n) : null;
}

function capabilityRow(cap) {
  const { marks, later } = lib.capabilityMarks(cap, WIN, TODAY);
  const note = lib.noteFor(NOTES, cap.key);
  return {
    // No status: the markers say where it stands, and the name and Solutions need the room.
    key: cap.key, url: cap.url, name: cap.name, wrapName: true,
    solutions: cap.solutions || [], group: cap.group || null,
    marks, later, note: note ? noteText(note) : null,
  };
}

function capabilityLane(init, extra = {}) {
  return {
    name: init.name, key: init.key, url: init.url, color: A4label(init.color), unit: ['capability', 'capabilities'],
    rows: lib.clusterByGroup(init.capabilities.map(capabilityRow)), total: init.capabilities.length, solutions: init.solutions || [], ...extra,
  };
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
