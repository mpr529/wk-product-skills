// Rendered-XML regression tests for the plan slide.
//
// These assert against the geometry that actually lands in the PPTX, not against
// the constants that produced it — a test that reads lib.PLAN_BADGE_H and
// compares it to itself would have passed on the deck the user complained about,
// where the chips were uniform in the constant and 0.24" vs 0.10" on the slide.
//
// The deck is generated from the committed live fixture. Skips cleanly (rather
// than failing) when pptxgenjs or unzip is unavailable, matching
// scripts/smoke_generate.sh.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));
const FIXTURE = path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json');
const EMU_PER_IN = 914400;

function toolingAvailable() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return null;
}

let cached = null;
let renderedPath = null;
function renderedSlides() {
  if (cached) return cached;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-render-'));
  const out = path.join(root, 'deck.pptx');
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PQP_DATA: FIXTURE,
      PQP_OUT: out,
      PQP_ASSETS_DIR: path.join(root, 'assets'),
    },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  renderedPath = out;

  const listed = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' });
  assert.strictEqual(listed.status, 0, listed.stderr);
  const names = listed.stdout
    .split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

  cached = names.map((name) => {
    const got = spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 });
    assert.strictEqual(got.status, 0, got.stderr);
    const relPath = name.replace(/^(ppt\/slides\/)(slide\d+\.xml)$/, '$1_rels/$2.rels');
    const relsGot = spawnSync('unzip', ['-p', out, relPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
    assert.strictEqual(relsGot.status, 0, relsGot.stderr);
    const rels = {};
    for (const m of relsGot.stdout.matchAll(/<Relationship\b([^>]*)\/>/g)) {
      const id = /Id="([^"]*)"/.exec(m[1]);
      const target = /Target="([^"]*)"/.exec(m[1]);
      if (id && target) rels[id[1]] = target[1].replace(/&amp;/g, '&');
    }
    return { name, shapes: parseShapes(got.stdout), rels };
  });
  return cached;
}

// Minimal shape reader: position, size, preset geometry and concatenated text of
// every <p:sp>, in document order.
function parseShapes(xml) {
  const shapes = [];
  const re = /<p:sp>([\s\S]*?)<\/p:sp>/g;
  let m;
  while ((m = re.exec(xml))) {
    const body = m[1];
    const off = /<a:off x="(-?\d+)" y="(-?\d+)"\s*\/>/.exec(body);
    const ext = /<a:ext cx="(\d+)" cy="(\d+)"\s*\/>/.exec(body);
    const prst = /prstGeom prst="([A-Za-z]+)"/.exec(body);
    const text = [...body.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)]
      .map((t) => t[1])
      .join('')
      .replace(/&amp;/g, '&');
    const cNvPr = /<p:cNvPr\b([^>]*)>([\s\S]*?)<\/p:cNvPr>/.exec(body);
    const name = cNvPr && /name="([^"]*)"/.exec(cNvPr[1]);
    const shapeLink = cNvPr && /<a:hlinkClick\b[^>]*r:id="(rId\d+)"/.exec(cNvPr[2]);
    const tail = cNvPr ? body.slice(cNvPr.index + cNvPr[0].length) : body;
    const spPr = body.match(/<p:spPr>([\s\S]*?)<\/p:spPr>/);
    const fill = spPr && spPr[1].match(/<a:solidFill>\s*<a:srgbClr val="([0-9A-Fa-f]{6})"/);
    const tx = body.match(/<p:txBody>([\s\S]*?)<\/p:txBody>/);
    const color = tx && tx[1].match(/<a:srgbClr val="([0-9A-Fa-f]{6})"/);
    shapes.push({
      x: off ? Number(off[1]) / EMU_PER_IN : null,
      y: off ? Number(off[2]) / EMU_PER_IN : null,
      w: ext ? Number(ext[1]) / EMU_PER_IN : null,
      h: ext ? Number(ext[2]) / EMU_PER_IN : null,
      prst: prst ? prst[1] : null,
      text,
      name: name ? name[1] : '',
      shapeLink: shapeLink ? shapeLink[1] : null,
      runLink: /<a:hlinkClick\b/.test(tail),
      underline: /<a:rPr\b[^>]*\bu="sng"/.test(tail),
      bold: /<a:rPr\b[^>]*\bb="1"/.test(tail),
      color: color ? color[1].toUpperCase() : null,
      fill: fill ? fill[1].toUpperCase() : null,
      roboto: /typeface="Roboto"/.test(tail),
    });
  }
  return shapes;
}

// Every EAP/GA chip on a slide: the roundRect immediately preceding a text shape
// whose whole text is "EAP" or "GA". generate.js draws the chip then its label, so
// this pairing is exactly what a reader sees as one badge.
function badgesOf(slide) {
  const found = [];
  slide.shapes.forEach((shape, i) => {
    if (shape.text !== 'EAP' && shape.text !== 'GA') return;
    const chip = slide.shapes[i - 1];
    if (!chip || chip.text !== '' || chip.prst !== 'roundRect') return;
    found.push({ kind: shape.text, chip, label: shape });
  });
  return found;
}

const skipReason = toolingAvailable() || false;

// The legend key sits BELOW the grid, in the legend strip; every other badge is
// drawn on a bar inside the grid. gridBottom is 6.95 - 0.4 (the legend band), so
// anything at or below it is legend, anything above it is a bar badge. Splitting on
// y rather than on size is deliberate: a size-based split would define the two
// groups in terms of the very thing these tests measure.
const LEGEND_TOP = 6.95 - 0.4;

function splitBadges(badges) {
  return {
    bars: badges.filter((b) => b.chip.y < LEGEND_TOP),
    legend: badges.filter((b) => b.chip.y >= LEGEND_TOP),
  };
}

// The legend key is DELIBERATELY larger than the chips on the bars: it explains the
// deck and competes with nothing for space, while a bar chip competes directly with
// that bar's label text. Two sizes, each asserted on its own.
const LEGEND_BADGE_W = 0.5;
const LEGEND_BADGE_H = 0.24;

test('every EAP/GA badge ON A BAR is rendered at the same size', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const badges = slides.flatMap((s) => badgesOf(s).map((b) => ({ ...b, slide: s.name })));
  const { bars } = splitBadges(badges);
  assert.ok(bars.length >= 10, `expected the live deck to draw bar badges, found ${bars.length}`);

  const sizes = new Set(bars.map((b) => `${b.chip.w.toFixed(4)} x ${b.chip.h.toFixed(4)}`));
  assert.strictEqual(
    sizes.size,
    1,
    `bar badges must all be one size, found ${sizes.size}: ${[...sizes].join(' , ')}`
  );

  const [only] = bars;
  assert.ok(Math.abs(only.chip.h - lib.PLAN_BADGE_H) < 1e-4, `chip height ${only.chip.h}`);
  assert.ok(Math.abs(only.chip.w - lib.PLAN_BADGE_W) < 1e-4, `chip width ${only.chip.w}`);
  // The aspect ratio the top-strip layout has always used.
  bars.forEach((b) => {
    assert.ok(
      Math.abs(b.chip.w / b.chip.h - lib.PLAN_BADGE_ASPECT) < 1e-3,
      `${b.kind} chip aspect ${(b.chip.w / b.chip.h).toFixed(4)}`
    );
    assert.ok(b.label.h <= b.chip.h + 1e-9, 'badge text box must not be taller than its chip');
  });
});

test('the legend key is drawn at its own, larger size', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const planSlides = slides.filter((s) => badgesOf(s).length > 0);
  assert.ok(planSlides.length >= 1, 'expected at least one plan slide');

  planSlides.forEach((slide) => {
    const { legend } = splitBadges(badgesOf(slide));
    // One EAP key and one GA key on every plan slide.
    assert.deepStrictEqual(
      legend.map((b) => b.kind),
      ['EAP', 'GA'],
      `${slide.name} must carry both legend keys`
    );
    legend.forEach((b) => {
      assert.ok(Math.abs(b.chip.w - LEGEND_BADGE_W) < 1e-4, `legend key width ${b.chip.w}`);
      assert.ok(Math.abs(b.chip.h - LEGEND_BADGE_H) < 1e-4, `legend key height ${b.chip.h}`);
      // The point of the revert: the key must be BIGGER than a bar chip, not equal.
      assert.ok(
        b.chip.h > lib.PLAN_BADGE_H + 1e-4,
        `legend key ${b.chip.h}" must be taller than the bar chip ${lib.PLAN_BADGE_H}"`
      );
      assert.ok(b.chip.w > lib.PLAN_BADGE_W + 1e-4, `legend key ${b.chip.w}" must be wider`);
    });
  });
});

test('the plan slide renders four columns, with no TBD and no Earlier', { skip: skipReason }, () => {
  // Found by its month pills, not by index: the initiative overview slide now
  // sits between the cover and the plan, and a hardcoded index broke on it.
  const slide = planSlidesOf(renderedSlides())[0];
  // Month header pills: the only text shapes 0.40" tall, sitting above the grid.
  const headers = slide.shapes.filter((s) => s.text && s.h !== null && Math.abs(s.h - 0.4) < 1e-6);
  const labels = headers.map((s) => s.text);
  assert.deepStrictEqual(labels, ['Oct', 'Nov', 'Dec', 'Later']);
  assert.ok(!labels.includes('Earlier'), 'Earlier must not be rendered as a column');
  assert.ok(!labels.includes('TBD'), 'TBD must not be rendered as a column');
  // colW = 9.80" grid / 4 columns; the pill is colW - 0.08.
  headers.forEach((h) => assert.ok(Math.abs(h.w - (9.8 / 4 - 0.08)) < 1e-3, `pill width ${h.w}`));
  assert.ok(Math.abs(headers[1].x - headers[0].x - 9.8 / 4) < 1e-3, 'column pitch must be 2.45"');
});

// The plan slides are the ones carrying month header pills; detail and coverage
// slides are everything after them. Derived from the rendered XML so the split does
// not hard-code a slide count that pagination can change.
function planSlidesOf(slides) {
  // Keyed on the first month pill of the quarter, not on an overflow column: the
  // overflow columns are conditional on the data, the month columns never are.
  return slides.filter((s) =>
    s.shapes.some((sh) => sh.text === 'Oct' && sh.h !== null && Math.abs(sh.h - 0.4) < 1e-6)
  );
}

test('undated capabilities draw one full-width bar, not a month bar', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const plan = planSlidesOf(slides);
  assert.ok(plan.length >= 1, 'expected at least one plan slide');

  // The grid is 9.80" across four columns, and a dated bar is colW - 0.18 wide.
  // A spanning bar is gridW - 0.12. Count them separately.
  const barW = 9.8 / 4 - 0.18;
  const spanW = 9.8 - 0.12;
  const shapes = plan.flatMap((s) => s.shapes);
  const bars = shapes.filter(
    (sh) => sh.prst === 'roundRect' && sh.w !== null && Math.abs(sh.w - barW) < 1e-3
  );
  const spans = shapes.filter(
    (sh) => sh.prst === 'roundRect' && sh.w !== null && Math.abs(sh.w - spanW) < 1e-3
  );
  // 11 dated capabilities. Only ONE of them (TPMO-498, Nov EAP / Dec GA) still
  // straddles two columns, so 12 month bars.
  assert.strictEqual(bars.length, 12, `expected 12 month bars, found ${bars.length}`);
  // TPMO-739 and TPMO-740 have no EAP or GA date, so each draws one spanning bar.
  assert.strictEqual(spans.length, 2, `expected 2 spanning bars, found ${spans.length}`);

  ['TPMO-739', 'TPMO-740'].forEach((key) => {
    const capability = data.initiatives
      .flatMap((i) => i.capabilities || [])
      .find((c) => c.key === key);
    assert.ok(capability, `${key} missing from fixture`);
    const hit = shapes.find((sh) => sh.text === capability.name || sh.text.startsWith(capability.name.slice(0, 24)));
    assert.ok(hit, `${key} (${capability.name}) is missing from the plan`);
  });

  const dates = slides
    .flatMap((s) => s.shapes)
    .map((sh) => sh.text)
    .join('\n');
  assert.match(dates, /Dates not set/);
  assert.ok(dates.includes('TPMO-739') && dates.includes('TPMO-740'));
});

test(
  'the coverage slide reports every capability with no bar, and why',
  { skip: skipReason },
  () => {
    const slides = renderedSlides();
    const text = slides.map((s) => s.shapes.map((sh) => sh.text).join('\n')).join('\n');
    // ONE block, covering every reason a capability can have no bar.
    assert.match(text, /Capabilities with no plan bar \(0\)/);
    assert.ok(
      !/Capabilities with no EAP or GA date \(not on the plan\)/.test(text),
      'the old date-only heading must not survive alongside the general one'
    );
    assert.match(text, /Dates not set/);
    ['TPMO-739', 'TPMO-740'].forEach((key) => {
      assert.ok(text.includes(key), `${key} must be listed on the Dates not set slide`);
    });
  }
);

test(
  'a pre-quarter-EAP capability draws ONE GA-badged bar on the slide',
  { skip: skipReason },
  () => {
    // Rendered-XML proof for TPMO-675 (EAP 2026-09-30, GA 2026-12-31), the clearest of
    // the four: its name is short enough to survive label fitting whole and is unique
    // in the pillar. Under the old Earlier column it drew two bars; it must now draw
    // one, in Dec, badged GA.
    const slides = renderedSlides();
    const plan = planSlidesOf(slides);
    const barW = 9.8 / 4 - 0.18;

    const hits = plan.flatMap((slide) =>
      slide.shapes
        .map((sh, i) => ({ sh, i, slide }))
        .filter(({ sh }) => sh.text === 'ESRS Transition Agent')
    );
    assert.strictEqual(hits.length, 1, `exactly one bar label, found ${hits.length}`);

    // Its bar is the nearest preceding roundRect at bar width; its badge is the only
    // EAP/GA text drawn inside that bar's box.
    const { sh: label, i, slide } = hits[0];
    const bar = slide.shapes
      .slice(0, i)
      .reverse()
      .find((s) => s.prst === 'roundRect' && s.w !== null && Math.abs(s.w - barW) < 1e-3);
    assert.ok(bar, 'the label must sit on a bar');

    const badges = badgesOf(slide).filter(
      (b) =>
        b.chip.x >= bar.x - 1e-6 &&
        b.chip.x <= bar.x + bar.w + 1e-6 &&
        b.chip.y >= bar.y - 1e-6 &&
        b.chip.y <= bar.y + bar.h + 1e-6
    );
    assert.deepStrictEqual(
      badges.map((b) => b.kind),
      ['GA'],
      'the surviving bar must carry a GA badge and nothing else'
    );

    // Dec is the third of four columns; the grid starts at MX + 2.35 + 0.10 = 2.99".
    const gridX = 0.54 + 2.35 + 0.1;
    const colIndex = Math.round((bar.x - gridX - 0.09) / (9.8 / 4));
    assert.strictEqual(colIndex, 2, `TPMO-675 must sit in Dec, found column ${colIndex}`);
  }
);

test('the undated capabilities keep their detail cards', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const planNames = new Set(planSlidesOf(slides).map((s) => s.name));
  const detailText = slides
    .filter((s) => !planNames.has(s.name))
    .map((s) => s.shapes.map((sh) => sh.text).join('\n'))
    .join('\n');
  ['TPMO-739', 'TPMO-740'].forEach((key) => {
    assert.ok(detailText.includes(key), `${key} must still have a detail card`);
  });
});

// A deck with no brand assets builds fine and exits 0 — it just loses the logo
// and cover art. That silently shipped an unbranded Financial Reporting deck,
// which looked exactly like a successful run, so the generator now warns once.
test('generate.js warns when the brand assets are missing, and stays quiet when they are not', (t) => {
  const why = toolingAvailable();
  if (why) return t.skip(why);

  function stderrFor(assetsDir) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-assetwarn-'));
    const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PQP_DATA: FIXTURE,
        PQP_OUT: path.join(root, 'deck.pptx'),
        PQP_ASSETS_DIR: assetsDir,
      },
    });
    assert.strictEqual(run.status, 0, 'a missing assets dir must not fail the build');
    return run.stderr;
  }

  const absent = path.join(os.tmpdir(), 'pqr-assets-definitely-absent');
  fs.rmSync(absent, { recursive: true, force: true });
  assert.match(stderrFor(absent), /WARNING/);
  assert.match(stderrFor(absent), /does not exist/);

  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-assets-empty-'));
  assert.match(stderrFor(empty), /has no brand assets/);

  // And silent once the sentinel asset is present — otherwise the warning is
  // noise on every normal run and people learn to ignore it.
  const populated = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-assets-ok-'));
  fs.writeFileSync(path.join(populated, 'workiva-logo-white.png'), Buffer.alloc(20000));
  assert.doesNotMatch(stderrFor(populated), /WARNING/);
});

// The overview slide shipped once with every Vision missing: fitTextToBox
// returns the fitted STRING, and the caller read a .text property off it, so
// pptxgenjs was handed undefined and drew nothing. The layout tests all passed
// — none of them looked at what the card actually said. These do.
test('the overview slide carries each initiative name, key and Vision', { skip: skipReason }, () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const slides = renderedSlides();
  const overview = slides.filter((s) =>
    s.shapes.some(
      (sh) => typeof sh.text === 'string' && sh.text.includes('— Initiatives')
    )
  );
  assert.ok(overview.length >= 1, 'an overview slide must be rendered');

  const decodeXml = (s) =>
    String(s)
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&');
  const text = overview
    .flatMap((s) => s.shapes.map((sh) => decodeXml(sh.text)).filter(Boolean));
  fixture.initiatives.forEach((init) => {
    assert.ok(text.includes(init.key), `${init.key} missing from the overview`);
    assert.ok(
      text.some((t) => t.startsWith(init.name.slice(0, 24))),
      `${init.key} name missing from the overview`,
    );
    const vision = lib.detailSource(init.vision, init.vision_raw);
    if (!vision) return;
    const opening = vision.slice(0, 28);
    assert.ok(
      text.some((t) => t.startsWith(opening)),
      `${init.key} Vision missing from the overview (expected text starting ${JSON.stringify(opening)})`,
    );
  });
});

test('plan pill and bar names link to their Jira issue without looking like links', { skip: skipReason }, () => {
  const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const slides = renderedSlides();
  const plan = planSlidesOf(slides);
  const shapes = plan.flatMap((s) => s.shapes.map((sh) => ({ ...sh, rels: s.rels })));

  data.initiatives.forEach((init) => {
    const pill = shapes.find((sh) => sh.name === `PILL_${init.key}`);
    assert.ok(pill, `${init.key} lane name is not a link`);
    assert.strictEqual(pill.rels[pill.shapeLink], init.url, `${init.key} links somewhere else`);
    assert.strictEqual(pill.runLink, false, `${init.key} name is a text link, so it will be underlined`);
    assert.strictEqual(pill.underline, false, `${init.key} name is underlined`);
    assert.strictEqual(pill.bold, true, `${init.key} name lost its weight`);
    assert.strictEqual(pill.roboto, true, `${init.key} name lost Roboto`);
    const chip = shapes.find(
      (sh) => sh.prst === 'roundRect' && !sh.text && sh.fill && sh.shapeLink && sh.rels[sh.shapeLink] === init.url
    );
    assert.ok(chip, `${init.key} lane chip is not a link`);
    assert.strictEqual(pill.color, lib.textOn(chip.fill), `${init.key} name changed color`);
    assert.ok(pill.text.startsWith(init.name.slice(0, 12)), `${init.key} pill text is "${pill.text}"`);
  });

  const esrs = data.initiatives.flatMap((i) => i.capabilities).find((c) => c.key === 'TPMO-675');
  const bar = shapes.find((sh) => sh.text === esrs.name && /^IT_\d+$/.test(sh.name));
  assert.ok(bar, 'ESRS Transition Agent bar name is missing');
  assert.strictEqual(bar.rels[bar.shapeLink], esrs.url);
  assert.strictEqual(bar.runLink, false);
  assert.strictEqual(bar.underline, false);
  assert.strictEqual(bar.bold, false, 'bar names are not bold');
  assert.strictEqual(bar.roboto, true);
  const barBody = shapes
    .filter((sh) => sh.name === bar.name && sh.prst === 'roundRect' && !sh.text && sh.fill)
    .sort((a, b) => b.w - a.w)[0];
  assert.ok(barBody, 'ESRS bar body is missing');
  assert.strictEqual(bar.color, lib.textOn(barBody.fill));
  // Stripe, divider and badges sit on top of the bar. Each one carries the same
  // click, or a click there does nothing.
  const siblings = shapes.filter((sh) => sh.name === bar.name);
  assert.ok(siblings.length > 1);
  siblings.forEach((sh) => {
    assert.strictEqual(sh.rels[sh.shapeLink], esrs.url, `${sh.text || sh.prst} on the bar is not a link`);
    assert.strictEqual(sh.runLink, false);
    assert.strictEqual(sh.underline, false);
  });

  const month = shapes.find((sh) => sh.text === 'Oct');
  assert.ok(month && !month.shapeLink && !month.runLink, 'month pills are not Jira issues');

  // Keys on the overview and detail slides stay text links. Quieting the pills
  // must not strip the underline from those.
  const key = slides
    .flatMap((s) => s.shapes)
    .find((sh) => sh.text === 'TPMO-29' && !sh.name.startsWith('PILL_') && !/^IT_\d+$/.test(sh.name));
  assert.ok(key && key.runLink && key.underline, 'Jira keys should still read as links');

  // group.js is a required step. Child clicks survive, and the group carries
  // the same target so a consumer that hits the group still opens the issue.
  const grouped = path.join(path.dirname(renderedPath), 'grouped.pptx');
  const groupedRun = spawnSync(process.execPath, [path.join(skillDir, 'scripts', 'group.js')], {
    encoding: 'utf8',
    env: { ...process.env, PQP_OUT: renderedPath, PQP_GROUPED: grouped },
  });
  assert.strictEqual(groupedRun.status, 0, groupedRun.stderr || groupedRun.stdout);
  const groupedNames = spawnSync('unzip', ['-Z1', grouped], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const groupedSlide = groupedNames
    .map((name) => ({
      name,
      xml: spawnSync('unzip', ['-p', grouped, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout,
    }))
    .find((slide) => {
      const at = slide.xml.indexOf(esrs.name);
      if (at === -1) return false;
      const start = slide.xml.lastIndexOf('<p:grpSp>', at);
      return start !== -1 && slide.xml.slice(start, slide.xml.indexOf('</p:grpSp>', at)).includes('name="IT_');
    });
  assert.ok(groupedSlide, 'grouped deck lost the ESRS bar');
  const at = groupedSlide.xml.indexOf(esrs.name);
  const grp = groupedSlide.xml.slice(groupedSlide.xml.lastIndexOf('<p:grpSp>', at), groupedSlide.xml.indexOf('</p:grpSp>', at));
  const groupLink = grp.match(/<p:cNvPr\b[^>]*name="IT_\d+_group">([\s\S]*?)<\/p:cNvPr>/);
  assert.ok(groupLink, 'bar group has no click');
  const relsXml = spawnSync('unzip', ['-p', grouped, groupedSlide.name.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels'], {
    encoding: 'utf8',
  }).stdout;
  const rid = groupLink[1].match(/\br:id="(rId\d+)"/);
  const relAt = relsXml.indexOf(`Id="${rid[1]}"`);
  const relTag = relsXml.slice(relsXml.lastIndexOf('<', relAt), relsXml.indexOf('>', relAt));
  const target = relTag.match(/\bTarget="([^"]*)"/);
  assert.strictEqual(target[1].replace(/&amp;/g, '&'), esrs.url);
  assert.match(grp, /<p:cNvPr\b[^>]*name="IT_\d+"><a:hlinkClick\b/);
});

test('the overview slide sits before the plan slide', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const overviewAt = slides.findIndex((s) =>
    s.shapes.some((sh) => typeof sh.text === 'string' && sh.text.includes('— Initiatives'))
  );
  const planAt = slides.indexOf(planSlidesOf(slides)[0]);
  assert.ok(overviewAt > 0, 'the overview must come after the cover');
  assert.ok(overviewAt < planAt, `overview at ${overviewAt} must precede the plan at ${planAt}`);
});
