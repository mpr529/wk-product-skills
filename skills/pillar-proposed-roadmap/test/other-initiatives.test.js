// Work under other initiatives: L1s the pillar does not own, which only host its
// L2s (generate-lib.js splitInitiatives and friends), plus a rendered check of
// both layouts.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));

function cap(key, name) {
  return { key, name, status: 'In Progress', scope: 'Scope.', milestones: {}, links: {} };
}
function init(key, name, owned, caps, color = 0) {
  return { key, name, url: `https://jira/${key}`, status: 'In Progress', owned, color, vision: 'Vision.', capabilities: caps };
}
const OWN = [init('TPMO-1270', 'Analytics Repositories', true, [cap('TPMO-973', 'Comment Insights')], 0)];
const HOSTS = [
  init('TPMO-240', 'Non-Initiative Efforts', false, [cap('TPMO-1466', 'Data Ingestion Advanced')], 1),
  init('TPMO-1436', 'Optimize UX', false, [cap('TPMO-852', 'TS Migration'), cap('TPMO-853', 'Second')], 2),
];

function askRow(overrides) {
  return Object.assign(
    { key: 'DPLT-1', status: 'Committed', asking_pillar: 'Frameworks', l2_key: 'TPMO-94', l2_name: 'Enhanced Audit Logs' },
    overrides
  );
}

// ---------- splitInitiatives ----------

test('splitInitiatives: separate by default when some L1s only host our L2s', () => {
  const split = lib.splitInitiatives({ initiatives: [...OWN, ...HOSTS] });
  assert.strictEqual(split.layout, 'separate');
  assert.deepStrictEqual(split.owned.map((i) => i.key), ['TPMO-1270']);
  assert.deepStrictEqual(split.hosts.map((i) => i.key), ['TPMO-240', 'TPMO-1436']);
});

test('splitInitiatives: inline draws every L1 as ours, the layout before `owned`', () => {
  const split = lib.splitInitiatives({ initiatives: [...OWN, ...HOSTS], other_initiatives: 'inline' });
  assert.strictEqual(split.layout, 'inline');
  assert.strictEqual(split.owned.length, 3);
  assert.deepStrictEqual(split.hosts, []);
  assert.strictEqual(split.fallback, false);
});

test('splitInitiatives: no host L1s, or no `owned` field at all, changes nothing', () => {
  for (const initiatives of [OWN, OWN.map(({ owned, ...rest }) => rest)]) {
    const split = lib.splitInitiatives({ initiatives, other_initiatives: 'separate' });
    assert.strictEqual(split.layout, 'none');
    assert.strictEqual(split.owned.length, 1);
  }
});

test('splitInitiatives: with nothing of its own, separate falls back to inline', () => {
  const split = lib.splitInitiatives({ initiatives: HOSTS });
  assert.strictEqual(split.layout, 'inline');
  assert.strictEqual(split.fallback, true);
  assert.strictEqual(split.owned.length, 2);
});

test('splitInitiatives: an unknown layout value is the default', () => {
  assert.strictEqual(lib.splitInitiatives({ initiatives: [...OWN, ...HOSTS], other_initiatives: 'sideways' }).layout, 'separate');
});

// ---------- the overview band ----------

test('otherWorkRows: hosts first (name, then our L2s), then a row per supported pillar', () => {
  const rows = lib.otherWorkRows(HOSTS, [
    askRow(),
    askRow({ key: 'DPLT-2', l2_name: 'Enhanced Audit Logs' }),
    askRow({ key: 'DPLT-3', l2_name: 'Core BYOK' }),
    askRow({ key: 'DPLT-4', asking_pillar: 'Sustainability', l2_name: 'NextGen Carbon', status: 'New' }),
  ]);
  assert.deepStrictEqual(
    rows.map((r) => [r.kind, r.eyebrow, r.text]),
    [
      ['host', 'Non-Initiative Efforts', 'Data Ingestion Advanced (TPMO-1466)'],
      ['host', 'Optimize UX', 'TS Migration (TPMO-852)  ·  Second (TPMO-853)'],
      ['asks', 'Supporting Frameworks', 'our L3s on Enhanced Audit Logs  ·  Core BYOK'],
    ]
  );
});

test('otherWorkRows: blank names fall back to keys and placeholders, never "undefined"', () => {
  const rows = lib.otherWorkRows([init('TPMO-9', '', false, [cap('TPMO-91', '')])], [askRow({ asking_pillar: '', l2_name: null, l2_key: null })]);
  assert.strictEqual(rows[0].eyebrow, 'TPMO-9');
  assert.strictEqual(rows[0].text, '(TPMO-91)');
  assert.strictEqual(rows[1].eyebrow, 'Supporting another pillar');
  assert.ok(!/undefined|null/.test(JSON.stringify(rows)));
});

test('otherWorkRows: a host whose colour an own L1 already shows is drawn neutral', () => {
  const hosts = [init('TPMO-1', 'A', false, [cap('K-1', 'a')], 1), init('TPMO-2', 'B', false, [cap('K-2', 'b')], 0)];
  assert.deepStrictEqual(lib.otherWorkRows(hosts, [], [0]).map((r) => r.color), [1, null]);
});

test('otherBandLayout: overflow keeps the last slot for "+N more"; null when no row fits', () => {
  const rows = Array.from({ length: 6 }, (_, i) => i);
  const slot = lib.OTHER_BAND_ROW_H + lib.OTHER_BAND_GAP;
  const band = lib.otherBandLayout(rows, lib.OTHER_BAND_HEAD_H + 4 * slot);
  assert.deepStrictEqual(band.rows, [0, 1, 2]);
  assert.strictEqual(band.more, 3);
  assert.ok(Math.abs(band.height - (lib.OTHER_BAND_HEAD_H + 4 * slot)) < 1e-9);
  assert.strictEqual(lib.otherBandLayout(rows, lib.OTHER_BAND_HEAD_H), null);
  assert.deepStrictEqual(lib.otherBandLayout([], 1), { rows: [], more: 0, height: 0 });
});

test('overviewPagesWithBand: the band shares the last page only when every row fits there', () => {
  const rows = lib.otherWorkRows(HOSTS, [askRow()]);
  const pages = lib.overviewPagesWithBand(OWN, rows, 'DF — Initiatives');
  assert.strictEqual(pages.length, 1);
  assert.strictEqual(pages[0].band.rows.length, 3);
  assert.strictEqual(pages[0].band.more, 0);
  // The cards shrink to make room and stay readable.
  assert.ok(pages[0].cardH >= lib.OTHER_BAND_CARD_MIN_H - 1e-9);
  // The band starts just under the last card, not pinned to the slide bottom.
  assert.ok(Math.abs(pages[0].band.top - (lib.OVERVIEW_TOP + pages[0].cardH + lib.OTHER_BAND_GAP)) < 1e-9);
});

test('overviewPagesWithBand: with cards filling the room, the last band row ends at the logo line', () => {
  const two = [OWN[0], init('TPMO-35', 'Structured Data', true, [cap('TPMO-562', 'Fact Foundation')], 1)];
  const rows = lib.otherWorkRows(HOSTS, [askRow(), askRow({ asking_pillar: 'Sustainability' })]);
  const page = lib.overviewPagesWithBand(two, rows, 'T')[0];
  assert.strictEqual(page.band.rows.length, 4);
  const lastRowBottom = page.band.top + page.band.height - lib.OTHER_BAND_GAP;
  assert.ok(lastRowBottom <= lib.OVERVIEW_BOTTOM + 1e-9, `band ends at ${lastRowBottom}`);
  const cardsBottom = lib.OVERVIEW_TOP + 2 * page.cardH + lib.OVERVIEW_CARD_GAP;
  assert.ok(cardsBottom < page.band.top, 'band clears the cards');
});

test('overviewPagesWithBand: a full page of cards sends the band to a (cont.) page of its own', () => {
  const many = Array.from({ length: 5 }, (_, i) => init(`TPMO-${i}`, `Own ${i}`, true, [cap(`TPMO-${i}0`, 'c')], i));
  const pages = lib.overviewPagesWithBand(many, lib.otherWorkRows(HOSTS, []), 'DF — Initiatives');
  const last = pages[pages.length - 1];
  assert.strictEqual(last.title, 'DF — Initiatives (cont.)');
  assert.deepStrictEqual(last.initiatives, []);
  assert.strictEqual(last.band.rows.length, 2);
  assert.strictEqual(last.band.top, lib.OVERVIEW_TOP);
  assert.ok(pages.slice(0, -1).every((p) => !p.band));
});

test('overviewPagesWithBand: never truncates a shared band to a "+N more" stub', () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ kind: 'host', eyebrow: `H${i}`, text: 't' }));
  const pages = lib.overviewPagesWithBand(OWN, rows, 'T');
  assert.strictEqual(pages.length, 2);
  assert.ok(!pages[0].band);
  assert.ok(pages[1].band.more > 0 && pages[1].band.rows.length > 4);
});

// ---------- hosted detail pages and card titles ----------

test('hostedDetailPages: one shared section, no Vision header, each card names its host', () => {
  const hosts = [init('TPMO-240', 'Non-Initiative', false, Array.from({ length: 5 }, (_, i) => cap(`TPMO-50${i}`, `C${i}`)))];
  const pages = lib.hostedDetailPages(hosts, 'DF — our L2s under other initiatives');
  assert.deepStrictEqual(pages.map((p) => p.capabilities.length), [2, 2, 1]);
  const nine = lib.hostedDetailPages([init('TPMO-1', 'H', false, Array.from({ length: 9 }, (_, i) => cap(`K-${i}`, 'c')))], 'T');
  assert.deepStrictEqual(nine.map((p) => p.capabilities.length), [2, 2, 2, 2, 1]);
  assert.strictEqual(pages.length, 3);
  assert.ok(pages[0].title === 'DF — our L2s under other initiatives');
  assert.ok(pages.slice(1).every((p) => p.title === 'DF — our L2s under other initiatives (cont.)'));
  assert.ok(pages.every((p) => p.showHeader === false && p.headerVision === ''));
  assert.deepStrictEqual(pages[0].capabilities[0].hostL1, { key: 'TPMO-240', name: 'Non-Initiative', url: 'https://jira/TPMO-240' });
  assert.strictEqual(pages[0].capabilities[0].detailScope, 'Scope.');
});

test('hostedCardTitle: the host gives way to its key before the L2 name is cut', () => {
  const host = { key: 'TPMO-1436', name: 'Optimize & Elevate User Experience' };
  assert.deepStrictEqual(lib.hostedCardTitle('TS Migration', host, 9.25), {
    name: 'TS Migration',
    host: '   under Optimize & Elevate User Experience (TPMO-1436)',
  });
  const long = 'A capability name long enough that the host name cannot also fit on the line';
  assert.deepStrictEqual(lib.hostedCardTitle(long, host, 9.25), { name: long, host: '   under TPMO-1436' });
  assert.strictEqual(lib.hostedCardTitle('TS', { key: 'TPMO-9', name: '' }, 9.25).host, '   under TPMO-9');
  const cut = lib.hostedCardTitle(long, host, 4);
  assert.strictEqual(cut.host, '   under TPMO-1436');
  assert.ok(cut.name.length < long.length && cut.name.endsWith('…'));
});

test('otherInitiativeTitles: a long pillar name drops "our L2s" from the roadmap title', () => {
  assert.strictEqual(lib.otherInitiativeTitles('Data Foundations', '2026 Q4').roadmap, 'Data Foundations — 2026 Q4: our L2s under other initiatives');
  assert.strictEqual(lib.otherInitiativeTitles('Financial Reporting', '2026 Q4').roadmap, 'Financial Reporting — 2026 Q4: under other initiatives');
});

// ---------- rendered: both layouts stay on the slide ----------

const EMU = 914400;

function renderSkip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return false;
}

function render(data) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-other-'));
  const dataPath = path.join(root, 'pillar_data.json');
  const out = path.join(root, 'deck.pptx');
  fs.writeFileSync(dataPath, JSON.stringify(data));
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: { ...process.env, PQP_DATA: dataPath, PQP_OUT: out, PQP_ASSETS_DIR: path.join(root, 'assets') },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  const names = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  return names.map((name) => spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);
}

const titleOf = (xml) => ((xml.match(/<a:t>([^<]*)<\/a:t>/) || [])[1] || '').replace(/&amp;/g, '&');

function fixtureWithHosts(layout) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json'), 'utf8'));
  // Mark the last L1 as one the pillar does not own, and give it a long name.
  const host = data.initiatives[data.initiatives.length - 1];
  host.owned = false;
  host.name = 'Platform Reliability, Resilience and Operational Excellence Program';
  data.other_initiatives = layout;
  return { data, host };
}

test('rendered: separate layout moves the host L1 off our slides and keeps every shape on the slide', { skip: renderSkip() }, () => {
  const { data, host } = fixtureWithHosts('separate');
  const slides = render(data);
  const titles = slides.map(titleOf);
  const pillar = data.pillar;
  assert.ok(titles.includes(`${pillar} — ${data.quarter}: our L2s under other initiatives`), titles.join(' | '));
  assert.ok(titles.includes(`${pillar} — our L2s under other initiatives`), titles.join(' | '));
  assert.ok(!titles.includes(host.name), 'no per-L1 detail slide for the host');
  const overviews = slides.filter((xml) => titleOf(xml).startsWith(`${pillar} — Initiatives`));
  assert.ok(overviews.some((xml) => xml.includes('Also delivering outside our initiatives')), 'overview band present');
  assert.ok(!overviews.some((xml) => xml.includes(`<a:t>${host.name}</a:t>`)), 'no overview card for the host');
  // Our roadmaps are per-L1 now; every one of them must be free of the host's
  // lane, so assert over all of them rather than over a single combined slide.
  const ourRoadmaps = slides.filter(
    (xml) =>
      titleOf(xml).endsWith(` — ${data.quarter}`) &&
      titleOf(xml) !== `${pillar} — ${data.quarter}: our L2s under other initiatives`
  );
  assert.ok(ourRoadmaps.length >= 1, titles.join(' | '));
  ourRoadmaps.forEach((xml) => {
    assert.ok(!xml.includes(host.name), `roadmap "${titleOf(xml)}" has no lane for the host`);
  });
  // A long host name is cut to one line in the band, never drawn over our L2s.
  const band = overviews.find((xml) => xml.includes('Also delivering outside our initiatives'));
  const eyebrow = [...band.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).find((t) => t.startsWith('PLATFORM RELIABILITY'));
  assert.ok(eyebrow && eyebrow.endsWith('…') && eyebrow.length < host.name.length, `eyebrow "${eyebrow}"`);
  slides.forEach((xml) => {
    for (const m of xml.matchAll(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/g)) {
      const [x, y, w, h] = m.slice(1).map((v) => Number(v) / EMU);
      assert.ok(x >= -1e-6 && y >= -1e-6 && x + w <= 13.34 && y + h <= 7.51, `shape ${x},${y} ${w}x${h} off "${titleOf(xml)}"`);
    }
  });
});

test('rendered: a host L2 dated after the quarter adds Later to the host roadmap only', { skip: renderSkip() }, () => {
  const { data, host } = fixtureWithHosts('separate');
  // Nothing of ours after the quarter; one host L2 GA next year.
  data.initiatives.forEach((i) => i.capabilities.forEach((c) => {
    ['eap', 'ga', 'beta', 'c0'].forEach((k) => {
      if (c.milestones && c.milestones[k] && c.milestones[k].date > '2026-12-31') c.milestones[k] = { date: null, display: '—', precision: null };
    });
  }));
  host.capabilities[0].milestones = { ...host.capabilities[0].milestones, ga: { date: '2027-03-01', display: 'Mar 1, 2027', precision: 'day' } };
  const slides = render(data);
  const hasLater = (title) => /<a:t>Later<\/a:t>/.test(slides.find((xml) => titleOf(xml) === title) || '');
  assert.strictEqual(hasLater(`${data.pillar} — ${data.quarter}`), false);
  assert.strictEqual(hasLater(lib.otherInitiativeTitles(data.pillar, data.quarter).roadmap), true);
});

test('rendered: inline layout draws the host L1 as one of ours, as before', { skip: renderSkip() }, () => {
  const { data, host } = fixtureWithHosts('inline');
  const titles = render(data).map(titleOf);
  assert.ok(titles.some((t) => t.startsWith(host.name)), 'the host keeps its own detail slide');
  assert.ok(!titles.some((t) => /under other initiatives/.test(t)));
});
