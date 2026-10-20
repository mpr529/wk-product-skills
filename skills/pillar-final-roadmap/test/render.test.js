// Renders a final roadmap from the plan skill's Sustainability fixture and checks
// the slides it produces. Skips when pptxgenjs or unzip is unavailable.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const FIXTURE = path.join(skillDir, '..', 'pillar-quarterly-plan', 'test', 'fixtures', 'pillar_data_sustainability_2026q4.json');

function skip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v']).status !== 0) return 'unzip is unavailable';
  return false;
}

function render(mutate) {
  const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  data.today = '2026-10-19';
  data.notes = [];
  data.changes = null;
  data.solution_catalog = { groups: ['Sustainability'], solutions: { carbon: { name: 'Carbon', group: 'Sustainability' } } };
  data.initiatives.forEach((init) => {
    init.solutions = ['carbon'];
    init.capabilities.forEach((c) => { c.solutions = ['carbon']; c.tentative = {}; });
  });
  if (mutate) mutate(data);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfr-'));
  const dataPath = path.join(dir, 'roadmap_data.json');
  const out = path.join(dir, 'final_roadmap.pptx');
  fs.writeFileSync(dataPath, JSON.stringify(data));
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8', env: { ...process.env, PFR_DATA: dataPath, PFR_OUT: out },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  const list = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' }).stdout.split('\n').filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f));
  const slides = list
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
    .map((f) => spawnSync('unzip', ['-p', out, f], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);
  const notes = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' }).stdout.split('\n')
    .filter((f) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(f))
    .map((f) => spawnSync('unzip', ['-p', out, f], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);
  return { data, slides, notes };
}

const texts = (xml) => [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]);

test('renders cover, overview, roadmap, and no changes slide without a baseline', { skip: skip() }, () => {
  const { data, slides } = render();
  assert.ok(texts(slides[0]).includes(`${data.pillar} Final Roadmap`));
  assert.ok(slides.some((x) => texts(x).includes(`${data.pillar} — Initiatives`)));
  const roadmap = slides.find((x) => texts(x).includes(`${data.pillar} — ${data.quarter} roadmap`));
  assert.ok(roadmap, 'roadmap slide');
  ['October', 'November', 'December', 'January', 'Later', 'This month', 'Jira as of Oct 19'].forEach((t) =>
    assert.ok(texts(roadmap).includes(t), t));
  assert.ok(!slides.some((x) => texts(x).some((t) => t.startsWith('What changed'))));
});

test('every capability appears on a roadmap slide with its Solutions', { skip: skip() }, () => {
  const { data, slides } = render();
  const all = slides.flatMap(texts);
  data.initiatives.forEach((init) => init.capabilities.forEach((c) => assert.ok(all.includes(c.key), c.key)));
  assert.ok(all.includes('Carbon'));
  assert.ok(all.includes('INITIATIVE / CAPABILITY  \u00b7  SOLUTIONS'));
  assert.ok(!all.includes('On Track'), 'no health pill');
  assert.ok(all.includes('SOLUTION GROUPS') && all.includes('Sustainability'), 'group colour key');
});

test('speaker notes keep every row\u2019s Solutions in full', { skip: skip() }, () => {
  const { data, notes } = render();
  const text = notes.flatMap(texts).join('\n');
  const key = data.initiatives[0].capabilities[0].key;
  assert.ok(text.includes(`${key} Solutions: Carbon`), 'row Solutions in the notes');
  assert.ok(text.includes('coloured by Solution Group'));
});

test('an untagged deck drops the Solutions header, key and notes line', { skip: skip() }, () => {
  const { slides, notes } = render((d) => {
    d.solution_catalog = { groups: ['Sustainability'], solutions: {} };
    d.initiatives.forEach((init) => { init.solutions = []; init.capabilities.forEach((c) => { c.solutions = []; }); });
  });
  const all = slides.flatMap(texts);
  assert.ok(all.includes('INITIATIVE / CAPABILITY'));
  assert.ok(!all.includes('INITIATIVE / CAPABILITY  \u00b7  SOLUTIONS'));
  assert.ok(!all.includes('SOLUTION GROUPS'));
  assert.ok(!notes.flatMap(texts).join('\n').includes('GTM Solutions'));
});

test('a baseline adds a What changed slide; notes print on their row', { skip: skip() }, () => {
  let noted;
  const { slides } = render((d) => {
    noted = d.initiatives[0].capabilities[0].key;
    d.notes = [{ key: noted, note: 'EAP Nov 30 per leadership', by: 'A Person', on: '2026-10-15' }];
    d.baseline_generated = '2026-10-12';
    d.changes = [
      { kind: 'SLIPPED', grade: 'critical', key: noted, name: 'Thing', text: 'GA Nov 30 → Dec 31 (+31 days)', source: 'Jira' },
      { kind: 'STATUS', grade: 'minor', key: 'TPMO-2', name: 'Other', text: 'Scoping → In Progress', source: 'Jira' },
      { kind: 'DATE', grade: 'verify', key: 'TPMO-3', name: 'Typo', text: 'EAP Oct 20 → Oct 20, 2025', source: 'Jira' },
    ];
  });
  const changed = slides.find((x) => texts(x).includes('What changed since the Oct 12 plan'));
  assert.ok(changed);
  const t = texts(changed);
  assert.ok(t.includes('GA Nov 30 → Dec 31 (+31 days)'), 'critical change on the slide');
  assert.ok(!t.includes('Scoping → In Progress'), 'minor change kept off the slide');
  assert.ok(!t.some((x) => x.includes('Oct 20, 2025')), 'unverified change kept off the slide');
  assert.ok(t.some((x) => x.startsWith('Not shown: 1 smaller change')));
  assert.ok(slides.flatMap(texts).some((t) => t.startsWith('EAP Nov 30 per leadership')));
});

test('no critical changes says so', { skip: skip() }, () => {
  const { slides } = render((d) => { d.changes = []; });
  assert.ok(slides.flatMap(texts).includes('No critical changes since the plan.'));
});

test('a long roadmap spills onto a (cont.) slide', { skip: skip() }, () => {
  const { data, slides } = render((d) => {
    const init = d.initiatives[0];
    for (let i = 0; i < 20; i++) init.capabilities.push({ ...init.capabilities[0], key: `TPMO-9${i}`, name: `Extra ${i}` });
  });
  assert.ok(slides.some((x) => texts(x).includes(`${data.pillar} — ${data.quarter} roadmap (cont.)`)));
});
