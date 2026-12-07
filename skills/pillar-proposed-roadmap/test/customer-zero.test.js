// Customer Zero (C0) on the plan: opt-in per pillar (`show_c0`), placed by the
// same lib functions as EAP and GA (generate-lib.js), plus a rendered check of
// the key.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));

const BOUNDS = lib.quarterBounds('2026 Q4');
const ON = { c0: true };

function slot(date) {
  return date ? { date, display: date, precision: 'day' } : { date: null, display: '—', precision: null };
}
function cap(dates) {
  return {
    key: 'TPMO-1',
    name: 'Capability',
    status: 'In Progress',
    milestones: { c0: slot(dates.c0), eap: slot(dates.eap), beta: slot(null), ga: slot(dates.ga) },
  };
}
function items(capability, opts) {
  const columns = lib.resolveColumns([{ capabilities: [capability] }], BOUNDS, opts);
  return lib.planItemsFor(capability, columns, BOUNDS, opts).map((i) => ({
    column: columns.labels[i.column],
    kinds: i.milestones.map((m) => m.kind),
    row: i.row,
  }));
}

test('C0 off: C0 never places a bar, exactly as before', () => {
  assert.deepStrictEqual(items(cap({ c0: '2026-10-19' }), {}), []);
  assert.strictEqual(lib.noBarReason(cap({ c0: '2026-10-19' }), BOUNDS), 'no EAP or GA date');
  assert.deepStrictEqual(items(cap({ c0: '2026-10-19', ga: '2026-12-31' }), {}), [{ column: 'Dec', kinds: ['GA'], row: undefined }]);
});

test('C0 on: a C0-only capability draws a C0-badged bar', () => {
  assert.deepStrictEqual(items(cap({ c0: '2026-12-15' }), ON), [{ column: 'Dec', kinds: ['C0'], row: undefined }]);
});

test('C0 on: C0 in its own month leads the capability, on one shared row', () => {
  const placed = items(cap({ c0: '2026-10-19', eap: '2026-12-31', ga: '2026-12-31' }), ON);
  assert.deepStrictEqual(placed.map((p) => [p.column, p.kinds]), [['Oct', ['C0']], ['Dec', ['GA']]]);
  assert.ok(placed[0].row !== undefined && placed[0].row === placed[1].row);
});

test('C0 on: in a month EAP or GA already holds, the later milestone wins', () => {
  assert.deepStrictEqual(items(cap({ c0: '2026-12-01', ga: '2026-12-31' }), ON).map((p) => p.kinds), [['GA']]);
  const three = items(cap({ c0: '2026-10-05', eap: '2026-10-23', ga: '2026-12-31' }), ON);
  assert.deepStrictEqual(three.map((p) => [p.column, p.kinds]), [['Oct', ['EAP']], ['Dec', ['GA']]]);
});

test('C0 on: a C0 before the quarter is not drawn; one after it adds Later', () => {
  assert.deepStrictEqual(items(cap({ c0: '2026-08-01', ga: '2026-11-15' }), ON).map((p) => p.kinds), [['GA']]);
  const late = cap({ c0: '2027-02-01' });
  assert.deepStrictEqual(lib.resolveColumns([{ capabilities: [late] }], BOUNDS, ON).labels, ['Oct', 'Nov', 'Dec', 'Later']);
  assert.deepStrictEqual(lib.resolveColumns([{ capabilities: [late] }], BOUNDS).labels, ['Oct', 'Nov', 'Dec']);
});

test('C0 on: no-bar reasons name C0 too', () => {
  assert.strictEqual(lib.noBarReason(cap({}), BOUNDS, ON), 'no C0, EAP or GA date');
  assert.strictEqual(lib.noDateReason(ON), 'no C0, EAP or GA date');
  assert.strictEqual(
    lib.noBarReason(cap({ c0: '2026-07-01', eap: '2026-08-01', ga: '2026-09-01' }), BOUNDS, ON),
    'C0, EAP and GA all dated before the quarter'
  );
  assert.strictEqual(lib.noBarReason(cap({ c0: '2026-07-01', ga: '2026-09-01' }), BOUNDS, ON), 'C0 and GA both dated before the quarter');
  // Off, the same capability reports only what the plan places.
  assert.strictEqual(lib.noBarReason(cap({ c0: '2026-07-01', ga: '2026-09-01' }), BOUNDS), 'GA dated before the quarter');
});

// ---------- rendered: the key carries C0 only when it is on and used ----------

function renderSkip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return false;
}

function roadmapXml(showC0) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json'), 'utf8'));
  // TPMO-574 has its GA in December, so an October C0 gets a bar of its own.
  data.initiatives[0].capabilities[1].milestones.c0 = slot('2026-10-05');
  data.show_c0 = showC0;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-c0-'));
  const dataPath = path.join(root, 'pillar_data.json');
  const out = path.join(root, 'deck.pptx');
  fs.writeFileSync(dataPath, JSON.stringify(data));
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: { ...process.env, PQP_DATA: dataPath, PQP_OUT: out, PQP_ASSETS_DIR: path.join(root, 'assets') },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  // The roadmap is per-L1 now (`<L1 name> — <quarter>`), not one combined
  // `<pillar> — <quarter>` slide, so it is found by the title SUFFIX. The first
  // such slide is the first owned L1's roadmap, which is the one carrying the
  // C0 bar this test is about.
  const suffix = ` — ${data.quarter}`;
  let xml = '';
  for (let i = 1; i <= 30; i += 1) {
    const part = spawnSync('unzip', ['-p', out, `ppt/slides/slide${i}.xml`], {
      encoding: 'utf8',
      maxBuffer: 1 << 28,
    });
    if (part.status !== 0) break;
    const first = /<a:t>([^<]*)<\/a:t>/.exec(part.stdout);
    if (first && first[1].endsWith(suffix) && part.stdout.includes('<a:t>Early Access</a:t>')) {
      xml = part.stdout;
      break;
    }
  }
  assert.ok(xml, `a roadmap slide titled "<L1>${suffix}" must exist`);
  return xml;
}

test('rendered: Customer Zero leads the key and badges a bar only when show_c0 is on', { skip: renderSkip() }, () => {
  const on = roadmapXml(true);
  assert.match(on, /<a:t>Customer Zero<\/a:t>/);
  assert.ok(on.indexOf('<a:t>Customer Zero</a:t>') < on.indexOf('<a:t>Early Access</a:t>'), 'C0 first in the key');
  assert.ok((on.match(/<a:t>C0<\/a:t>/g) || []).length >= 2, 'a C0 bar badge plus the key swatch');
  const off = roadmapXml(false);
  assert.doesNotMatch(off, /Customer Zero/);
  assert.doesNotMatch(off, /<a:t>C0<\/a:t>/);
});
