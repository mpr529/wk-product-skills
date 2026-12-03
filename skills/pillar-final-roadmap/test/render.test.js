// Renders a final roadmap from the plan skill's Sustainability fixture and checks
// the slides it produces. Skips when pptxgenjs or unzip is unavailable.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const FIXTURE = path.join(skillDir, '..', 'pillar-proposed-roadmap', 'test', 'fixtures', 'pillar_data_sustainability_2026q4.json');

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

test('Platform is a grey pill on its row and lane, outside the group key', { skip: skip() }, () => {
  let platform;
  const { slides, notes } = render((d) => {
    d.solution_catalog = { groups: ['Sustainability'], solutions: { platform: { name: 'Platform', group: 'Platform' } } };
    d.initiatives.forEach((init) => { init.solutions = []; init.capabilities.forEach((c) => { c.solutions = []; }); });
    const cap = d.initiatives[0].capabilities[0];
    platform = cap.key;
    cap.solutions = ['platform'];
    d.initiatives[0].solutions = ['platform'];
  });
  const all = slides.flatMap(texts);
  assert.strictEqual(all.filter((t) => t === 'Platform').length, 2, 'row pill and lane rollup');
  assert.ok(all.includes('INITIATIVE / CAPABILITY  \u00b7  SOLUTIONS'));
  assert.ok(!all.includes('SOLUTION GROUPS'), 'no group key without a Solution Group');
  const text = notes.flatMap(texts).join('\n');
  assert.ok(text.includes(`${platform} Solutions: Platform`));
  assert.ok(text.includes('marks work that serves all or most Solutions'));
});

test('L2 names are drawn whole, wrapping instead of ending in an ellipsis', { skip: skip() }, () => {
  const long = 'Managed Links for Sustainability Program and Extended Trial Balance Facts Across Every Entity';
  const { slides } = render((d) => {
    d.initiatives[0].capabilities[0].name = long;
  });
  const roadmap = slides.filter((x) => texts(x).some((t) => t.includes('roadmap')));
  const all = roadmap.flatMap(texts);
  // The name is broken into lines by the generator, so Slides never re-wraps it
  // and the name and key block always sits centred in its row.
  const at = all.findIndex((t) => long.startsWith(t) && t.length > 10);
  assert.ok(at >= 0, 'the name starts on the slide');
  const lines = [];
  for (let i = at, joined = ''; i < all.length && joined.length < long.length; i++) {
    lines.push(all[i]);
    joined = lines.join(' ');
  }
  assert.strictEqual(lines.join(' '), long, 'the full name is on the slide, line by line');
  assert.ok(lines.length >= 2, 'a long name is broken into lines');
  assert.ok(lines.every((l) => l.length <= 55), 'each line fits the label column');
  assert.ok(!all.some((t) => t.endsWith('\u2026') && long.startsWith(t.slice(0, -1))), 'not cut short');
});

test('roadmap rows leave off the Jira status and draw the key small', { skip: skip() }, () => {
  const { data, slides } = render();
  const roadmap = slides.filter((x) => texts(x).includes(`${data.pillar} — ${data.quarter} roadmap`) || texts(x).includes(`${data.pillar} — ${data.quarter} roadmap (cont.)`));
  const all = roadmap.flatMap(texts);
  ['Discovery', 'In Progress', 'Scoping'].forEach((status) => assert.ok(!all.includes(status), `no "${status}" on the roadmap`));
  const key = data.initiatives[0].capabilities[0].key;
  const run = roadmap.join('').match(new RegExp(`<a:rPr[^>]*sz="(\\d+)"[^>]*>(?:(?!</a:rPr>).)*</a:rPr><a:t>${key}</a:t>`, 's')) ||
    roadmap.join('').match(new RegExp(`sz="(\\d+)"[^<]*>[^]*?<a:t>${key}</a:t>`));
  assert.ok(run, 'key run found');
  assert.ok(Number(run[1]) <= 800, `key is small (sz ${run[1]})`);
});

test('confirmed changes make a What changed slide with their sources; notes print on their row', { skip: skip() }, () => {
  let noted;
  const { slides, notes } = render((d) => {
    noted = d.initiatives[0].capabilities[0].key;
    d.notes = [{ key: noted, note: 'EAP Nov 30 per leadership', by: 'A Person', on: '2026-10-15' }];
    d.changes_since = '2026-10-12';
    d.changes = [
      { kind: 'SLIPPED', key: noted, name: 'Thing', text: 'GA Nov 30 → Dec 31', source: 'Status Update Oct 17' },
      { kind: 'STATUS', key: 'TPMO-2', name: 'Other', text: 'Now In Progress', source: 'Jira: status changed Oct 13' },
    ];
  });
  const changed = slides.find((x) => texts(x).includes('What changed since the Oct 12 plan'));
  assert.ok(changed);
  const t = texts(changed);
  assert.ok(t.includes('GA Nov 30 → Dec 31') && t.includes('Now In Progress'), 'every confirmed change is on the slide');
  assert.ok(t.includes('Status Update Oct 17') && t.includes('Jira: status changed Oct 13'), 'with its source');
  assert.ok(t.includes('Confirmed with the pillar team; each line shows its source'));
  assert.ok(notes.flatMap(texts).join('\n').includes('Confirmed changes since Oct 12'));
  assert.ok(slides.flatMap(texts).some((x) => x.startsWith('EAP Nov 30 per leadership')));
});

test('nothing confirmed means no What changed slide', { skip: skip() }, () => {
  for (const changes of [[], null]) {
    const { slides } = render((d) => {
      d.changes_since = '2026-10-12';
      d.change_candidates = [{ id: 'status-tpmo-2', kind: 'STATUS', key: 'TPMO-2', text: 'Now In Progress', source: 'Jira' }];
      d.changes = changes;
    });
    assert.ok(!slides.some((x) => texts(x).some((t) => t.startsWith('What changed'))));
  }
});

test('a long roadmap spills onto a (cont.) slide', { skip: skip() }, () => {
  const { data, slides } = render((d) => {
    const init = d.initiatives[0];
    for (let i = 0; i < 20; i++) init.capabilities.push({ ...init.capabilities[0], key: `TPMO-9${i}`, name: `Extra ${i}` });
  });
  assert.ok(slides.some((x) => texts(x).includes(`${data.pillar} — ${data.quarter} roadmap (cont.)`)));
});

test('tentative Later marker keeps the question mark on the slide', { skip: skip() }, () => {
  const { slides } = render((d) => {
    const cap = d.initiatives[0].capabilities[0];
    cap.milestones = {
      c0: { date: null }, eap: { date: null }, beta: { date: null }, ga: { date: null },
    };
    cap.tentative = { ga: { date: '2027-03-15', text: '3/15/27 (tentative)' } };
  });
  const all = slides.flatMap(texts).map((t) => t.replace(/&apos;/g, "'"));
  assert.ok(all.some((t) => t.includes('GA?') && t.includes("Mar '27")), `expected tentative Later, got ${all.filter((t) => t.includes('GA')).join('|')}`);
});

test('Capability Group rows get a key naming each group, and the notes name it', { skip: skip() }, () => {
  const { data, slides, notes } = render((d) => {
    const caps = d.initiatives[0].capabilities;
    caps[0].group = { label: 'Shared Feature', key: 'shared feature' };
    caps[2].group = { label: 'Shared Feature', key: 'shared feature' };
  });
  const all = slides.flatMap(texts);
  assert.ok(all.includes('CAPABILITY GROUPS') && all.includes('Shared Feature'), 'group key');
  assert.ok(notes.flatMap(texts).some((t) => t.includes(`${data.initiatives[0].capabilities[0].key} Capability Group: Shared Feature`)));
  const sameLane = slides.find((x) => texts(x).includes(data.initiatives[0].capabilities[0].key));
  assert.ok(sameLane);
});

test('no Capability Group key when no row has a group', { skip: skip() }, () => {
  const { slides } = render();
  assert.ok(!slides.flatMap(texts).includes('CAPABILITY GROUPS'));
});

test('control characters in names and notes never reach the slide XML', { skip: skip() }, () => {
  const { slides } = render((d) => {
    d.initiatives[0].capabilities[0].name = 'Carbon\x08 Analysis\x0b Agent';
    d.notes = [{ key: d.initiatives[0].capabilities[0].key, note: 'Call\x01 made', by: 'A B', on: '2026-10-15' }];
  });
  slides.forEach((xml, i) => assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(xml), `slide ${i + 1} has a control character`));
  assert.ok(slides.flatMap(texts).some((t) => t.includes('Carbon Analysis Agent')));
});
