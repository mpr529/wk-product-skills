// The "Dates not set" slide used to paginate only BETWEEN initiative cards, so
// one initiative with a long undated list was drawn as a single card that ran
// past the logo and off the bottom of the slide. These tests render a deck whose
// first initiative has far more undated capabilities than a page can hold and
// assert that the card splits instead.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const EMU_PER_IN = 914400;
// generate.js draws these cards down to 6.72"; the Workiva logo sits near 6.9".
const CARD_BOTTOM = 6.72;
const UNDATED_COUNT = 40;
let INFLATED_NAME = null;

function toolingAvailable() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return null;
}

// One initiative carrying UNDATED_COUNT capabilities with no dates at all.
function inflatedFixture() {
  const data = JSON.parse(
    fs.readFileSync(path.join(skillDir, 'references', 'example_pillar_data.json'), 'utf8')
  );
  const blank = { date: null, display: '—', precision: null };
  const undated = (n) => ({
    key: `TPMO-90${String(n).padStart(2, '0')}`,
    url: 'https://jira.atl.workiva.net/browse/TPMO-9000',
    name: `Undated capability number ${n}`,
    status: 'Discovery',
    scope: 'No dates yet.',
    scope_raw: 'No dates yet.',
    milestones: { c0: blank, eap: blank, beta: blank, ga: blank },
    links: { brief: null, demo: null, prototype: null },
  });
  data.initiatives[0].capabilities = Array.from({ length: UNDATED_COUNT }, (_, i) => undated(i + 1));
  INFLATED_NAME = data.initiatives[0].name;
  return data;
}

let cached = null;
function datesNotSetSlides() {
  if (cached) return cached;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-dns-'));
  const fixture = path.join(root, 'pillar_data.json');
  const out = path.join(root, 'deck.pptx');
  fs.writeFileSync(fixture, JSON.stringify(inflatedFixture()), 'utf8');

  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PQP_DATA: fixture,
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

  const slides = names.map((name) => {
    const got = spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 });
    assert.strictEqual(got.status, 0, got.stderr);
    return parseShapes(got.stdout);
  });
  fs.rmSync(root, { recursive: true, force: true });

  // Identify the slide by its subtitle, not by its title: "Dates not set" is
  // also a legend entry on every plan slide.
  cached = slides.filter((shapes) =>
    shapes.some((s) => s.text.startsWith('These capabilities are on the plan chart'))
  );
  return cached;
}

function parseShapes(xml) {
  const shapes = [];
  const re = /<p:sp>([\s\S]*?)<\/p:sp>/g;
  let m;
  while ((m = re.exec(xml))) {
    const body = m[1];
    const off = /<a:off x="(-?\d+)" y="(-?\d+)"\s*\/>/.exec(body);
    const ext = /<a:ext cx="(\d+)" cy="(\d+)"\s*\/>/.exec(body);
    shapes.push({
      y: off ? Number(off[2]) / EMU_PER_IN : null,
      h: ext ? Number(ext[2]) / EMU_PER_IN : null,
      text: [...body.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((t) => t[1]).join(''),
    });
  }
  return shapes;
}

const skipReason = toolingAvailable() || false;

test('an oversized undated list splits across slides', { skip: skipReason }, () => {
  const slides = datesNotSetSlides();
  assert.ok(slides.length > 1, `expected a continuation slide, got ${slides.length}`);
  assert.ok(
    slides[0].some((s) => s.text === 'Dates not set'),
    'first dates-not-set slide carries the plain title'
  );
  slides.slice(1).forEach((slide, i) => {
    assert.ok(
      slide.some((s) => s.text === 'Dates not set (cont.)'),
      `continuation slide ${i + 2} carries the "(cont.)" title`
    );
  });
});

test('no dates-not-set shape runs past the card band', { skip: skipReason }, () => {
  datesNotSetSlides().forEach((slide, index) => {
    slide.forEach((shape) => {
      if (shape.y === null || shape.h === null) return;
      // The slide title sits above the band; cards and their text sit inside it.
      if (shape.text.startsWith('Dates not set')) return;
      if (shape.text.startsWith('These capabilities are on the plan chart')) return;
      assert.ok(
        shape.y + shape.h <= CARD_BOTTOM + 0.01,
        `slide ${index + 1}: "${shape.text.slice(0, 40)}" ends at ${(shape.y + shape.h).toFixed(
          2
        )}", past ${CARD_BOTTOM}"`
      );
    });
  });
});

test('every undated capability is still listed exactly once', { skip: skipReason }, () => {
  const text = datesNotSetSlides()
    .flat()
    .map((s) => s.text)
    .join('\n');
  for (let n = 1; n <= UNDATED_COUNT; n += 1) {
    const key = `TPMO-90${String(n).padStart(2, '0')}`;
    const hits = text.split(key).length - 1;
    assert.strictEqual(hits, 1, `${key} appears ${hits} times on the dates-not-set slides`);
  }
});

test('a split card keeps the initiative total in its heading', { skip: skipReason }, () => {
  // Only the inflated initiative's own card headings; the fixture's other
  // initiatives each contribute a short card of their own.
  const headings = datesNotSetSlides()
    .flat()
    .map((s) => s.text)
    .filter((t) => t.startsWith(INFLATED_NAME) && / {2}\(\d+\)$/.test(t));
  assert.ok(headings.length > 1, `expected a continued heading, got ${headings.join(' | ')}`);
  // Every chunk names the initiative's FULL total, so a split card never looks
  // like it holds fewer capabilities than it does.
  headings.forEach((heading) => {
    assert.match(heading, new RegExp(`  \\(${UNDATED_COUNT}\\)$`), heading);
  });
  assert.ok(
    headings.slice(1).every((h) => h.includes('(cont.)')),
    headings.join(' | ')
  );
});
