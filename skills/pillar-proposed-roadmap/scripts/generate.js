const path = require('node:path');
const fs = require('node:fs');
const lib = require('./generate-lib.js');

let pptxgen;
try {
  pptxgen = require('pptxgenjs');
} catch {
  console.error(
    'generate.js: pptxgenjs not found. Install it and set NODE_PATH, e.g.\n' +
      '  npm install -g pptxgenjs@4.0.1\n' +
      '  export NODE_PATH="$(npm root -g)"'
  );
  process.exit(1);
}

const ASSETS_DIR =
  process.env.PQP_ASSETS_DIR ||
  path.join(
    require('node:os').homedir(),
    '.cache',
    'wk-product-skills',
    'pillar-proposed-roadmap',
    'assets'
  );
// A deck with no brand assets builds fine and exits 0 — it just silently loses
// the logo and cover art, which looks exactly like a successful run. Say so once
// up front rather than letting an unbranded deck reach a stakeholder unnoticed.
const BRAND_SENTINEL = 'workiva-logo-white.png';
if (!fs.existsSync(path.join(ASSETS_DIR, BRAND_SENTINEL))) {
  const why = fs.existsSync(ASSETS_DIR) ? 'has no brand assets' : 'does not exist';
  console.warn(
    `generate.js: WARNING — ${ASSETS_DIR} ${why}.\n` +
      '  The deck will build WITHOUT the Workiva logo and cover art.\n' +
      '  Run: python3 scripts/stage1_extract.py   (set PQP_ASSETS_DIR first to use another directory)'
  );
}

const deck = new pptxgen();
const SHAPE_TYPE = deck.ShapeType;

deck.layout = 'LAYOUT_WIDE';
deck.author = 'Workiva Creative';

// Deck font. Roboto for Google Slides compatibility (native Google font).
const FONT = 'Roboto';

// Global counter to tag each plan item's shapes with a shared group id.
let ITEM_SEQ = 0;

const SW = 13.33,
  SH = 7.5;
const CONTENT_PAD = 0.54;
const MX = CONTENT_PAD;
const TITLE_H = 0.55,
  TITLE_GAP = 0.32;
const CONTENT_Y = CONTENT_PAD + TITLE_H + TITLE_GAP; // 1.41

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

function milestoneBadgeColor(kind) {
  if (kind === 'C0') return C.foggy;
  if (kind === 'GA') return C.paper;
  if (kind === 'TBD') return C.plasticCheese;
  if (kind === 'Prior') return 'D6D6D6';
  if (kind === 'No L3') return 'F4A3A3';
  if (/L3$/.test(kind)) return C.steel;
  if (kind === 'Late') return 'A33B32';
  return '9AA0A6';
}

function textOn(bg) {
  const dark = ['0074E8', '8C4CBD', '333333', '232323', '0E0E0E', 'A33B32'];
  return dark.includes(bg.replace('#', '')) ? 'FFFFFF' : '333333';
}

const LOGO_H = 0.42;
const LOGO_W = +(LOGO_H * (1697 / 743)).toFixed(3);
const LOGO_STD = { x: SW - LOGO_W - 0.35, y: SH - 0.6, w: LOGO_W, h: LOGO_H };

function assetIsReal(filename, minBytes) {
  const threshold = minBytes !== undefined ? minBytes : 10000;
  const assetPath = path.join(ASSETS_DIR, filename);
  return fs.existsSync(assetPath) && fs.statSync(assetPath).size >= threshold;
}

function addChrome(slide, dark = true, isCover = false) {
  const flagFile = dark ? 'triangle-white.png' : 'triangle-steel.png';
  if (assetIsReal(flagFile, 200)) {
    slide.addImage({ path: path.join(ASSETS_DIR, flagFile), x: 0.4, y: 0.25, w: 0.29, h: 0.24 });
  }
  if (!isCover) {
    const logoFilename = dark ? 'workiva-logo-white.png' : 'workiva-logo-steel.png';
    if (assetIsReal(logoFilename, 10000)) {
      slide.addImage({ path: path.join(ASSETS_DIR, logoFilename), ...LOGO_STD });
    }
  }
}

// ---------- COVER ----------
function buildCover(pres, { title, subtitle, date, dark = true, variant = 1 }) {
  const slide = newSlide(pres);
  const bg = dark ? C.darkMatter : C.warmLight;
  slide.background = { color: bg };
  const bgFile = dark ? `cover_dark_${variant}.png` : `cover_light_${variant}.png`;
  if (assetIsReal(bgFile, 10000)) {
    slide.addImage({ path: path.join(ASSETS_DIR, bgFile), x: -0.01, y: -0.01, w: 13.35, h: 7.52 });
  }
  addChrome(slide, dark, true);
  const COVER_MX = 0.82;
  const COVER_LOGO_H = 1.0;
  const COVER_LOGO_W = +(COVER_LOGO_H * (1697 / 743)).toFixed(3);
  const logoFile = dark ? 'workiva-logo-white.png' : 'workiva-logo-steel.png';
  if (assetIsReal(logoFile))
    slide.addImage({
      path: path.join(ASSETS_DIR, logoFile),
      x: COVER_MX,
      y: 0.72,
      w: COVER_LOGO_W,
      h: COVER_LOGO_H,
    });
  slide.addText(title, {
    x: COVER_MX,
    y: 2.1,
    w: 9.5,
    h: 1.4,
    fontFace: FONT,
    fontSize: 34,
    bold: true,
    color: textOn(bg),
    align: 'left',
    valign: 'top',
  });
  if (subtitle)
    slide.addText(subtitle, {
      x: COVER_MX,
      y: 3.7,
      w: 8.5,
      h: 0.45,
      fontFace: FONT,
      fontSize: 16,
      bold: false,
      italic: false,
      color: textOn(bg),
      align: 'left',
      wrap: false,
    });
  if (date)
    slide.addText(date, {
      x: COVER_MX,
      y: 6.5,
      w: 6,
      h: 0.4,
      fontFace: FONT,
      fontSize: 12,
      color: textOn(bg),
      align: 'left',
    });
}

// ---------- PLAN MATRIX ----------
// Line-count and width estimates come from lib.estLines / lib.wrapEstimate. There
// is deliberately no copy of that heuristic here: the measuring pass below, the
// per-bar fitter (lib.fitBarLabel) and the regression tests must all use one
// implementation, or a bar gets sized by one formula and drawn by another.

// All plan-slide geometry that depends only on the month columns, not on the
// initiatives. Shared by the measurement pass and the drawing pass so the two can
// never disagree about where the grid starts and ends.
function planGeometry(months, labelWArg) {
  // Stays 2.35" even though a lane chip now also carries a capability group
  // name. Widening it to 2.8" was measured on the Sustainability deck and made
  // things WORSE overall: it bought ~0.45" of chip and took the same off every
  // month column, which pushed five L2 bar labels into an ellipsis to rescue one
  // group name that was still too long to fit. The chip steps its font down
  // instead (see nameFont below), and a group name is shown whole on every
  // detail card either way.
  const labelW = labelWArg !== undefined ? labelWArg : 2.35;
  const gridX = MX + labelW + 0.1;
  const gridW = SW - MX - gridX;
  const nMonths = months.length;
  const colW = gridW / nMonths;
  const headerY = CONTENT_PAD + TITLE_H + 0.14;
  const headerH = 0.4;
  const gridTop = headerY + headerH + 0.08;
  const legendH = 0.72;
  const gridBottom = 6.95 - legendH; // leave room for the two-row legend
  const stripeW = 0.11;
  return {
    labelW,
    gridX,
    gridW,
    nMonths,
    colW,
    headerY,
    headerH,
    gridTop,
    gridBottom,
    gridH: gridBottom - gridTop,
    rowGap: 0.1,
    barGap: 0.09,
    stripeW,
    // Each dated bar is confined to a SINGLE month column so it reads as that
    // delivery month. A bar with no in-quarter date uses spanBarW and runs the grid.
    barW: colW - 0.18,
    spanBarW: gridW - 0.12,
    textPadL: stripeW + 0.1,
    V_PAD: 0.09,
  };
}

// An inline badge eats into the label's width. Below this much usable width the
// label is unreadable (with five columns and the fixed 0.384" chip the inline
// layout leaves 1.01"; at six columns it left 0.68"), so the badge moves to a strip
// ABOVE the label and the label takes the full inner bar width instead — 1.47" at
// five columns.
const PLAN_MIN_INLINE_LABEL_W = 0.9;

// The EAP/GA chip is one fixed size everywhere — see lib.PLAN_BADGE_H. It no
// longer scales with the bar's font, and it is no longer clamped per layout, so a
// milestone chip looks identical on every bar of the slide.
const BADGE_H = lib.PLAN_BADGE_H;
const BADGE_W = lib.PLAN_BADGE_W;
const BADGE_FS = lib.PLAN_BADGE_FONT;

// The LEGEND key is a separate, larger size. It is not drawn on a bar, so it costs
// no label width, and it is the one chip a reader has to decode.
const LEGEND_BADGE_W = 0.5;
const LEGEND_BADGE_H = 0.24;
const LEGEND_BADGE_FS = 8.5;

// The two candidate label boxes for a bar of height `barH`, matching EXACTLY the
// boxes the draw loop below hands to addText().
//
// The strip box keeps its `Math.max(0, ...)`: on a bar too short to hold the fixed
// chip plus any label the strip box collapses to zero height, fitBarLabel() then
// returns empty text for it, and betterBarLabelFit() picks the inline layout — so
// a full-size strip badge is never drawn on a bar that cannot contain it.
// Roboto runs wider than the shared 0.55 character-width estimate, and pptxgenjs
// does not clip. Fit labels into a narrower box than the one they are drawn in.
const BAR_LABEL_W_SAFETY = 0.78;

function planLabelBoxes(nBadges, g, barH, span) {
  const width = span ? g.spanBarW : g.barW;
  return {
    inline: {
      w: Math.max(0.05, (width - g.textPadL - 0.18 - (nBadges ? BADGE_W : 0)) * BAR_LABEL_W_SAFETY),
      h: Math.max(0, barH - 0.06),
    },
    strip: {
      w: Math.max(0.05, (width - g.textPadL - 0.1) * BAR_LABEL_W_SAFETY),
      h: Math.max(0, barH - 0.13 - BADGE_H),
    },
  };
}

// Which of the two bar layouts a given item uses, and the usable label box that
// layout leaves. Called by BOTH the measuring pass and the draw loop so the
// predicted line count is the line count that actually gets drawn.
function planLabelLayout(milestones, g, span) {
  const nBadges = (milestones || []).length;
  const width = span ? g.spanBarW : g.barW;
  const inlineW = (width - g.textPadL - 0.18 - (nBadges ? BADGE_W : 0)) * BAR_LABEL_W_SAFETY;
  const stripW = (width - g.textPadL - 0.1) * BAR_LABEL_W_SAFETY;
  const twoUp = nBadges >= 2 || (nBadges === 1 && inlineW < PLAN_MIN_INLINE_LABEL_W);
  return {
    twoUp,
    nBadges,
    usableW: Math.max(0.05, twoUp ? stripW : inlineW),
    strip: twoUp && nBadges ? BADGE_H + 0.08 : 0,
  };
}

// Text metrics and per-item natural heights at a given font size.
function planMetricsAt(fontSize, initiatives, g) {
  const lineH = (fontSize * 1.2) / 72;
  const badgeH = BADGE_H; // fixed: the chip does NOT scale with the font
  const badgeW = BADGE_W;
  const heights = initiatives.map((init) =>
    (init.items || []).map((it) => {
      const ms = it.milestones || (it.badge ? [{ month: it.startMonth, kind: it.badge }] : []);
      // usable text width must match the DRAW layout so predicted line-count is
      // accurate — hence the shared planLabelLayout().
      const layout = planLabelLayout(ms, g, !!it.spanAll);
      const lines = lib.estLines(it.label, layout.usableW, fontSize);
      return Math.max(badgeH + 0.04, lines * lineH + g.V_PAD + layout.strip);
    })
  );
  return { fs: fontSize, lineH, badgeH, badgeW, heights, slot2Line: 2 * lineH + g.V_PAD };
}

// Measure one plan slide's worth of initiatives.
//
// The slot counts come from lib.assignPlanSlots — the SAME assignment the draw
// loop uses — so a row is always sized for the number of bars that will actually
// be stacked in it. Sizing from column depth instead is what let a row-pinned
// EAP/GA pair push a later item into a slot the row had no height for.
//
// Returns the largest font size whose layout fits, or (when nothing fits, even at
// the smallest legible size) the 6.5pt attempt with `plan.fits === false`.
function measurePlanPage(initiatives, g) {
  const slots = initiatives.map((init) => lib.assignPlanSlots(init.items, g.nMonths));
  const slotsByRow = slots.map((s) => s.nSlots);
  let best = null;
  for (let fontSize = 10; fontSize >= 6.5; fontSize -= 0.5) {
    const M = planMetricsAt(fontSize, initiatives, g);
    const naturalSlotH = initiatives.map((init, ri) =>
      // row slot height = that row's tallest item (+ breathing room), capped so a
      // single very long label can't dominate the whole slide
      Math.min(Math.max(0.1, ...M.heights[ri]) + 0.05, M.slot2Line + 0.16)
    );
    const plan = lib.planRowLayout(slotsByRow, naturalSlotH, {
      gridTop: g.gridTop,
      gridBottom: g.gridBottom,
      rowGap: g.rowGap,
      barGap: g.barGap,
      // Per lane, not one figure: a chip with a two-line eyebrow needs a taller
      // row than a plain one, or the group name below it is ellipsized at the
      // font floor. See generate-lib.js laneChipMinRowH().
      minRowH: initiatives.map((init) =>
        lib.laneChipMinRowH(lib.laneEyebrowLines(init.eyebrow, lib.laneNameW(g.labelW)))
      ),
    });
    best = { initiatives, M, plan, slots };
    if (plan.fits) return best;
  }
  return best;
}

// Split the initiatives across as many plan slides as it takes for every bar to
// land inside the grid. Greedy longest-prefix-that-fits, mirroring how
// detailSlidesFor() spills capability cards onto a "(cont.)" slide.
//
function paginatePlanInitiatives(initiatives, g) {
  const pages = [];
  let remaining = (initiatives || []).slice();
  while (remaining.length) {
    let fitted = null;
    for (let n = remaining.length; n >= 1; n--) {
      const measured = measurePlanPage(remaining.slice(0, n), g);
      if (measured.plan.fits) {
        fitted = measured;
        break;
      }
    }
    if (!fitted) {
      const chunks = lib.splitPlanInitiative(
        remaining[0],
        (items) => measurePlanPage([{ ...remaining[0], items }], g).plan.fits
      );
      pages.push(...chunks.map((chunk) => measurePlanPage([chunk], g)));
      remaining = remaining.slice(1);
      continue;
    }
    pages.push(fitted);
    remaining = remaining.slice(fitted.initiatives.length);
  }
  return pages;
}

// The plan legend: status stripes on the first line, milestone chips on the second.
// A plan slide that draws something else (the cross-pillar asks slide) passes its
// own legend so neither slide explains marks it does not use.
const PLAN_LEGEND = {
  status: [
    { c: lib.statusStripe('In Progress'), t: 'In Progress', tw: 1.15 },
    { c: lib.statusStripe('Scoping'), t: 'Scoping / Discovery', tw: 1.65 },
    { c: lib.statusStripe('Prioritized To Do'), t: 'Prioritized', tw: 1.05 },
    { c: lib.statusStripe('Not Started'), t: 'Not started', tw: 1.1 },
    { c: lib.statusStripe('On Hold'), t: 'On hold', tw: 0.8 },
  ],
  badges: [
    { c: '9AA0A6', t: 'Early Access', swatch: 'EAP', tw: 1.35 },
    { c: C.paper, t: 'Generally Available', swatch: 'GA', tw: 1.85 },
    { c: C.plasticCheese, t: 'Dates not set', swatch: 'TBD', tw: 1.3 },
    { c: 'D6D6D6', t: 'Before this quarter', swatch: 'Prior', tw: 1.55 },
  ],
};

// With Customer Zero on the plan (`show_c0`), C0 leads the key: it is the first
// step of delivery.
const PLAN_LEGEND_C0 = {
  status: PLAN_LEGEND.status,
  badges: [{ c: C.foggy, t: 'Customer Zero', swatch: 'C0', tw: 1.4 }, ...PLAN_LEGEND.badges],
};

function buildPlan(pres, { title, months, initiatives, labelW: labelWArg, legend }) {
  const g = planGeometry(months, labelWArg);
  const pages = paginatePlanInitiatives(initiatives || [], g);
  if (pages.length === 0) {
    renderPlanSlide(pres, { title, months, g, page: measurePlanPage([], g), indexOffset: 0, legend });
    return;
  }
  let offset = 0;
  pages.forEach((page, i) => {
    renderPlanSlide(pres, {
      title: i === 0 ? title : `${title} (cont.)`,
      months,
      g,
      page,
      indexOffset: offset,
      legend,
    });
    offset += page.initiatives.length;
  });
}

function renderPlanSlide(pres, { title, months, g, page, indexOffset = 0, legend = PLAN_LEGEND }) {
  const initiatives = page.initiatives || [];
  const M = page.M;
  const plan = page.plan;
  const slotsByRow = page.slots;

  const slide = newSlide(pres);
  const bg = C.darkMatter;
  slide.background = { color: bg };
  addChrome(slide, true, false);

  // Title
  slide.addText(title, {
    x: MX,
    y: CONTENT_PAD,
    w: SW - 2 * MX,
    h: TITLE_H,
    fontFace: FONT,
    fontSize: 28,
    bold: true,
    color: textOn(bg),
    align: 'left',
    valign: 'middle',
  });

  const {
    labelW,
    gridX,
    gridW,
    nMonths,
    colW,
    headerY,
    headerH,
    gridTop,
    gridBottom,
    gridH,
    barGap,
    stripeW,
    barW,
    spanBarW,
    textPadL,
  } = g;
  const FS_EFF = M.fs;
  const effBarGap = barGap;

  // Month header pills
  months.forEach((m, i) => {
    const hx = gridX + i * colW;
    slide.addShape(pres.ShapeType.roundRect, {
      x: hx + 0.04,
      y: headerY,
      w: colW - 0.08,
      h: headerH,
      fill: { color: C.steel },
      line: { color: C.steel },
      rectRadius: 0.06,
    });
    slide.addText(m, {
      x: hx + 0.04,
      y: headerY,
      w: colW - 0.08,
      h: headerH,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle',
    });
  });

  // month vertical divider lines (subtle)
  for (let i = 1; i < nMonths; i++) {
    const lx = gridX + i * colW;
    slide.addShape(pres.ShapeType.line, {
      x: lx,
      y: gridTop,
      w: 0,
      h: gridH,
      line: { color: C.steel, width: 1 },
    });
  }

  // Rows (one per initiative)
  initiatives.forEach((init, ri) => {
    const row = plan.rows[ri];
    const rowH = row.h;
    const ry = row.y;

    // Initiative color (shared by its plan items).
    // `init.color` is the palette index parse_jira.py assigned to this initiative;
    // honour it so the swimlane colour is a property of the DATA, not of the
    // render order. Reordering initiatives in pillar_data.json therefore moves
    // each initiative's colour with it. Fall back to the row index only when the
    // data has no colour (e.g. a hand-written file).
    // `colorHex` is a fixed lane colour chosen by the caller (the asks slide
    // colours lanes by requesting pillar); otherwise the palette index applies.
    const initColor =
      init.colorHex ||
      A4label(init.color !== undefined && init.color !== null ? init.color : indexOffset + ri);

    // Initiative label chip (left)
    slide.addShape(pres.ShapeType.roundRect, {
      x: MX,
      y: ry,
      w: labelW,
      h: rowH,
      fill: { color: initColor },
      line: { color: initColor },
      rectRadius: 0.08,
    });
    const nameW = lib.laneNameW(labelW);
    // An eyebrow is a short, upper-case line above the name: on the asks slide it
    // names the pillar that owns the lane's L1. It takes a fixed band at the top
    // of the chip and the name keeps the rest.
    // Letter spacing widens the eyebrow, so fit it to 80% of the chip width.
    // A one-line band holds about 22 upper-case characters at 8.5pt. An L1 name
    // longer than that ("Agentic Sustainability Management") used to be
    // ellipsized on EVERY lane of the slide, so the band takes a second line
    // rather than cut the name: no font size fixes it, because the cost is the
    // letter spacing, not the glyphs.
    // Shared with the row-height floor (lib.laneChipMinRowH), so the height this
    // chip needs and the height the row was given are decided by one set of
    // numbers rather than two that can drift apart.
    const EYEBROW_FS = lib.LANE_EYEBROW_FS;
    const EYEBROW_LINE_H = lib.LANE_EYEBROW_LINE_H;
    const eyebrowText = init.eyebrow ? String(init.eyebrow).toUpperCase() : '';
    const eyebrowLines = lib.laneEyebrowLines(init.eyebrow, nameW) || 1;
    const eyebrowH = init.eyebrow ? EYEBROW_LINE_H * eyebrowLines : 0;
    if (init.eyebrow) {
      const eyebrow = lib.fitTextToBox(eyebrowText, nameW * 0.8, eyebrowH, EYEBROW_FS);
      slide.addText(eyebrow, {
        x: MX + 0.14,
        y: ry + 0.07,
        w: nameW,
        h: eyebrowH,
        fontFace: FONT,
        fontSize: EYEBROW_FS,
        bold: true,
        charSpacing: 1.5,
        color: textOn(initColor),
        align: 'left',
        valign: 'top',
        margin: 0,
        wrap: eyebrowLines > 1,
      });
    }
    const nameH = Math.max(0.2, rowH - 0.08 - eyebrowH);
    // An eyebrowed chip loses height to the eyebrow, and a lane holding one bar is
    // short: step its name down to 9pt before truncating. Plain chips are unchanged.
    // Its width estimate is also less conservative (0.9 vs 0.78 of the chip): the
    // stepped-down bold name measures close to the estimator's character width.
    const nameFitW = nameW * (init.eyebrow ? 0.9 : 0.78);
    let nameFont = 11;
    let initName = lib.fitTextToBox(init.name, nameFitW, Math.max(0.2, nameH - 0.02), nameFont);
    // Down to 8pt, not 9: a capability group name ("Sustainability Intelligent
    // Projects Customer Zero") is longer than any L1 name, and the last point of
    // type size is what keeps it whole rather than ellipsized.
    while (init.eyebrow && initName !== init.name && nameFont > lib.LANE_NAME_MIN_FONT) {
      nameFont -= 1;
      initName = lib.fitTextToBox(init.name, nameFitW, Math.max(0.2, nameH - 0.02), nameFont);
    }
    slide.addText(initName, {
      x: MX + 0.14,
      y: ry + 0.04 + eyebrowH,
      w: nameW,
      h: nameH,
      fontFace: FONT,
      fontSize: nameFont,
      bold: true,
      color: textOn(initColor),
      align: 'left',
      valign: 'middle',
      margin: 0,
      wrap: true,
    });

    // Row track background
    slide.addShape(pres.ShapeType.roundRect, {
      x: gridX + 0.02,
      y: ry,
      w: gridW - 0.04,
      h: rowH,
      fill: { color: '2E2E2E' },
      line: { color: '2E2E2E' },
      rectRadius: 0.06,
    });

    // Items as bars — each fits WITHIN its delivery-month column, colored by initiative.
    // Layout: every month COLUMN fills top-down independently from the top of the row
    // (not a diagonal Gantt cascade). An item's vertical slot = its order within its column.
    // Items sharing a `row` index are pinned to the SAME slot across columns so a split
    // EAP/GA capability stays on one horizontal line.
    const items = init.items;

    // Slot assignment and bar geometry come from the SAME measurement pass that
    // sized this row (lib.assignPlanSlots + lib.planRowLayout). Recomputing
    // either here would reopen the gap between "how tall the row was made" and
    // "how many bars get stacked in it".
    const { colOfItem, slotOfItem } = slotsByRow[ri];
    const barHRow = row.slotH;
    const stackTop = row.stackTop;

    items.forEach((it, i) => {
      const barH = barHRow;
      const by = stackTop + slotOfItem[i] * (barH + effBarGap);
      const deliveryMonth = colOfItem[i];
      const milestones =
        it.milestones || (it.badge ? [{ month: it.startMonth, kind: it.badge }] : []);

      const span = !!it.spanAll;
      // A dated bar sits in its delivery month. A bar with no in-quarter date
      // runs the full grid so it is visible without implying a month.
      const drawW = span ? spanBarW : barW;
      const bx = span ? gridX + 0.06 : gridX + deliveryMonth * colW + (colW - barW) / 2;

      const gid = `IT_${ITEM_SEQ++}`; // shared tag for all shapes of this plan item

      // Bar filled with the initiative color
      slide.addShape(pres.ShapeType.roundRect, {
        x: bx,
        y: by,
        w: drawW,
        h: barH,
        objectName: gid,
        fill: { color: initColor },
        line: { color: initColor },
        rectRadius: 0.06,
      });

      // Left status stripe
      const stripe = lib.statusStripe(it.status);
      slide.addShape(pres.ShapeType.roundRect, {
        x: bx,
        y: by,
        w: stripeW,
        h: barH,
        objectName: gid,
        fill: { color: stripe },
        line: { color: stripe },
        rectRadius: 0.06,
      });
      slide.addShape(pres.ShapeType.rect, {
        x: bx + stripeW / 2,
        y: by,
        w: stripeW / 2,
        h: barH,
        objectName: gid,
        fill: { color: stripe },
        line: { color: stripe },
      });
      // thin dark divider separating the stripe from the bar fill (extra contrast)
      slide.addShape(pres.ShapeType.rect, {
        x: bx + stripeW,
        y: by,
        w: 0.018,
        h: barH,
        objectName: gid,
        fill: { color: C.darkMatter },
        line: { color: C.darkMatter },
      });

      const hasBadge = milestones.length > 0;
      const sortedMs = milestones.slice().sort((a, b) => a.month - b.month);

      // PER-BAR label fit. The slide-level font search sized the ROW; it never
      // checked whether a given label fits the bar it lands in. With six columns
      // a 45-character label at the slide font wanted eight lines in a 0.6" bar,
      // and pptxgenjs does not clip — that is how label text ended up in the
      // gutter and above the grid. Both layouts are measured and the one that
      // keeps more of the label wins: the top strip is wider (1.47" vs 1.01" at
      // five columns) but costs vertical room, so neither is always best.
      const boxes = planLabelBoxes(sortedMs.length, g, barH, span);
      const inlineFit = lib.fitBarLabel(it.label, boxes.inline.w, boxes.inline.h, {
        maxFontSize: FS_EFF,
      });
      const stripFit = lib.fitBarLabel(it.label, boxes.strip.w, boxes.strip.h, {
        maxFontSize: FS_EFF,
      });
      const twoUp = hasBadge && lib.betterBarLabelFit(stripFit, inlineFit);
      const labelBox = twoUp ? boxes.strip : boxes.inline;
      const labelFit = twoUp ? stripFit : inlineFit;
      // One fixed chip size on every bar, in both layouts. 0.16" is below
      // lib.PLAN_MIN_SLOT_H (0.17"), so the inline chip — which is centred on the
      // bar — can never hang out of the bar it sits in, and the strip box above
      // collapses before a strip chip could run past a short bar.
      const bH = BADGE_H;
      const bW = BADGE_W;
      const badgeFS = BADGE_FS;

      if (twoUp) {
        // Badges in a compact top strip (left-aligned); label fills full width below
        let bxCur = bx + textPadL;
        const mby = by + 0.05;
        sortedMs.forEach((ms) => {
          const badgeColor = milestoneBadgeColor(ms.kind);
          slide.addShape(pres.ShapeType.roundRect, {
            x: bxCur,
            y: mby,
            w: bW,
            h: bH,
            objectName: gid,
            fill: { color: badgeColor },
            line: { color: badgeColor },
            rectRadius: 0.04,
          });
          slide.addText(ms.kind, {
            x: bxCur - 0.08,
            y: mby,
            w: bW + 0.16,
            h: bH,
            objectName: gid,
            fontFace: FONT,
            fontSize: badgeFS,
            bold: true,
            color: textOn(badgeColor),
            align: 'center',
            valign: 'middle',
            wrap: false,
          });
          bxCur += bW + 0.06;
        });
        const textTop = mby + bH + 0.04;
        slide.addText(labelFit.text, {
          ...barLabelLink(it),
          x: bx + textPadL,
          y: textTop,
          objectName: gid,
          w: labelBox.w,
          h: labelBox.h,
          margin: 0,
          fontFace: FONT,
          fontSize: labelFit.fontSize,
          bold: false,
          color: textOn(initColor),
          align: 'left',
          valign: 'top',
          wrap: true,
        });
      } else {
        // Single (or no) badge inline at the left, label to its right, vertically centered
        let labelX = bx + textPadL;
        if (hasBadge) {
          const ms = sortedMs[0];
          const badgeColor = milestoneBadgeColor(ms.kind);
          const mby = by + (barH - bH) / 2;
          const mbx = bx + textPadL;
          slide.addShape(pres.ShapeType.roundRect, {
            x: mbx,
            y: mby,
            w: bW,
            h: bH,
            objectName: gid,
            fill: { color: badgeColor },
            line: { color: badgeColor },
            rectRadius: 0.04,
          });
          slide.addText(ms.kind, {
            x: mbx - 0.08,
            y: mby,
            w: bW + 0.16,
            h: bH,
            objectName: gid,
            fontFace: FONT,
            fontSize: badgeFS,
            bold: true,
            color: textOn(badgeColor),
            align: 'center',
            valign: 'middle',
            wrap: false,
          });
          labelX = mbx + bW + 0.1;
        }
        slide.addText(labelFit.text, {
          ...barLabelLink(it),
          x: labelX,
          y: by + 0.03,
          objectName: gid,
          w: labelBox.w,
          h: labelBox.h,
          margin: 0,
          fontFace: FONT,
          fontSize: labelFit.fontSize,
          bold: false,
          color: textOn(initColor),
          align: 'left',
          valign: 'middle',
          wrap: true,
        });
      }
    });
  });

  // Legend. Status on the first line, milestone chips on the second.
  const legendY = gridBottom + 0.08;
  let lx = MX;
  // Status stripe legend
  const statusLegend = legend.status;
  statusLegend.forEach((li) => {
    slide.addShape(pres.ShapeType.rect, {
      x: lx,
      y: legendY + 0.02,
      w: 0.14,
      h: 0.24,
      fill: { color: li.c },
      line: { color: li.c },
    });
    lx += 0.18;
    slide.addText(li.t, {
      x: lx,
      y: legendY - 0.02,
      w: li.tw,
      h: 0.3,
      fontFace: FONT,
      fontSize: 11,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
    });
    lx += li.tw;
  });
  const badgeY = legendY + 0.32;
  lx = MX;
  const badgeLegend = legend.badges;
  // The legend key is DELIBERATELY larger than the chips on the bars: 0.5" x 0.24"
  // at 8.5pt. The bar chips were shrunk to a uniform 0.384" x 0.16" because badges
  // were crowding label text out of the bars; the legend sits in open space below
  // the grid and has no such competition, so shrinking it only made the key that
  // explains the deck harder to read. Two sizes here is correct — one is a key, the
  // other is data. test/plan-render.test.js asserts both, separately.
  badgeLegend.forEach((li) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: lx,
      y: badgeY,
      w: LEGEND_BADGE_W,
      h: LEGEND_BADGE_H,
      fill: { color: li.c },
      line: { color: li.c },
      rectRadius: 0.05,
    });
    slide.addText(li.swatch, {
      x: lx,
      y: badgeY,
      w: LEGEND_BADGE_W,
      h: LEGEND_BADGE_H,
      fontFace: FONT,
      fontSize: LEGEND_BADGE_FS,
      bold: true,
      color: textOn(li.c),
      align: 'center',
      valign: 'middle',
      // One line, edge to edge: with the default inset, "No L3" wraps in Slides.
      margin: 0,
      wrap: false,
    });
    lx += 0.6;
    slide.addText(li.t, {
      x: lx,
      y: badgeY - 0.02,
      w: li.tw,
      h: 0.3,
      fontFace: FONT,
      fontSize: 11,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
    });
    lx += li.tw;
  });
}

// ---------- INITIATIVE DETAIL ----------
const CARD_GAP = 0.16;
const CARD_X = MX;
const CARD_W = SW - 2 * MX;

// Returns the chip's width. `rightEdge` positions it by its right-hand side
// instead of its left, which is what callers need when the chip must sit inside
// a card: its width follows the status text, so a fixed left x overhangs.
// The chip's width, WITHOUT drawing it: it sizes to its status text, so a caller
// that must place something to the left of the chip has to be able to measure it
// first rather than guess a gutter. Kept beside addStatusChip so the two cannot
// disagree about the formula.
function statusChipW(status) {
  return Math.max(0.9, 0.09 * lib.statusLabel(status).length + 0.3);
}

function addStatusChip(slide, { x, y, status, rightEdge }) {
  const color = lib.statusStripe(status);
  const text = lib.statusLabel(status);
  const w = statusChipW(status);
  if (rightEdge !== undefined) x = rightEdge - w;
  slide.addShape(SHAPE_TYPE.roundRect, {
    x,
    y,
    w,
    h: 0.24,
    fill: { color },
    line: { color },
    rectRadius: 0.05,
  });
  slide.addText(text, {
    x,
    y,
    w,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
    valign: 'middle',
    wrap: false,
  });
  return w;
}

// A chip renders as the literal word "Brief" / "Demo" / "Prototype" inside
// Workiva-branded chrome, so the destination is invisible until hover. The chip's
// label comes from a Jira description, which is untrusted user content: anyone who
// can edit a description can point a trusted-looking chip at an arbitrary external
// site. The tooltip must therefore lead with the URL's HOSTNAME, which the reader
// can actually judge, rather than with the attacker-supplied label. The label is
// kept after the hostname because it is still useful context — but it can never be
// the only thing shown.
function linkTooltip(link) {
  const url = String((link && link.url) || '');
  let host = '';
  try {
    host = new URL(url).hostname;
  } catch {
    host = '';
  }
  if (!host) host = 'unknown host';
  const label = String((link && link.label) || '').trim();
  const suffix = label ? ` — ${lib.truncate(label, LINK_TOOLTIP_LABEL_MAX_CHARS)}` : '';
  return `${host}${suffix}`;
}

// Cap the untrusted label so it cannot push the hostname out of a tooltip that
// the viewer application truncates.
const LINK_TOOLTIP_LABEL_MAX_CHARS = 60;

function addLinkChips(slide, { x, y, links }) {
  const order = [
    ['brief', 'Brief'],
    ['demo', 'Demo'],
    ['prototype', 'Prototype'],
  ];
  let cx = x;
  order.forEach(([key, label]) => {
    const link = links && links[key];
    if (!link) return;
    const w = 0.09 * label.length + 0.34;
    slide.addShape(SHAPE_TYPE.roundRect, {
      x: cx,
      y,
      w,
      h: 0.22,
      fill: { color: '3A3A3A' },
      line: { color: '5A5A5A' },
      rectRadius: 0.05,
    });
    slide.addText(label, {
      x: cx,
      y,
      w,
      h: 0.22,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: C.foggy,
      align: 'center',
      valign: 'middle',
      wrap: false,
      hyperlink: { url: link.url, tooltip: linkTooltip(link) },
    });
    cx += w + 0.1;
  });
}

// Cap per the length of each date slot's display text. parse_jira.py's
// Minimum horizontal gap between the milestone-date line and where the link
// chips begin, so a long (but capped) milestone line can never touch them.
const MILESTONE_CHIP_GAP = 0.15;

// Every slide is created through this, never by calling addSlide directly, so the
// control-character strip cannot be forgotten on a new addText call. XML 1.0
// forbids most C0 controls and pptxgenjs emits them into <a:t> verbatim, which
// produces a slide PowerPoint has to repair; see stripXmlForbidden in
// generate-lib.js. Jira text reaches nearly every text box on these slides, so
// the strip belongs at this boundary rather than at 44 call sites.
function newSlide(pres) {
  const slide = pres.addSlide();
  const addText = slide.addText.bind(slide);
  slide.addText = (text, opts) =>
    addText(lib.stripXmlForbiddenDeep(text), lib.stripXmlForbiddenDeep(opts));
  const addShape = slide.addShape.bind(slide);
  slide.addShape = (shape, opts) => addShape(shape, lib.stripXmlForbiddenDeep(opts));
  return slide;
}


const milestoneLine = lib.milestoneLine;

// Defensive caps for text that renders in a fixed-width, wrap:false box next
// to other elements (key link / status chip). These are raw Jira strings
// (slide title, capability summary) with no inherent length limit.
const SLIDE_TITLE_MAX_CHARS = 70;
// A defensive cap for a `wrap: false, shrinkText: true` title box, not a design
// budget: pptxgenjs shrinks the type to fit, so the only thing this guards
// against is a pathological Jira summary. It used to be 60, which is exactly
// the length of several real L2 summaries ("New Publications, Revisions, and
// Patches + Factor Revisioning") and clipped them a character short of whole.
const CAPABILITY_NAME_MAX_CHARS = 100;


// ---------------------------------------------------------------------------
// Initiative overview — sits directly before the plan slide so a presenter can
// cover WHY each L1 exists before the audience sees the WHEN grid. Each card
// carries its initiative's swimlane colour, so the two slides read together.
function buildOverview(pres, { page }) {
  const slide = newSlide(pres);
  slide.background = { color: C.darkMatter };
  addChrome(slide, true, false);

  slide.addText(lib.truncate(page.title, SLIDE_TITLE_MAX_CHARS), {
    x: MX,
    y: CONTENT_PAD,
    w: SW - 2 * MX,
    h: TITLE_H,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: 'FFFFFF',
    align: 'left',
    valign: 'middle',
    wrap: false,
    shrinkText: true,
  });

  const cardH = page.cardH;
  const stripeW = 0.1;
  const padL = stripeW + 0.22;
  const titleH = 0.32;
  const visionTop = titleH + 0.04;
  const visionH = cardH - visionTop - 0.1;
  // Keep the key + chip clear of the name, and the name clear of both.
  const chipW = 1.4;
  const keyW = 1.1;
  const nameW = CARD_W - padL - chipW - keyW - 0.5;

  let y = lib.OVERVIEW_TOP;
  page.initiatives.forEach((initiative) => {
    const color = A4label(
      typeof initiative.color === 'number' ? initiative.color : 0
    );

    slide.addShape(SHAPE_TYPE.roundRect, {
      x: CARD_X,
      y,
      w: CARD_W,
      h: cardH,
      fill: { color: '2E2E2E' },
      line: { color: '3F3F3F' },
      rectRadius: 0.07,
    });
    // Swimlane colour, so this card and its lane on the plan slide match.
    slide.addShape(SHAPE_TYPE.rect, {
      x: CARD_X,
      y,
      w: stripeW,
      h: cardH,
      fill: { color },
      line: { color },
    });

    slide.addText(lib.truncate(initiative.name, 64), {
      x: CARD_X + padL,
      y: y + 0.04,
      w: nameW,
      h: titleH,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
      wrap: false,
      shrinkText: true,
    });
    slide.addText(initiative.key, {
      x: CARD_X + CARD_W - chipW - keyW - 0.26,
      y: y + 0.06,
      w: keyW,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11,
      color: C.foggy,
      align: 'right',
      valign: 'middle',
      hyperlink: { url: initiative.url, tooltip: initiative.key },
    });
    addStatusChip(slide, {
      rightEdge: CARD_X + CARD_W - 0.16,
      y: y + 0.08,
      status: initiative.status,
    });

    const vision = lib.detailSource(initiative.vision, initiative.vision_raw);
    const boxW = CARD_W - padL - 0.3;
    slide.addText(vision, {
      x: CARD_X + padL,
      y: y + visionTop,
      w: boxW,
      h: visionH,
      fontFace: FONT,
      fontSize: lib.OVERVIEW_VISION_FONT_SIZE,
      color: 'E6E6E6',
      align: 'left',
      valign: 'top',
      wrap: true,
      shrinkText: true,
    });

    y += cardH + lib.OVERVIEW_CARD_GAP;
  });
  if (page.band) addOtherWorkBand(pres, slide, page.band);
}

// The overview's closing band ('separate' layout): the work this pillar does
// outside its own L1s. Each row names the host first — the L1 our L2s sit under,
// or the pillar our L3s support — then our work, so no other team's L1 reads as
// one of ours. Rows and the "+N more" overflow come from lib.otherBandLayout.
function addOtherWorkBand(pres, slide, band) {
  const slot = lib.OTHER_BAND_ROW_H + lib.OTHER_BAND_GAP;
  let y = band.top;
  slide.addText('Also delivering outside our initiatives', {
    x: CARD_X, y, w: CARD_W, h: lib.OTHER_BAND_HEAD_H - 0.06,
    fontFace: FONT, fontSize: 13, bold: true, color: 'C4C4C4', align: 'left', valign: 'middle', margin: 0,
  });
  y += lib.OTHER_BAND_HEAD_H;
  const rows = band.rows.map((row) => ({
    ...row,
    accent:
      row.kind === 'asks' ? askPillarColor(row.pillar) : typeof row.color === 'number' ? A4label(row.color) : '9AA0A6',
  }));
  if (band.more) {
    rows.push({ accent: '9AA0A6', eyebrow: `+${band.more} more`, text: 'see the roadmap slides that follow' });
  }
  const eyebrowW = 3.6;
  rows.forEach((row) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: CARD_X, y, w: CARD_W, h: lib.OTHER_BAND_ROW_H,
      fill: { color: '2E2E2E' }, line: { color: '3F3F3F' }, rectRadius: 0.06,
    });
    slide.addShape(pres.ShapeType.rect, {
      x: CARD_X, y, w: 0.08, h: lib.OTHER_BAND_ROW_H, fill: { color: row.accent }, line: { color: row.accent },
    });
    // One line (the box does not wrap); letter spacing widens the eyebrow, so
    // fit it to 80% of its column.
    const eyebrowLineH = (9.5 * lib.LINE_H_RATIO) / 72;
    slide.addText(lib.fitTextToBox(String(row.eyebrow).toUpperCase(), eyebrowW * 0.8, eyebrowLineH, 9.5), {
      x: CARD_X + 0.24, y, w: eyebrowW, h: lib.OTHER_BAND_ROW_H,
      fontFace: FONT, fontSize: 9.5, bold: true, color: row.accent, charSpacing: 1.5,
      align: 'left', valign: 'middle', margin: 0, wrap: false,
    });
    const textX = CARD_X + 0.24 + eyebrowW + 0.15;
    const textW = CARD_X + CARD_W - 0.2 - textX;
    const lineH = (12 * lib.LINE_H_RATIO) / 72;
    slide.addText(lib.fitTextToBox(row.text, textW, lineH, 12), {
      x: textX, y, w: textW, h: lib.OTHER_BAND_ROW_H,
      fontFace: FONT, fontSize: 12, color: 'FFFFFF', align: 'left', valign: 'middle', margin: 0, wrap: false,
    });
    y += slot;
  });
}

// ---------------------------------------------------------------------------
// Per-L1 block: overview, visuals placeholder, then that L1's own roadmap. The
// three sit together so a presenter covers one initiative end to end before
// moving on, which is why the combined all-pillar roadmap is no longer drawn.
// ---------------------------------------------------------------------------

// The L1 name, key link and status chip every slide in the block carries, so the
// three read as one unit.
function addL1SlideHead(slide, initiative, suffix) {
  // The chip goes first and reports its own width: it sizes to the status text,
  // so the key has to be placed from the chip's LEFT edge rather than from a
  // guessed gutter. Guessing put "In Progress" straight over "TPMO-29".
  const KEY_W = 1.1;
  const GAP = 0.16;
  // Measured, not drawn, so the shapes can still be emitted in reading order --
  // the slide title has to be the FIRST text run for anything reading a deck's
  // titles out of the XML (the tests do, and so does a thumbnail strip).
  const chipW = initiative.status ? statusChipW(initiative.status) : 0;
  const keyRight = SW - MX - (chipW ? chipW + GAP : 0);
  const title = suffix ? `${initiative.name} — ${suffix}` : initiative.name;
  slide.addText(lib.truncate(title, SLIDE_TITLE_MAX_CHARS), {
    x: MX,
    y: CONTENT_PAD,
    w: keyRight - KEY_W - GAP - MX,
    h: TITLE_H,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: 'FFFFFF',
    align: 'left',
    valign: 'middle',
    wrap: false,
    shrinkText: true,
  });
  slide.addText(initiative.key, {
    x: keyRight - KEY_W,
    y: CONTENT_PAD,
    w: KEY_W,
    h: TITLE_H,
    fontFace: FONT,
    fontSize: 12,
    color: C.foggy,
    align: 'right',
    valign: 'middle',
    hyperlink: { url: initiative.url, tooltip: initiative.key },
  });
  if (initiative.status) {
    addStatusChip(slide, {
      rightEdge: SW - MX,
      y: CONTENT_PAD + (TITLE_H - 0.24) / 2,
      status: initiative.status,
    });
  }
  // The swimlane colour as a rule under the title, so the block is tied to this
  // L1's lanes on its roadmap slide without repeating the colour key.
  const color = A4label(typeof initiative.color === 'number' ? initiative.color : 0);
  slide.addShape(SHAPE_TYPE.rect, {
    x: MX,
    y: CONTENT_PAD + TITLE_H + 0.06,
    w: SW - 2 * MX,
    h: 0.05,
    fill: { color },
    line: { color },
  });
}

// One labelled text card. `h` is the box; the body is given the rest of it and
// shrinks to fit, so a long Priorities list and a one-line North Star Metric
// both sit in the same grid without the caller measuring either.
function addBriefCard(slide, { x, y, w, h, label, text, fontSize = 11 }) {
  slide.addShape(SHAPE_TYPE.roundRect, {
    x,
    y,
    w,
    h,
    fill: { color: '2E2E2E' },
    line: { color: '3F3F3F' },
    rectRadius: 0.07,
  });
  const padX = 0.18;
  const labelH = 0.26;
  slide.addText(String(label).toUpperCase(), {
    x: x + padX,
    y: y + 0.08,
    w: w - 2 * padX,
    h: labelH,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    charSpacing: 1.2,
    color: C.foggy,
    align: 'left',
    valign: 'top',
    margin: 0,
    wrap: false,
    shrinkText: true,
  });
  slide.addText(text, {
    x: x + padX,
    y: y + 0.08 + labelH,
    w: w - 2 * padX,
    h: h - 0.16 - labelH,
    fontFace: FONT,
    fontSize,
    color: 'FFFFFF',
    align: 'left',
    valign: 'top',
    margin: 0,
    wrap: true,
    shrinkText: true,
  });
}

function buildL1Overview(pres, { initiative }) {
  const slide = newSlide(pres);
  slide.background = { color: C.darkMatter };
  addChrome(slide, true, false);
  // Suffixed, because buildDetail titles its capability-card slides with the
  // bare L1 name: two slides reading "AI Platform" in the same deck would be
  // indistinguishable in a thumbnail strip or a table of contents.
  addL1SlideHead(slide, initiative, 'Overview');

  const top = CONTENT_Y;
  const bottom = SH - 0.62;
  const vision = lib.detailSource(initiative.vision, initiative.vision_raw);
  const blocks = lib.l1BriefBlocks(initiative);

  // Vision takes the top band and the brief fields share the rest. With no
  // Vision the brief gets the whole area; with no brief the Vision does. A
  // pillar whose L1s carry neither still renders a titled slide rather than
  // failing, and the coverage of that gap is the parse report's warnings.
  const visionH = vision ? (blocks.length ? 1.55 : bottom - top) : 0;
  if (vision) {
    addBriefCard(slide, {
      x: MX,
      y: top,
      w: SW - 2 * MX,
      h: visionH,
      label: 'Vision',
      text: vision,
      fontSize: 12,
    });
  }
  const gridY = top + (vision ? visionH + 0.18 : 0);
  lib
    .briefGrid(blocks.length, { x: MX, y: gridY, w: SW - 2 * MX, h: bottom - gridY })
    .forEach((box, i) => addBriefCard(slide, { ...box, ...blocks[i] }));
}

// A deliberately EMPTY frame: the deck is built from Jira, but a short demo or a
// clickthrough is not in Jira, so this slide is where a human drops one. It
// carries the Vision Demo link when the ticket has one, so whoever fills it in
// knows which demo is meant.
function buildL1Visuals(pres, { initiative }) {
  const slide = newSlide(pres);
  slide.background = { color: C.darkMatter };
  addChrome(slide, true, false);
  addL1SlideHead(slide, initiative, 'Visuals');

  const top = CONTENT_Y;
  const bottom = SH - 0.62;
  const demo = lib.firstLinkIn((initiative.brief || {}).demo);
  const frameH = bottom - top - (demo ? 0.46 : 0);

  slide.addShape(SHAPE_TYPE.roundRect, {
    x: MX,
    y: top,
    w: SW - 2 * MX,
    h: frameH,
    fill: { color: '262626' },
    line: { color: '4A4A4A', dashType: 'dash', width: 1.25 },
    rectRadius: 0.1,
  });
  slide.addText(
    [
      { text: 'Visuals\n', options: { fontSize: 18, bold: true, color: C.foggy } },
      {
        text: 'Drop a screenshot, short demo or clickthrough here.',
        options: { fontSize: 12, color: '9AA0A6' },
      },
    ],
    {
      x: MX + 0.4,
      y: top,
      w: SW - 2 * MX - 0.8,
      h: frameH,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
      margin: 0,
      wrap: true,
    }
  );
  if (demo) {
    slide.addText(
      [
        { text: 'VISION DEMO   ', options: { fontSize: 9, bold: true, charSpacing: 1.2, color: '9AA0A6' } },
        {
          // The hyperlink goes on the RUN, not on the text box: with an array of
          // segments pptxgenjs writes run properties per segment and a box-level
          // hyperlink reaches none of them.
          text: lib.truncate(demo.label, 90),
          options: {
            fontSize: 11,
            color: C.foggy,
            underline: { style: 'sng' },
            hyperlink: { url: demo.url, tooltip: demo.url },
          },
        },
      ],
      {
        x: MX,
        y: top + frameH + 0.12,
        w: SW - 2 * MX,
        h: 0.3,
        fontFace: FONT,
        align: 'left',
        valign: 'middle',
        margin: 0,
        wrap: false,
      }
    );
  }
}

function buildDetail(pres, { initiative, page }) {
  const slide = newSlide(pres);
  const bg = C.darkMatter;
  slide.background = { color: bg };
  addChrome(slide, true, false);

  slide.addText(lib.truncate(page.title, SLIDE_TITLE_MAX_CHARS), {
    x: MX,
    y: CONTENT_PAD,
    // The key and status chip take the right 2.2"; a page with no single L1
    // (our L2s under other initiatives) has neither.
    w: SW - 2 * MX - (initiative.key ? 2.2 : 0),
    h: TITLE_H,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: 'FFFFFF',
    align: 'left',
    valign: 'middle',
    wrap: false,
    shrinkText: true,
  });
  // The shared section for L2s under other L1s has no single L1 to link.
  if (initiative.key) {
    slide.addText(initiative.key, {
      x: SW - MX - 2.1,
      y: CONTENT_PAD + 0.06,
      w: 1.2,
      h: 0.34,
      fontFace: FONT,
      fontSize: 11,
      color: C.foggy,
      align: 'right',
      valign: 'middle',
      hyperlink: { url: initiative.url, tooltip: initiative.key },
    });
    addStatusChip(slide, {
      x: SW - MX - 0.85,
      y: CONTENT_PAD + 0.11,
      status: initiative.status,
    });
  }

  let y = CONTENT_Y - 0.12;

  if (page.showHeader) {
    const headerH = 1.28;
    // The header holds ONE text block — the initiative's Vision, the single
    // narrative an L1 carries. Its box is derived from the card height (not
    // hard-coded offsets) so it stays inside the card, and it now takes the
    // full inner height the old vision + scope pair shared.
    const headerBox = lib.singleBox(headerH, { topPad: 0.1, bottomPad: 0.1 });
    // Raw Jira text is unbounded; truncate it to what the box can actually hold
    // instead of letting it draw past the card. reserveChars covers the inline
    // bold "Vision  " prefix sharing the same box.
    const headerTextW = CARD_W - 0.32;
    const vision = page.headerVision || '';
    slide.addShape(pres.ShapeType.roundRect, {
      x: CARD_X,
      y,
      w: CARD_W,
      h: headerH,
      fill: { color: '2E2E2E' },
      line: { color: '2E2E2E' },
      rectRadius: 0.07,
    });
    const visionLabel = page.headerContinuation ? 'Vision (cont.)  ' : 'Vision  ';
    slide.addText(
      [
        { text: visionLabel, options: { bold: true, color: C.foggy, fontSize: lib.DETAIL_HEADER_FONT_SIZE } },
        { text: vision, options: { color: 'FFFFFF', fontSize: lib.DETAIL_HEADER_FONT_SIZE } },
      ],
      {
        x: CARD_X + 0.16,
        y: y + headerBox.y,
        w: CARD_W - 0.32,
        h: headerBox.h,
        fontFace: FONT,
        align: 'left',
        valign: 'top',
        wrap: true,
        shrinkText: true,
      }
    );
    y += headerH + CARD_GAP;
  }

  const cardH =
    page.cardH ||
    lib.computeDetailCardHeight(y, Math.max(1, page.capabilities.length), {
      bottom: 6.95,
      gap: CARD_GAP,
      maxH: lib.DETAIL_CARD_MAX_H,
    });
  const bands = lib.detailCardBands(cardH);
  const bodyFontSize = lib.DETAIL_BODY_FONT_SIZE;
  const bodyTextW = CARD_W - 0.5;

  page.capabilities.forEach((capability) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: CARD_X,
      y,
      w: CARD_W,
      h: cardH,
      fill: { color: '2E2E2E' },
      line: { color: '3F3F3F' },
      rectRadius: 0.07,
    });
    slide.addShape(pres.ShapeType.rect, {
      x: CARD_X,
      y,
      w: 0.09,
      h: cardH,
      fill: { color: lib.statusStripe(capability.status) },
      line: { color: lib.statusStripe(capability.status) },
    });
    // A card in the shared section for L2s under other L1s names its host L1.
    const displayName = capability.scopeContinuation
      ? `${capability.name} (cont.)`
      : capability.name;
    const hostTitle = capability.hostL1
      ? lib.hostedCardTitle(lib.truncate(displayName, CAPABILITY_NAME_MAX_CHARS), capability.hostL1, CARD_W - 3.0)
      : null;
    const cardTitle = hostTitle
      ? [
          { text: hostTitle.name, options: { bold: true, fontSize: 13, color: 'FFFFFF' } },
          { text: hostTitle.host, options: { bold: false, fontSize: 10, color: C.foggy } },
        ]
      : lib.groupKeyOf(capability)
        ? [
            {
              text: lib.truncate(displayName, CAPABILITY_NAME_MAX_CHARS),
              options: { bold: true, fontSize: 13, color: 'FFFFFF' },
            },
            {
              // The capability group, in the same muted style the host-L1
              // suffix uses, so a card says which group it belongs to without
              // the reader going back to the roadmap.
              text: `   ${lib.truncate(lib.groupKeyOf(capability), lib.CAPABILITY_GROUP_MAX_CHARS)}`,
              options: { bold: false, fontSize: 10, color: C.foggy },
            },
          ]
        : lib.truncate(displayName, CAPABILITY_NAME_MAX_CHARS);
    slide.addText(cardTitle, {
      x: CARD_X + 0.24,
      y: y + bands.titleY + 0.06,
      w: CARD_W - 3.0,
      h: bands.titleH - 0.06,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
      wrap: false,
      shrinkText: true,
    });
    slide.addText(capability.key, {
      x: CARD_X + CARD_W - 2.6,
      y: y + bands.titleY + 0.06,
      w: 1.1,
      h: bands.titleH - 0.06,
      fontFace: FONT,
      fontSize: 10,
      color: C.foggy,
      align: 'right',
      valign: 'middle',
      hyperlink: { url: capability.url, tooltip: capability.key },
    });
    addStatusChip(slide, {
      x: CARD_X + CARD_W - 1.4,
      y: y + bands.titleY + 0.09,
      status: capability.status,
    });
    slide.addText(
      [
        {
          text: capability.scopeContinuation ? 'Scope (cont.)  ' : 'Scope  ',
          options: { bold: true, color: C.foggy, fontSize: bodyFontSize },
        },
        {
          text: capability.detailScope || lib.detailSource(capability.scope, capability.scope_raw),
          options: { color: 'E6E6E6', fontSize: bodyFontSize },
        },
      ],
      {
        x: CARD_X + 0.24,
        y: y + bands.bodyY,
        w: CARD_W - 0.5,
        h: bands.bodyH,
        fontFace: FONT,
        fontSize: bodyFontSize,
        align: 'left',
        valign: 'top',
        wrap: true,
        shrinkText: true,
      }
    );
    // Milestone line and link chips share the footer band; the milestone box
    // stops MILESTONE_CHIP_GAP short of where the chips start so an
    // over-long (but now per-slot-truncated) line can't run into them.
    const chipsX = CARD_X + CARD_W - 3.1;
    const milestoneW = chipsX - MILESTONE_CHIP_GAP - (CARD_X + 0.24);
    slide.addText(milestoneLine(capability.milestones), {
      x: CARD_X + 0.24,
      y: y + bands.footerY,
      w: milestoneW,
      h: bands.footerH,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: C.foggy,
      align: 'left',
      valign: 'middle',
      wrap: false,
      shrinkText: true,
    });
    addLinkChips(slide, {
      x: chipsX,
      y: y + bands.footerY + (bands.footerH - 0.22) / 2,
      links: capability.links,
    });
    y += cardH + CARD_GAP;
  });

  if (page.capabilities.length === 0) {
    slide.addText('No capabilities in an eligible status.', {
      x: CARD_X,
      y,
      w: CARD_W,
      h: 0.4,
      fontFace: FONT,
      fontSize: 12,
      color: 'B9B9B9',
      align: 'left',
      valign: 'middle',
    });
  }
}

// ---------- COVERAGE ----------
// `excluded` is the parse-time record from pillar_data.json; `noBar` is computed
// at render time by lib.capabilitiesWithoutBars() from the SAME bucketing that
// places the bars, because whether a capability draws a bar depends on the
// quarter's bounds and is therefore the renderer's question, not the parser's.
function coverageBlocksFor(excluded, noBar) {
  // Left out by request is opt-in (pillar_config.md), so it only appears in a deck
  // that used it; every other block is always present.
  const byRequest = excluded.capabilities_by_request || [];
  return [
    {
      heading: 'Initiatives excluded by status',
      lines: (excluded.initiatives_by_status || []).map(
        (e) => `${e.key} — ${e.name} (${e.status})`
      ),
    },
    {
      heading: 'Initiatives with no eligible capabilities',
      lines: (excluded.initiatives_no_capabilities || []).map((e) => `${e.key} — ${e.name}`),
    },
    {
      heading: 'Capabilities excluded by status',
      lines: (excluded.capabilities_by_status || []).map(
        (e) => `${e.initiative} › ${e.key} — ${e.name} (${e.status})`
      ),
    },
    ...(byRequest.length
      ? [
          {
            heading: 'Capabilities left out by request',
            lines: byRequest.map((e) => `${e.initiative} › ${e.key} — ${e.name} (${e.status}) · ${e.reason}`),
          },
        ]
      : []),
    {
      heading: 'Active capabilities under an excluded initiative',
      lines: (excluded.capabilities_under_excluded_initiatives || []).map(
        (e) =>
          `${e.key} — ${e.name} (${e.status}) · parent ${e.initiative} is ${e.initiative_status}`
      ),
    },
    // THE one place a reader looks for "an eligible capability that has no bar".
    // It covers every reason a capability can end up with none — no EAP or GA date
    // at all, or every date it has falling before the quarter — and each line
    // states which, so the omission is explained rather than merely recorded.
    //
    // These capabilities ARE in the deck: each keeps its own detail card. They are
    // listed here because they draw no plan bar, and the promise this slide
    // keeps is that every issue is either on a slide or on this list. Without this
    // block such a capability would be invisible on the plan and unaccounted for
    // anywhere else.
    {
      heading: 'Capabilities with no plan bar',
      lines: (noBar || []).map(
        (e) => `${e.initiative} › ${e.key} — ${e.name} (${e.status}) · ${e.reason}`
      ),
    },
  ];
}

// Renders the coverage slide(s).
//
// Blocks are sized to the number of lines they actually hold and spill onto a
// "(cont.)" slide when they do not all fit, so EVERY excluded issue key is
// reachable in the deck. The old even-quarter split showed at most four keys per
// category before collapsing the rest into "+N more" — on a real pillar quarter
// that routinely hid most of the exclusions this slide exists to report, while
// empty categories each burned a full quarter of the slide rendering "None".
function buildCoverage(pres, { excluded, noBar, asks, bounds }) {
  const blocks = coverageBlocksFor(excluded, noBar).concat(lib.askCoverageBlocks(asks, bounds));
  const top = CONTENT_Y - 0.12;
  const pages = lib.planCoverageBlocks(blocks, {
    y: top,
    bottom: 6.95,
    gap: CARD_GAP,
  });

  pages.forEach((pageBlocks, pageIndex) => {
    const slide = newSlide(pres);
    slide.background = { color: C.darkMatter };
    addChrome(slide, true, false);

    slide.addText(
      pageIndex === 0
        ? 'Coverage — what this deck leaves out'
        : 'Coverage — what this deck leaves out (cont.)',
      {
        x: MX,
        y: CONTENT_PAD,
        w: SW - 2 * MX,
        h: TITLE_H,
        fontFace: FONT,
        fontSize: 26,
        bold: true,
        color: 'FFFFFF',
        align: 'left',
        valign: 'middle',
      }
    );

    pageBlocks.forEach((block) => {
      slide.addShape(pres.ShapeType.roundRect, {
        x: MX,
        y: block.y,
        w: CARD_W,
        h: block.h,
        fill: { color: '2E2E2E' },
        line: { color: '3F3F3F' },
        rectRadius: 0.07,
      });
      // The heading always carries the category's TRUE total, even on a
      // continuation block, so a reader never has to add the pieces up.
      const headingText = block.isContinuation
        ? `${block.heading} (${block.totalLines}, cont.)`
        : `${block.heading} (${block.totalLines})`;
      slide.addText(headingText, {
        x: MX + 0.16,
        y: block.y + 0.06,
        w: CARD_W - 0.32,
        h: 0.28,
        fontFace: FONT,
        fontSize: 12,
        bold: true,
        color: C.foggy,
        align: 'left',
        valign: 'middle',
      });
      slide.addText(block.lines.join('\n'), {
        x: MX + 0.16,
        y: block.y + 0.36,
        w: CARD_W - 0.32,
        h: block.h - 0.44,
        fontFace: FONT,
        fontSize: 10,
        color: 'E6E6E6',
        align: 'left',
        valign: 'top',
        wrap: true,
        shrinkText: true,
      });
    });

    slide.addText('Capabilities: Not Started and On Hold are included. Done and Closed are not.', {
      x: MX,
      y: 7.0,
      w: CARD_W,
      h: 0.26,
      fontFace: FONT,
      fontSize: 9,
      color: '9AA0A6',
      align: 'left',
      valign: 'middle',
    });
  });
}

const A4 = [C.zesty, C.blue, C.orange, C.purple];
function A4label(i) {
  return A4[i % A4.length];
}

// Resolve against the current working directory so the path printed at the end is
// unambiguous — the agent hands that path to the user.
const DATA_PATH = path.resolve(process.cwd(), process.env.PQP_DATA || 'pillar_data.json');
const OUT_PATH = path.resolve(process.cwd(), process.env.PQP_OUT || 'pillar_plan.pptx');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const bounds = lib.quarterBounds(data.quarter);
// `data.months` is written by parse_jira.py from the same quarter string. The
// columns are derived here from `data.quarter`, so the two must agree; if they
// do not, the file has been hand-edited inconsistently and the deck would render
// month columns that contradict its own data. Fail loud rather than pick one.
lib.assertMonthsMatch(data.months, bounds);
// L1s the pillar does not own (parse_jira.py `owned: false`) host some of its
// L2s. In the 'separate' layout they leave the overview cards, the pillar's
// roadmap and the per-L1 detail slides, and get their own slides; 'inline' draws
// them as the pillar's initiatives. See lib.splitInitiatives.
const SPLIT = lib.splitInitiatives(data);
// Customer Zero badges on the plan are opt-in per pillar (`show_c0`, asked when
// any capability has a C0 date). Off, the plan places EAP and GA only; C0 still
// shows on the detail cards either way.
const PLAN_OPTS = { c0: data.show_c0 === true };
const HAS_C0 =
  PLAN_OPTS.c0 &&
  data.initiatives.some((init) => init.capabilities.some((c) => ((c.milestones || {}).c0 || {}).date));
const ROADMAP_LEGEND = HAS_C0 ? PLAN_LEGEND_C0 : PLAN_LEGEND;
// Each roadmap resolves its own columns, so a host L2 dated after the quarter
// does not add an empty Later column to the pillar's roadmap.
const columns = lib.resolveColumns(SPLIT.owned, bounds, PLAN_OPTS);
const hostColumns = SPLIT.hosts.length ? lib.resolveColumns(SPLIT.hosts, bounds, PLAN_OPTS) : null;

buildCover(deck, {
  title: `${data.pillar} Proposed Roadmap`,
  subtitle: data.quarter,
  date: data.generated,
  dark: true,
  variant: 1,
});

// A capability planItemsFor leaves barless still appears on the chart: one bar
// across every column. No in-quarter date is badged TBD. Dates that all fall
// before the quarter are badged Prior, which is not a month claim.
// A bar label's hyperlink options, or nothing. Deliberately ONLY the hyperlink:
// no colour, underline or weight change, because every L2 on the roadmap gets one
// and link styling on every bar would read as decoration rather than as a cue.
// The explicit `color` already on the label's addText keeps PowerPoint and
// Slides from applying their theme hyperlink colour over it.
function barLabelLink(item) {
  if (!item || !item.url) return {};
  return {
    hyperlink: { url: item.url, tooltip: item.key || item.url },
    // u="none" here only stops POWERPOINT underlining the run. Google Slides
    // ignores both this and the run's colour and repaints every linked run in its
    // theme hyperlink blue, so this alone is not enough: group.js moves the link
    // off the run and onto the shape, which neither reader styles. Kept so the
    // intermediate pillar_plan.pptx (before group.js) is not underlined either.
    underline: { style: 'none' },
  };
}

function itemsForCapability(capability, columns, bounds) {
  // `url`/`key` ride along on every item so the bar's label can link to the
  // ticket. They are carried, never drawn: the label text is unchanged.
  const link = { url: capability.url, key: capability.key };
  const dated = lib.planItemsFor(capability, columns, bounds, PLAN_OPTS).map((item) => ({
    label: item.label,
    status: item.status,
    row: item.row,
    deliveryMonth: item.column,
    milestones: item.milestones.map((m) => ({ month: m.column, kind: m.kind })),
    ...link,
  }));
  if (dated.length) return dated;
  const reason = lib.noBarReason(capability, bounds, PLAN_OPTS);
  if (reason === lib.noDateReason(PLAN_OPTS)) {
    return [
      {
        label: capability.name,
        status: capability.status,
        spanAll: true,
        deliveryMonth: 0,
        milestones: [{ month: 0, kind: 'TBD' }],
        ...link,
      },
    ];
  }
  if (reason) {
    return [
      {
        label: capability.name,
        status: capability.status,
        spanAll: true,
        deliveryMonth: 0,
        milestones: [{ month: 0, kind: 'Prior' }],
        ...link,
      },
    ];
  }
  return [];
}

// Capabilities whose dates are not set, grouped under their initiative.
function buildDatesNotSet(pres, { rows, initiatives }) {
  if (!rows.length) return;
  const byInit = new Map();
  rows.forEach((row) => {
    if (!byInit.has(row.initiative)) byInit.set(row.initiative, []);
    byInit.get(row.initiative).push(row);
  });
  const groups = (initiatives || [])
    .map((init) => ({ init, caps: byInit.get(init.key) || [] }))
    .filter((group) => group.caps.length);
  if (!groups.length) return;

  const top = CONTENT_PAD + TITLE_H + 0.42;
  // Logo sits near y 6.9. Cards that run to 7.05 collide with it.
  const bottom = 6.72;
  const gap = 0.08;
  const lineH = 0.22;
  const headH = 0.3;

  // These cards have the same geometry as a coverage block — a heading over a
  // run of lines — so they use the same paginator. It breaks BETWEEN cards and,
  // when one initiative's undated list is taller than a page, WITHIN a card as
  // well, carrying a "(cont.)" heading onto the next slide. Paginating only
  // between cards let a single long list run past the logo and off the slide.
  const pages = lib.planCoverageBlocks(
    groups.map((group) => ({
      heading: group.init.name,
      lines: group.caps.map((cap) => `${cap.key}   ${cap.name}    ·  ${cap.status}`),
      meta: group.init,
    })),
    { y: top, bottom, gap, headingH: headH, lineH, bottomPad: 0.08, maxExtra: 0.12 }
  );

  pages.forEach((pageBlocks, pageIndex) => {
    const slide = newSlide(pres);
    slide.background = { color: C.darkMatter };
    addChrome(slide, true, false);
    slide.addText(pageIndex === 0 ? 'Dates not set' : 'Dates not set (cont.)', {
      x: MX,
      y: CONTENT_PAD,
      w: SW - 2 * MX,
      h: TITLE_H,
      fontFace: FONT,
      fontSize: 28,
      bold: true,
      color: 'FFFFFF',
      align: 'left',
      valign: 'middle',
    });
    slide.addText(
      `These capabilities are on the plan chart as a bar across every column. ${
        PLAN_OPTS.c0 ? 'C0, EAP and GA are' : 'EAP and GA are'
      } not set yet.`,
      {
        x: MX,
        y: CONTENT_PAD + TITLE_H + 0.02,
        w: CARD_W,
        h: 0.32,
        fontFace: FONT,
        fontSize: 13,
        color: 'C4C4C4',
        align: 'left',
        valign: 'middle',
      }
    );

    pageBlocks.forEach((block) => {
      const init = block.meta;
      const color = A4label(init.color !== undefined && init.color !== null ? init.color : 0);
      slide.addShape(pres.ShapeType.roundRect, {
        x: MX,
        y: block.y,
        w: CARD_W,
        h: block.h,
        fill: { color: '2E2E2E' },
        line: { color: '3F3F3F' },
        rectRadius: 0.07,
      });
      slide.addShape(pres.ShapeType.rect, {
        x: MX,
        y: block.y,
        w: 0.08,
        h: block.h,
        fill: { color },
        line: { color },
      });
      // In the separate layout a host L1 is never presented as one of ours.
      const hostNote = SPLIT.hosts.includes(init) ? ' — another initiative' : '';
      // The count stays the initiative's full total across every chunk, so a
      // split card never looks like it holds fewer capabilities than it does.
      const contNote = block.isContinuation ? ' (cont.)' : '';
      slide.addText(`${init.name}${hostNote}${contNote}  (${block.totalLines})`, {
        x: MX + 0.22,
        y: block.y + 0.02,
        w: CARD_W - 0.36,
        h: 0.26,
        fontFace: FONT,
        fontSize: 13,
        bold: true,
        color,
        align: 'left',
        valign: 'middle',
      });
      slide.addText(block.lines.join('\n'), {
        x: MX + 0.22,
        y: block.y + headH,
        w: CARD_W - 0.36,
        h: block.h - headH - 0.04,
        fontFace: FONT,
        fontSize: 12,
        color: 'E6E6E6',
        align: 'left',
        valign: 'top',
      });
    });
  });
}


// ---------- CROSS-PILLAR ASKS ----------
// `data.asks` is optional; parse_asks.py writes it from the Pillar-to-Pillar Asks
// list. Planned inbound asks get a roadmap slide in the same swimlane form (one
// lane per asking L1, labelled and coloured by its pillar), placed after the
// pillar's own roadmap slides, and a dependencies slide listing the L3s, placed
// after the L1 detail slides. Layout, grouping and coverage rules live in
// generate-lib.js.
// An ask on an L2 that is already on this pillar's roadmap is this pillar's own
// work: it is not repeated on the asks slides, only noted on the coverage slide.
const OWN_L2_KEYS = new Set(data.initiatives.flatMap((init) => init.capabilities.map((c) => c.key)));
const ASKS = lib.splitOwnL2Asks(data.asks || { inbound: [], outbound: [] }, OWN_L2_KEYS);
const HAS_ASKS = (ASKS.inbound || []).some(lib.isPlannedAsk);
// One colour per REQUESTING pillar, in lib.askPillars() order, shared by the asks
// plan slide and the dependencies slide. Like the plan's swimlane palette it
// cycles: a fifth pillar repeats the first colour, and its lane header names it.
const ASK_PILLAR_PALETTE = [C.foggy, C.morningDew, C.lavender, C.warmLight];
const ASK_PILLARS = lib.askPillars(ASKS.inbound);
function askPillarColor(pillar) {
  const i = ASK_PILLARS.indexOf(pillar);
  return i === -1 ? C.plasticCheese : ASK_PILLAR_PALETTE[i % ASK_PILLAR_PALETTE.length];
}
const ASK_LEGEND = {
  status: [
    { c: lib.statusStripe('Committed'), t: 'Ask committed', tw: 1.3 },
    { c: lib.statusStripe('In Discussion'), t: 'Ask in discussion', tw: 1.5 },
  ],
  badges: [
    { c: C.steel, t: 'Our L3s, at the latest need-by', swatch: 'L3', tw: 2.55 },
    { c: 'F4A3A3', t: 'No L3 ticket yet', swatch: 'No L3', tw: 1.4 },
    { c: C.plasticCheese, t: 'No need-by date', swatch: 'TBD', tw: 1.45 },
    { c: 'A33B32', t: 'Need-by before this quarter', swatch: 'Late', tw: 2.3 },
  ],
};

function buildAskPlan(pres) {
  const askCols = lib.askColumns(ASKS.inbound, bounds);
  buildPlan(pres, {
    title: `${data.pillar} — ${data.quarter}: supporting other pillars`,
    months: askCols.labels,
    legend: ASK_LEGEND,
    initiatives: lib
      .askLanes(ASKS.inbound, askCols, bounds)
      .map((lane) => ({ ...lane, colorHex: askPillarColor(lane.pillar) })),
  });
}

// The dependencies slide(s). Rows carry only the ask status, the L3, what it
// delivers, the team carrying it and its date; every text cell is truncated to one
// line, and pages spill onto "(cont.)" (lib.planDependencyPages).
function buildDependencies(pres, asks) {
  const pages = lib.planDependencyPages(lib.dependencySections(asks), {
    top: CONTENT_PAD + TITLE_H + 0.2,
    bottom: 6.72,
  });
  const FS = 11;
  const lineH = (FS * lib.LINE_H_RATIO) / 72;
  const chipW = 1.15;
  const keyW = 1.25;
  const dateW = 1.35;
  const teamW = 2.2;
  const rowX = MX + 0.22;
  const rowW = CARD_W - 0.4;
  const textX = rowX + chipW + 0.15 + keyW;
  const teamX = rowX + rowW - dateW - teamW;
  const textW = teamX - textX - 0.15;
  const oneLine = (text, w) => lib.fitTextToBox(text || '', w, lineH, FS);

  pages.forEach((items, pageIndex) => {
    const slide = newSlide(pres);
    slide.background = { color: C.darkMatter };
    addChrome(slide, true, false);
    slide.addText(pageIndex === 0 ? 'Cross-pillar dependencies' : 'Cross-pillar dependencies (cont.)', {
      x: MX, y: CONTENT_PAD, w: SW - 2 * MX, h: TITLE_H,
      fontFace: FONT, fontSize: 28, bold: true, color: 'FFFFFF', align: 'left', valign: 'middle',
    });
    items.forEach((item) => {
      if (item.kind === 'heading') {
        slide.addText(`${item.text} (${item.count}${item.cont ? ', cont.' : ''})`, {
          x: MX, y: item.y, w: CARD_W, h: item.h - 0.04,
          fontFace: FONT, fontSize: 14, bold: true, color: 'C4C4C4', align: 'left', valign: 'middle',
        });
        return;
      }
      const accent = item.outbound ? C.plasticCheese : askPillarColor(item.pillar);
      slide.addShape(pres.ShapeType.roundRect, {
        x: MX, y: item.y, w: CARD_W, h: item.h,
        fill: { color: '2E2E2E' }, line: { color: '3F3F3F' }, rectRadius: 0.07,
      });
      slide.addShape(pres.ShapeType.rect, {
        x: MX, y: item.y, w: 0.08, h: item.h, fill: { color: accent }, line: { color: accent },
      });
      const title = [
        { text: String(item.pillar || '').toUpperCase(), options: { bold: true, color: accent, charSpacing: 1.5, fontSize: 10 } },
        ...(item.title ? [{ text: `   ${item.title}`, options: { bold: true, color: 'FFFFFF', fontSize: 13 } }] : []),
        ...(item.cont ? [{ text: '  (cont.)', options: { color: '9AA0A6', fontSize: 11 } }] : []),
      ];
      slide.addText(title, {
        x: MX + 0.22, y: item.y + 0.06, w: CARD_W - 0.4, h: lib.DEPENDENCY_CARD_HEAD_H - 0.1,
        fontFace: FONT, align: 'left', valign: 'middle', margin: 0,
      });
      item.rows.forEach((row, i) => {
        const ry = item.y + lib.DEPENDENCY_CARD_HEAD_H + i * lib.DEPENDENCY_ROW_H;
        const chipColor = lib.statusStripe(row.status);
        slide.addShape(pres.ShapeType.roundRect, {
          x: rowX, y: ry + 0.05, w: chipW, h: 0.22,
          fill: { color: chipColor }, line: { color: chipColor }, rectRadius: 0.04,
        });
        slide.addText(row.status || '', {
          x: rowX, y: ry + 0.05, w: chipW, h: 0.22,
          fontFace: FONT, fontSize: 9, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0,
        });
        const cell = (text, x, w, opts) =>
          slide.addText(text, {
            x, y: ry, w, h: lib.DEPENDENCY_ROW_H, fontFace: FONT, fontSize: FS,
            align: 'left', valign: 'middle', margin: 0, wrap: false, ...opts,
          });
        cell(row.key || 'no ticket', rowX + chipW + 0.15, keyW, {
          bold: true,
          color: row.key ? C.foggy : C.plasticCheese,
          ...(row.url ? { hyperlink: { url: row.url } } : {}),
        });
        cell(oneLine(row.text, textW), textX, textW, { color: 'FFFFFF' });
        cell(oneLine(row.team, teamW - 0.1), teamX, teamW - 0.1, { color: '9AA0A6' });
        cell(row.date, teamX + teamW, dateW, { color: '9AA0A6', align: 'right' });
      });
    });
  });
}

if (SPLIT.fallback) {
  console.warn('warning: no initiative is the pillar\'s own, so the other-initiatives layout falls back to inline');
}
const OVERVIEW_TITLE = `${data.pillar} — Initiatives`;
(SPLIT.layout === 'separate'
  ? lib.overviewPagesWithBand(
      SPLIT.owned,
      lib.otherWorkRows(SPLIT.hosts, ASKS.inbound, SPLIT.owned.map((init) => init.color)),
      OVERVIEW_TITLE
    )
  : lib.overviewPagesForVisions(SPLIT.owned, OVERVIEW_TITLE)
).forEach((page) => buildOverview(deck, { page }));

// One three-slide block per L1 -- overview, visuals placeholder, then that L1's
// own roadmap -- instead of a single combined roadmap carrying every pillar
// lane. Each L1's lanes get the whole grid, and the slides that explain an
// initiative sit with the bars that schedule it.
//
// The lanes inside a block are the same ones the combined roadmap drew for that
// L1: one per capability group (L1 name as the chip eyebrow), ungrouped
// capabilities last. An L1 with no groups still yields the single lane it always
// did, now on a slide of its own.
SPLIT.owned.forEach((initiative) => {
  buildL1Overview(deck, { initiative });
  buildL1Visuals(deck, { initiative });
  const lanes = lib.planLanesForInitiative(initiative, (capability) =>
    itemsForCapability(capability, columns, bounds)
  );
  // An L1 whose every L2 is undated draws no bar at all. Skip its roadmap slide
  // rather than emit an empty grid; the capabilities are still on the detail
  // cards and the coverage slide says why none of them is scheduled.
  if (!lanes.length) {
    console.warn(
      `warning: ${initiative.key} has no capability with a plan bar this quarter — roadmap slide skipped`
    );
    return;
  }
  buildPlan(deck, {
    title: `${initiative.name} — ${data.quarter}`,
    months: columns.labels,
    legend: ROADMAP_LEGEND,
    initiatives: lanes,
  });
});

// Cross-pillar asks mirror the pillar's own slides: the asks roadmap follows the
// pillar's roadmap slides, and the dependencies detail follows the L1 detail slides.
const OTHER_TITLES = lib.otherInitiativeTitles(data.pillar, data.quarter);
if (SPLIT.hosts.length) {
  buildPlan(deck, {
    title: OTHER_TITLES.roadmap,
    months: hostColumns.labels,
    legend: ROADMAP_LEGEND,
    // A host lane's eyebrow already carries the host L1's key, so the group
    // cannot also take it. Group members are kept adjacent instead.
    initiatives: SPLIT.hosts.map((init) => ({
      name: init.name,
      eyebrow: init.key,
      color: init.color,
      items: lib
        .capabilitiesByGroup(init.capabilities)
        .flatMap((capability) => itemsForCapability(capability, hostColumns, bounds)),
    })),
  });
}
if (HAS_ASKS) buildAskPlan(deck);

const noBar = lib.capabilitiesWithoutBars(data.initiatives, bounds, PLAN_OPTS);
buildDatesNotSet(deck, {
  rows: noBar.filter((row) => row.reason === lib.noDateReason(PLAN_OPTS)),
  initiatives: data.initiatives,
});

SPLIT.owned.forEach((initiative) => {
  // Same order as the roadmap lanes, so a group's cards sit together.
  const grouped = {
    ...initiative,
    capabilities: lib.capabilitiesByGroup(initiative.capabilities),
  };
  lib.detailSlidesFor(grouped).forEach((page) => {
    buildDetail(deck, { initiative: grouped, page });
  });
});
if (SPLIT.hosts.length) {
  const hosted = { name: OTHER_TITLES.detail };
  lib.hostedDetailPages(SPLIT.hosts, hosted.name).forEach((page) => {
    buildDetail(deck, { initiative: hosted, page });
  });
}

buildDependencies(deck, ASKS);

buildCoverage(deck, {
  asks: data.asks ? ASKS : undefined,
  bounds,
  excluded: data.excluded || {},
  // Undated and pre-quarter capabilities now draw a spanning bar, so this
  // block stays empty. The Dates not set slide lists the undated ones.
  noBar: [],
});

deck.writeFile({ fileName: OUT_PATH }).then(() => console.log('done:', OUT_PATH));
