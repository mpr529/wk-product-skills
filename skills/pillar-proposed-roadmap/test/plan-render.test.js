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

  const listed = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' });
  assert.strictEqual(listed.status, 0, listed.stderr);
  const names = listed.stdout
    .split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

  cached = names.map((name) => {
    const got = spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 });
    assert.strictEqual(got.status, 0, got.stderr);
    return { name, shapes: parseShapes(got.stdout) };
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
    shapes.push({
      x: off ? Number(off[1]) / EMU_PER_IN : null,
      y: off ? Number(off[2]) / EMU_PER_IN : null,
      w: ext ? Number(ext[1]) / EMU_PER_IN : null,
      h: ext ? Number(ext[2]) / EMU_PER_IN : null,
      prst: prst ? prst[1] : null,
      text,
    });
  }
  return shapes;
}

// The roadmap is drawn the way pillar-final-roadmap draws it (roadmap-render.js):
// a label column 3.8" wide, then the quarter's three months and Later, 2.1125"
// each ((13.33 - 2 * 0.54 - 3.8) / 4).
const GRID_X = 0.54 + 3.8;
const COL_W = (13.33 - 2 * 0.54 - 3.8) / 4;
const MARKER_H = 0.21;
const LEGEND_LABELS = new Set(['Customer Zero', 'Early access', 'General availability', 'Released', 'Date passed, not released']);

// The roadmap slides: the ones with the INITIATIVE / CAPABILITY grid header.
function planSlidesOf(slides) {
  return slides.filter((s) => s.shapes.some((sh) => /^INITIATIVE \/ CAPABILITY/.test(sh.text)));
}

// Every milestone marker on a slide: the roundRect drawn just before a text shape
// of the same box whose text is a milestone label. Legend keys are followed by
// their explanation, so they are told apart by what comes next.
function markersOf(slide) {
  const found = [];
  slide.shapes.forEach((shape, i) => {
    if (!/^(\u2713 )?(C0|EAP|GA)\??( .*)?$/.test(shape.text)) return;
    const chip = slide.shapes[i - 1];
    if (!chip || chip.text !== '' || chip.prst !== 'roundRect') return;
    if (Math.abs(chip.x - shape.x) > 1e-6 || Math.abs(chip.y - shape.y) > 1e-6) return;
    const next = slide.shapes[i + 1];
    found.push({ kind: shape.text, chip, legend: !!next && LEGEND_LABELS.has(next.text) });
  });
  return found;
}

const skipReason = toolingAvailable() || false;

test('every milestone marker, on a row or in the key, is one size', { skip: skipReason }, () => {
  const markers = planSlidesOf(renderedSlides()).flatMap(markersOf);
  const rows = markers.filter((m) => !m.legend);
  assert.ok(rows.length >= 10, `expected the live deck to draw row markers, found ${rows.length}`);
  markers.forEach((m) => assert.ok(Math.abs(m.chip.h - MARKER_H) < 1e-4, `${m.kind} marker height ${m.chip.h}`));
});

test('every roadmap slide carries the milestone key, with no C0 key when show_c0 is off', { skip: skipReason }, () => {
  const plan = planSlidesOf(renderedSlides());
  assert.ok(plan.length >= 1, 'expected at least one roadmap slide');
  plan.forEach((slide) => {
    const text = slide.shapes.map((sh) => sh.text);
    ['Early access', 'General availability', 'Released'].forEach((label) => assert.ok(text.includes(label), `${slide.name} key lacks ${label}`));
    assert.ok(!text.includes('Customer Zero'), `${slide.name} must not key C0 when show_c0 is off`);
  });
});

test("the roadmap's columns are the quarter's three months and Later, with no TBD and no Earlier", { skip: skipReason }, () => {
  const slide = planSlidesOf(renderedSlides())[0];
  const heads = slide.shapes.filter((sh) => /^(October|November|December|Later|TBD|Earlier)/.test(sh.text));
  assert.deepStrictEqual(heads.map((h) => h.text.match(/^[A-Z][a-z]+/)[0]), ['October', 'November', 'December', 'Later']);
  heads.forEach((h, i) => assert.ok(Math.abs(h.x - (GRID_X + i * COL_W + 0.1)) < 1e-3, `${h.text} at x ${h.x}`));
});

test('an undated capability keeps its row and says Dates not set', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const shapes = planSlidesOf(slides).flatMap((s) => s.shapes);
  ['TPMO-739', 'TPMO-740'].forEach((key) => {
    const capability = data.initiatives.flatMap((i) => i.capabilities || []).find((c) => c.key === key);
    assert.ok(shapes.some((sh) => sh.text.replace(/\s+/g, ' ').startsWith(capability.name.slice(0, 24))), `${key} missing from the roadmap`);
    assert.ok(shapes.some((sh) => sh.text === key), `${key} key link missing from the roadmap`);
  });
  assert.strictEqual(shapes.filter((sh) => sh.text === 'Dates not set').length, 2, 'TPMO-739 and TPMO-740 each say Dates not set');
  const all = slides.flatMap((s) => s.shapes).map((sh) => sh.text).join('\n');
  assert.match(all, /Dates not set/);
});

test('a pre-quarter EAP with an in-quarter GA draws one GA marker, in its month', { skip: skipReason }, () => {
  // TPMO-675: C0 and EAP 2026-09-30, before the quarter; GA 2026-12-31. History is
  // not drawn, so its row carries one GA marker, inside December.
  const slide = planSlidesOf(renderedSlides()).find((s) => s.shapes.some((sh) => sh.text === 'TPMO-675'));
  assert.ok(slide, 'TPMO-675 must be on a roadmap slide');
  const key = slide.shapes.find((sh) => sh.text === 'TPMO-675');
  const rowTop = slide.shapes.filter((sh) => sh.prst === 'rect' && sh.y <= key.y + 1e-6 && sh.y + sh.h >= key.y && sh.w > 10).pop();
  assert.ok(rowTop, 'TPMO-675 row band not found');
  const inRow = markersOf(slide).filter((m) => !m.legend && m.chip.y >= rowTop.y - 1e-6 && m.chip.y + m.chip.h <= rowTop.y + rowTop.h + 1e-6);
  assert.deepStrictEqual(inRow.map((m) => m.kind), ['GA']);
  const centre = inRow[0].chip.x + inRow[0].chip.w / 2;
  assert.ok(centre >= GRID_X + 2 * COL_W && centre <= GRID_X + 3 * COL_W, `GA centre ${centre} must sit in December`);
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

test('the overview slide sits before the plan slide', { skip: skipReason }, () => {
  const slides = renderedSlides();
  const overviewAt = slides.findIndex((s) =>
    s.shapes.some((sh) => typeof sh.text === 'string' && sh.text.includes('— Initiatives'))
  );
  const planAt = slides.indexOf(planSlidesOf(slides)[0]);
  assert.ok(overviewAt > 0, 'the overview must come after the cover');
  assert.ok(overviewAt < planAt, `overview at ${overviewAt} must precede the plan at ${planAt}`);
});
