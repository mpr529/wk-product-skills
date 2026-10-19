// The two output variants: the full `proposed` deck and the trimmed `final` one.
//
// The unit tests run with nothing installed (generate-lib.js has no third-party
// requires). The render test generates BOTH decks from the live Sustainability
// fixture, enriched the way the other render tests enrich it — a host L1, inbound
// asks and an undated capability — so that every slide kind the final deck is
// supposed to drop actually exists in the proposed deck. Asserting a slide is
// absent is worthless if it was never emitted in the first place, so each
// absence assertion below is paired with the same title being present in the
// proposed deck.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));
const FIXTURE = path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json');

// --- planVariant ------------------------------------------------------------

test('planVariant defaults to proposed when unset', () => {
  assert.strictEqual(lib.planVariant(undefined), 'proposed');
  assert.strictEqual(lib.planVariant(null), 'proposed');
  assert.strictEqual(lib.DEFAULT_PLAN_VARIANT, 'proposed');
});

test('planVariant normalises case and surrounding whitespace', () => {
  for (const raw of ['proposed', 'Proposed', 'PROPOSED', '  proposed  ', '\tproposed\n']) {
    assert.strictEqual(lib.planVariant(raw), 'proposed', raw);
  }
  for (const raw of ['final', 'Final', 'FINAL', ' final ']) {
    assert.strictEqual(lib.planVariant(raw), 'final', raw);
  }
});

test('planVariant throws on anything else, naming the valid values', () => {
  // An empty value and a near-miss like 'finalized' are the two ways a caller
  // slips into the wrong deck quietly. Neither may fall back to a default, and
  // a prefix is not a match.
  const bad = ['', '   ', 'finalized', 'finalised', 'fin', 'f', 'propose', 'draft', 'committed', 'FINAL2', 0, 1, true, {}];
  for (const raw of bad) {
    assert.throws(
      () => lib.planVariant(raw),
      (err) => {
        assert.match(err.message, /PQP_VARIANT/);
        assert.match(err.message, /proposed/);
        assert.match(err.message, /final/);
        return true;
      },
      `expected ${JSON.stringify(String(raw))} to throw`
    );
  }
});

test('planVariant exposes exactly the two variants', () => {
  assert.deepStrictEqual(lib.PLAN_VARIANTS, ['proposed', 'final']);
});

// --- labels and filenames ---------------------------------------------------

test('both decks are labelled on the cover', () => {
  assert.strictEqual(lib.planVariantLabel(undefined), 'Proposed');
  assert.strictEqual(lib.planVariantLabel('final'), 'Final');
  assert.strictEqual(
    lib.coverTitle('Sustainability', undefined),
    'Sustainability Quarterly Plan — Proposed'
  );
  assert.strictEqual(
    lib.coverTitle('Sustainability', 'proposed'),
    'Sustainability Quarterly Plan — Proposed'
  );
  assert.strictEqual(
    lib.coverTitle('Sustainability', 'FINAL'),
    'Sustainability Quarterly Plan — Final'
  );
});

test('default filenames carry the variant and pair ungrouped with grouped', () => {
  assert.strictEqual(lib.defaultDeckFilename(undefined), 'pillar_plan_proposed.pptx');
  assert.strictEqual(lib.defaultDeckFilename('final'), 'pillar_plan_final.pptx');
  assert.strictEqual(lib.defaultGroupedFilename(undefined), 'pillar_plan_proposed_grouped.pptx');
  assert.strictEqual(lib.defaultGroupedFilename('final'), 'pillar_plan_final_grouped.pptx');
  for (const variant of lib.PLAN_VARIANTS) {
    assert.strictEqual(
      lib.defaultGroupedFilename(variant),
      lib.defaultDeckFilename(variant).replace(/\.pptx$/, '_grouped.pptx'),
      variant
    );
  }
});

test('filename and label helpers reject a bad variant rather than guessing', () => {
  assert.throws(() => lib.defaultDeckFilename('finalized'), /PQP_VARIANT/);
  assert.throws(() => lib.defaultGroupedFilename('finalized'), /PQP_VARIANT/);
  assert.throws(() => lib.coverTitle('Sustainability', 'finalized'), /PQP_VARIANT/);
  assert.throws(() => lib.deckSections('finalized'), /PQP_VARIANT/);
});

// --- deckSections -----------------------------------------------------------

test('deckSections keeps every plan slide in final and drops the review material', () => {
  const proposed = lib.deckSections('proposed');
  assert.ok(Object.values(proposed).every(Boolean), 'the proposed deck emits everything');

  const final = lib.deckSections('final');
  // Every plan-style slide survives: the pillar's own, the work outside its
  // initiatives, and the asks it supports.
  assert.deepStrictEqual(
    {
      cover: final.cover,
      overview: final.overview,
      plan: final.plan,
      hostPlan: final.hostPlan,
      askPlan: final.askPlan,
    },
    { cover: true, overview: true, plan: true, hostPlan: true, askPlan: true }
  );
  assert.deepStrictEqual(
    {
      datesNotSet: final.datesNotSet,
      detail: final.detail,
      hostedDetail: final.hostedDetail,
      dependencies: final.dependencies,
      coverage: final.coverage,
    },
    { datesNotSet: false, detail: false, hostedDetail: false, dependencies: false, coverage: false }
  );
  assert.deepStrictEqual(Object.keys(final), Object.keys(proposed));
});

// --- rendered decks ---------------------------------------------------------

function renderSkip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return false;
}

// The live fixture plus the three things it does not itself carry, so the
// proposed deck emits one of every slide kind.
function fullFixture() {
  const data = JSON.parse(fs.readFileSync(FIXTURE, 'utf8'));
  const host = data.initiatives[data.initiatives.length - 1];
  host.owned = false;
  data.other_initiatives = 'separate';
  // An undated capability on an owned L1 puts the Dates not set slide in the deck.
  const owned = data.initiatives.find((init) => init.owned !== false);
  owned.capabilities[0].milestones = {};
  // An inbound ask is ANOTHER pillar asking us: its L1/L2 are theirs, not ours
  // (splitOwnL2Asks drops a row whose L2 is one of our own).
  data.asks = {
    inbound: [
      {
        key: 'DPLT-1835',
        ask: 'Activity Service queries at scale',
        status: 'Committed',
        asking_pillar: 'Frameworks',
        l1_key: 'TPMO-1422',
        l1_name: 'Enterprise Grade Security and Authorization',
        l2_key: 'TPMO-94',
        l2_name: 'Enhanced Audit Logs',
        team: 'Data Platform',
        need_by: '2026-12-15',
        priority: 'High',
      },
    ],
    outbound: [],
  };
  return { data, host, owned };
}

const titleOf = (xml) => ((xml.match(/<a:t>([^<]*)<\/a:t>/) || [])[1] || '').replace(/&amp;/g, '&');

function render(data, env) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-variant-'));
  const dataPath = path.join(root, 'pillar_data.json');
  const out = path.join(root, 'deck.pptx');
  fs.writeFileSync(dataPath, JSON.stringify(data));
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PQP_DATA: dataPath,
      PQP_OUT: out,
      PQP_ASSETS_DIR: path.join(root, 'assets'),
      ...env,
    },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  const names = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  return names.map((name) =>
    titleOf(spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout)
  );
}

test('rendered: the final deck is the cover, the overview and every plan slide', { skip: renderSkip() }, () => {
  const { data, host, owned } = fullFixture();
  const pillar = data.pillar;
  const quarter = data.quarter;
  const other = lib.otherInitiativeTitles(pillar, quarter);
  const coverProposed = `${pillar} Quarterly Plan — Proposed`;
  const coverFinal = `${pillar} Quarterly Plan — Final`;
  // Everything the final deck keeps, and everything it drops. Per-L1 detail
  // slides are titled by L1 name, so they are listed separately.
  const kept = [coverProposed, `${pillar} — Initiatives`, `${pillar} — ${quarter}`, other.roadmap, `${pillar} — ${quarter}: supporting other pillars`];
  const dropped = ['Dates not set', other.detail, 'Cross-pillar dependencies', 'Coverage — what this deck leaves out'];
  const detailTitles = data.initiatives.filter((init) => init.owned !== false).map((init) => init.name);

  const proposed = render(data, {});
  const final = render(data, { PQP_VARIANT: 'final' });
  const show = (list) => list.map((t, i) => `${i + 1}. ${t}`).join(' | ');

  // The proposed deck must contain every slide kind, or the absence assertions
  // below would pass vacuously.
  for (const t of [...kept, ...dropped, ...detailTitles]) {
    assert.ok(proposed.includes(t), `proposed deck is missing "${t}": ${show(proposed)}`);
  }
  assert.ok(proposed.includes(owned.name), 'the owned L1 has a detail slide in proposed');
  assert.ok(!proposed.includes(host.name), 'the host L1 has no detail slide in either deck');

  // The final deck keeps the cover, the overview and every plan-style slide...
  for (const t of kept.slice(1)) {
    assert.ok(final.includes(t), `final deck is missing "${t}": ${show(final)}`);
  }
  assert.ok(final.includes(coverFinal), `final deck is missing "${coverFinal}": ${show(final)}`);
  assert.ok(!final.includes(coverProposed), 'the final cover is not labelled Proposed');

  // ...and nothing else: every title is one of those, or its `(cont.)` spill.
  const allowed = [coverFinal, ...kept.slice(1)];
  for (const t of final) {
    const base = t.replace(/ \(cont\.\)$/, '');
    assert.ok(allowed.includes(base), `unexpected slide "${t}" in the final deck: ${show(final)}`);
  }
  // ...and specifically none of the slides the trim drops, nor their spills.
  for (const t of [...dropped, ...detailTitles]) {
    assert.ok(!final.includes(t), `final deck still has "${t}": ${show(final)}`);
    assert.ok(!final.includes(`${t} (cont.)`), `final deck still has "${t} (cont.)": ${show(final)}`);
  }
  assert.ok(final.length < proposed.length, 'the final deck is a trim of the proposed one');
});

test('rendered: generate.js fails loud on an unrecognized PQP_VARIANT', { skip: renderSkip() }, () => {
  const { data } = fullFixture();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-variant-bad-'));
  const dataPath = path.join(root, 'pillar_data.json');
  fs.writeFileSync(dataPath, JSON.stringify(data));
  for (const bad of ['finalized', '']) {
    const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PQP_DATA: dataPath,
        PQP_OUT: path.join(root, 'deck.pptx'),
        PQP_ASSETS_DIR: path.join(root, 'assets'),
        PQP_VARIANT: bad,
      },
    });
    assert.notStrictEqual(run.status, 0, `PQP_VARIANT=${JSON.stringify(bad)} should fail`);
    assert.match(run.stderr, /PQP_VARIANT/);
    assert.match(run.stderr, /proposed/);
    assert.match(run.stderr, /final/);
    assert.ok(!fs.existsSync(path.join(root, 'deck.pptx')), 'no deck is written on a bad variant');
  }
});

test('group.js derives the same default filenames as generate.js', { skip: renderSkip() }, () => {
  const { data } = fullFixture();
  for (const variant of lib.PLAN_VARIANTS) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-variant-grp-'));
    const dataPath = path.join(root, 'pillar_data.json');
    fs.writeFileSync(dataPath, JSON.stringify(data));
    const env = {
      ...process.env,
      PQP_DATA: dataPath,
      PQP_ASSETS_DIR: path.join(root, 'assets'),
      PQP_VARIANT: variant,
    };
    // No PQP_OUT / PQP_GROUPED: both scripts must land on the same default name.
    const gen = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
      encoding: 'utf8',
      cwd: root,
      env,
    });
    assert.strictEqual(gen.status, 0, gen.stderr || gen.stdout);
    assert.ok(
      fs.existsSync(path.join(root, lib.defaultDeckFilename(variant))),
      `generate.js wrote ${lib.defaultDeckFilename(variant)}`
    );
    const grp = spawnSync('node', [path.join(skillDir, 'scripts', 'group.js')], {
      encoding: 'utf8',
      cwd: root,
      env,
    });
    assert.strictEqual(grp.status, 0, grp.stderr || grp.stdout);
    assert.ok(
      fs.existsSync(path.join(root, lib.defaultGroupedFilename(variant))),
      `group.js wrote ${lib.defaultGroupedFilename(variant)}: ${grp.stdout}`
    );
  }
});

test('group.js fails loud on an unrecognized PQP_VARIANT', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-variant-grpbad-'));
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'group.js')], {
    encoding: 'utf8',
    cwd: root,
    env: { ...process.env, PQP_VARIANT: 'finalized' },
  });
  assert.notStrictEqual(run.status, 0);
  assert.match(run.stderr, /PQP_VARIANT/);
  assert.match(run.stderr, /proposed/);
  assert.match(run.stderr, /final/);
});
