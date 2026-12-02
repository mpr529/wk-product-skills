// The dated roadmap slides both pillar decks draw, in the Initiative Dashboard's
// timeline style: a month grid (plus Later), one lane per L1 headed by its name,
// key and Solutions rollup, and one row per L2 with its full name, a small key
// link, its Solution pills, its Capability Group spine and C0/EAP/GA markers on
// their exact dates. The proposed deck draws the quarter's three months; the
// final deck adds the month after it. Layout rules live in roadmap-lib.js.

const lib = require('./roadmap-lib.js');

const plan = lib.plan;

// opts:
//   deck, darkSlide(title)  the pptxgenjs deck and the deck's dark slide maker
//   quarter, today          "2027 Q1", "YYYY-MM-DD"
//   catalog                 roadmap enrichment's `solution_catalog`
//   notes                   leadership notes ([{ key, note, by, on }]), optional
//   C, laneColor(i)         the deck's brand colours and its swimlane palette
//   font, geometry          { SW, MX, CONTENT_PAD, TITLE_H }
//   months                  4 (final: quarter plus the next month) or 3 (proposed)
//   showC0                  draw C0 markers (default true)
//   describeUndated         a row with nothing to draw says why, as its note
function createRoadmap(opts) {
  const { deck, darkSlide, quarter, today, catalog, C, laneColor } = opts;
  const notes = opts.notes || [];
  const months = opts.months || 4;
  const showC0 = opts.showC0 !== false;
  const describeUndated = !!opts.describeUndated;
  const FONT = opts.font || 'Roboto';
  const { SW, MX, CONTENT_PAD, TITLE_H } = opts.geometry;
  const SHAPE = deck.ShapeType;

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
  const CATALOG = catalog || { groups: [], solutions: {} };
  const solutionNames = (ids) => (ids || []).map((id) => (CATALOG.solutions[id] || {}).name).filter(Boolean);

  // ---------- dated roadmap (Initiative Dashboard style) ----------

  const WIN = lib.windowColumns(quarter, today, { months });
  const YEAR = plan.quarterBounds(quarter).year;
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
    const loc = lib.locate(WIN, today);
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
      if (showC0) item('C0', MARK.C0, 'Customer Zero');
      item('EAP', MARK.EAP, 'Early access');
      item('GA', MARK.GA, 'General availability');
      item('✓ GA', MARK.GA, 'Released', { hollow: true });
      item('GA', MARK.GA, 'Date passed, not released', { dashed: true });
    }
    (extra || []).forEach((e) => item(e.text, e.style, e.label, e.opts));
    s.addText(`Jira as of ${lib.monthDay(today)}`, { x: SW - MX - 3.7, y, w: 2.3, h: 0.21, fontFace: FONT, fontSize: 8, color: G.mute, align: 'right', valign: 'middle', margin: 0 });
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

  function noteText(n) {
    const who = [n.by && n.by.split(' ')[0], n.on && lib.monthDay(n.on)].filter(Boolean).join(', ');
    return `${n.note}${who ? ` (${who})` : ''}`;
  }

  function capabilityRow(cap) {
    let { marks, later } = lib.capabilityMarks(cap, WIN, today);
    if (!showC0) {
      marks = marks.filter((m) => m.kind !== 'C0');
      if (later && later.kind === 'C0') later = lib.capabilityMarks({ ...cap, milestones: { ...cap.milestones, c0: null }, tentative: { ...cap.tentative, c0: null } }, WIN, today).later;
    }
    const note = lib.noteFor(notes, cap.key);
    return {
      // No status: the markers say where it stands, and the name and Solutions need the room.
      key: cap.key, url: cap.url, name: cap.name, wrapName: true,
      solutions: cap.solutions || [], group: cap.group || null,
      marks, later, note: note ? noteText(note) : describeUndated && !marks.length && !later ? undatedNote(cap) : null,
    };
  }

  // A row with nothing on the timeline says why, so it never reads as missing:
  // its dates are all before the window, or none are set.
  function undatedNote(cap) {
    const before = [['c0', 'C0'], ['eap', 'EAP'], ['ga', 'GA']]
      .filter(([slot]) => showC0 || slot !== 'c0')
      .map(([slot, kind]) => {
        const firm = ((cap.milestones || {})[slot] || {}).date;
        const tent = ((cap.tentative || {})[slot] || {}).date;
        const date = firm || tent;
        return date && date < WIN.start ? `${kind}${firm ? '' : '?'} ${lib.monthDay(date)} '${date.slice(2, 4)}` : null;
      })
      .filter(Boolean);
    return before.length ? `Before ${quarter}: ${before.join(', ')}` : 'Dates not set';
  }

  function capabilityLane(init, extra = {}) {
    return {
      name: init.name, key: init.key, url: init.url, color: laneColor(init.color), unit: ['capability', 'capabilities'],
      rows: lib.clusterByGroup(init.capabilities.map(capabilityRow)), total: init.capabilities.length, solutions: init.solutions || [], ...extra,
    };
  }

  return { MARK, G, CATALOG, WIN, roadmapSlides, capabilityRow, capabilityLane, noteText, solutionNames };
}

module.exports = { createRoadmap };
