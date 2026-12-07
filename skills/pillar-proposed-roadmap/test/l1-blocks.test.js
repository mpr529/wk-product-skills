// The per-L1 three-slide block (overview, visuals placeholder, that L1's own
// roadmap) and the L2 bar hyperlinks.
//
// The rendered assertions matter more than usual here: the brief fields and the
// link are both things a unit test can confirm the helper computes while the
// slide still shows nothing, so each is also checked in the packed PPTX.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));
const EMU = 914400;

// ---------------------------------------------------------------------------
// Pure layout
// ---------------------------------------------------------------------------

test('l1BriefBlocks returns the requested fields, in request order, skipping absent ones', () => {
  const blocks = lib.l1BriefBlocks({
    brief: {
      partner_strategy: 'Partners',
      priorities: '1. One',
      north_star: 'Up 10%',
      rationale: '',
    },
  });
  assert.deepEqual(
    blocks.map((b) => b.label),
    ['Priorities', 'North Star Metric', 'Partner Strategy']
  );
  // Order is the user's, not the object's or the alphabet's.
  assert.deepEqual(lib.L1_BRIEF_FIELDS.map((f) => f.label), [
    'Priorities',
    'North Star Metric',
    'Rationale for Initiative',
    'Partner Strategy',
  ]);
});

test('a brief field holding only TBD is KEPT, not treated as absent', () => {
  // "TBD" is what the ticket says. Hiding it would hide the gap from the only
  // people who can close it; an empty or missing section is a different thing.
  const blocks = lib.l1BriefBlocks({ brief: { priorities: 'TBD', rationale: '   ' } });
  assert.deepEqual(blocks.map((b) => [b.label, b.text]), [['Priorities', 'TBD']]);
});

test('an initiative with no brief at all yields no blocks and does not throw', () => {
  assert.deepEqual(lib.l1BriefBlocks({}), []);
  assert.deepEqual(lib.l1BriefBlocks(undefined), []);
});

test('briefGrid fills left to right then down, and a lone last card spans full width', () => {
  const area = { x: 1, y: 2, w: 12, h: 4, gap: 0.2 };
  const four = lib.briefGrid(4, area);
  assert.equal(four.length, 4);
  assert.equal(four[0].y, four[1].y, 'first two share a row');
  assert.ok(four[2].y > four[0].y, 'third starts a new row');
  assert.ok(four[1].x > four[0].x, 'second is to the right of the first');
  four.forEach((b) => assert.ok(b.x >= area.x - 1e-9 && b.x + b.w <= area.x + area.w + 1e-9));

  const three = lib.briefGrid(3, area);
  assert.equal(three[2].w, area.w, 'a lone card in the last row spans the grid');
  assert.equal(three[0].w, three[1].w);
  assert.ok(three[0].w < area.w);

  assert.deepEqual(lib.briefGrid(0, area), []);
  const one = lib.briefGrid(1, area);
  assert.equal(one[0].w, area.w);
  assert.equal(one[0].h, area.h);
});

test('briefGrid FILLS its area — the last row ends at the bottom', () => {
  // Not just "does not overflow": a wrong row count still fits inside the area
  // while leaving half of it empty, which on the slide reads as cards floating
  // in a gap. Pin the bottom edge, so the rows are the rows the grid needs.
  const area = { x: 0.54, y: 1.41, w: 12.25, h: 4.5, gap: 0.18 };
  for (let n = 1; n <= 6; n += 1) {
    const boxes = lib.briefGrid(n, area);
    const bottom = Math.max(...boxes.map((b) => b.y + b.h));
    assert.ok(
      Math.abs(bottom - (area.y + area.h)) < 1e-9,
      `${n} cards end at ${bottom.toFixed(3)}", area ends at ${(area.y + area.h).toFixed(3)}"`
    );
    assert.equal(boxes.length, n);
  }
});

test('briefGrid never overflows the area it is given', () => {
  const area = { x: 0.54, y: 1.41, w: 12.25, h: 4.5 };
  for (let n = 1; n <= 8; n += 1) {
    lib.briefGrid(n, area).forEach((b) => {
      assert.ok(b.y + b.h <= area.y + area.h + 1e-9, `card ${n} runs past the bottom`);
      assert.ok(b.x + b.w <= area.x + area.w + 1e-9, `card ${n} runs past the right`);
    });
  }
});

test('firstLinkIn prefers a wiki link, falls back to a bare URL, else null', () => {
  assert.deepEqual(lib.firstLinkIn('see [Carbon demo|https://x.test/a] please'), {
    label: 'Carbon demo',
    url: 'https://x.test/a',
  });
  assert.deepEqual(lib.firstLinkIn('https://bare.test/b'), {
    label: 'https://bare.test/b',
    url: 'https://bare.test/b',
  });
  assert.equal(lib.firstLinkIn('TBD'), null);
  assert.equal(lib.firstLinkIn(''), null);
  assert.equal(lib.firstLinkIn(undefined), null);
});

// ---------------------------------------------------------------------------
// Rendered
// ---------------------------------------------------------------------------

function renderSkip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return false;
}

const DEMO_URL = 'https://drive.test/vision-demo';

function fixture() {
  return {
    pillar: 'Intelligence',
    quarter: '2027 Q1',
    months: ['Jan', 'Feb', 'Mar'],
    generated: '2027-01-01',
    initiatives: [
      {
        key: 'TPMO-1',
        url: 'https://jira.atl.workiva.net/browse/TPMO-1',
        name: 'Agent Platform',
        status: 'In Progress',
        color: 0,
        vision: 'One sentence of vision.',
        brief: {
          priorities: '1. Ship the thing\n2. Ship the other thing',
          north_star: 'Adoption up 10% by the end of the quarter.',
          rationale: 'Because the market moved.',
          partner_strategy: 'TBD',
          demo: `[Vision demo|${DEMO_URL}]`,
        },
        capabilities: [
          {
            key: 'TPMO-11',
            url: 'https://jira.atl.workiva.net/browse/TPMO-11',
            name: 'Linked capability',
            status: 'In Progress',
            scope: 'Scope.',
            milestones: { ga: { date: '2027-02-15', display: 'Feb 15', precision: 'day' } },
          },
        ],
      },
    ],
    excluded: {},
    warnings: [],
  };
}

function render(data) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-l1-'));
  const file = path.join(root, 'data.json');
  fs.writeFileSync(file, JSON.stringify(data));
  const out = path.join(root, 'deck.pptx');
  const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
    encoding: 'utf8',
    env: { ...process.env, PQP_DATA: file, PQP_OUT: out, PQP_ASSETS_DIR: path.join(root, 'assets') },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  const names = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  return names.map((name) => ({
    name,
    xml: spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout,
    rels: spawnSync('unzip', ['-p', out, name.replace('slides/', 'slides/_rels/') + '.rels'], {
      encoding: 'utf8',
    }).stdout,
  }));
}

// generate.js then group.js, i.e. the deck as it is actually delivered.
function renderGrouped2() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-l1g-'));
  const file = path.join(root, 'data.json');
  fs.writeFileSync(file, JSON.stringify(fixture()));
  const out = path.join(root, 'deck.pptx');
  const grouped = path.join(root, 'grouped.pptx');
  const env = { ...process.env, PQP_DATA: file, PQP_OUT: out, PQP_ASSETS_DIR: path.join(root, 'assets') };
  let run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], { encoding: 'utf8', env });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  run = spawnSync('node', [path.join(skillDir, 'scripts', 'group.js')], {
    encoding: 'utf8',
    env: { ...env, PQP_GROUPED: grouped },
  });
  assert.strictEqual(run.status, 0, run.stderr || run.stdout);
  const names = spawnSync('unzip', ['-Z1', grouped], { encoding: 'utf8' })
    .stdout.split('\n')
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  return names.map((name) => ({
    name,
    xml: spawnSync('unzip', ['-p', grouped, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout,
    rels: spawnSync('unzip', ['-p', grouped, name.replace('slides/', 'slides/_rels/') + '.rels'], {
      encoding: 'utf8',
    }).stdout,
  }));
}

const titleOf = (xml) => {
  const m = /<a:t>([^<]*)<\/a:t>/.exec(xml);
  return m ? m[1] : '';
};

test('each L1 gets Overview, Visuals and its own roadmap, in that order', { skip: renderSkip() }, () => {
  const slides = render(fixture());
  const titles = slides.map((s) => titleOf(s.xml));
  const overview = titles.indexOf('Agent Platform — Overview');
  const visuals = titles.indexOf('Agent Platform — Visuals');
  const roadmap = titles.indexOf('Agent Platform — 2027 Q1');
  assert.ok(overview > 0, titles.join(' | '));
  assert.equal(visuals, overview + 1, 'visuals follows the overview');
  assert.equal(roadmap, visuals + 1, 'the roadmap follows the visuals');
  // The combined all-pillar roadmap is gone, replaced by the per-L1 ones.
  assert.ok(!titles.includes('Intelligence — 2027 Q1'), titles.join(' | '));
  // The block sits after the initiatives slide, which stays slide 2.
  assert.ok(titles.indexOf('Intelligence — Initiatives') < overview);
});

test('the head row never overlaps: title, key and status chip are side by side', { skip: renderSkip() }, () => {
  // The status chip sizes itself to its text, so a fixed gutter for the key put
  // "In Progress" straight over "TPMO-29" on the rendered slide.
  const slides = render(fixture());
  ['Agent Platform — Overview', 'Agent Platform — Visuals'].forEach((title) => {
    const xml = slides.find((s) => titleOf(s.xml) === title).xml;
    const boxes = [...xml.matchAll(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/g)]
      .map((m) => m.slice(1).map((v) => Number(v) / EMU))
      .filter(([, y]) => Math.abs(y - 0.54) < 0.2)
      .sort((a, b) => a[0] - b[0]);
    assert.ok(boxes.length >= 3, `${title}: expected title, key and chip in the head row`);
    for (let i = 1; i < boxes.length; i += 1) {
      const prevRight = boxes[i - 1][0] + boxes[i - 1][2];
      // The chip's shape and its label share a box, so equal x is fine; what is
      // not fine is one box STARTING inside a narrower earlier one.
      assert.ok(
        boxes[i][0] >= prevRight - 1e-6 || boxes[i][0] === boxes[i - 1][0],
        `${title}: box at ${boxes[i][0].toFixed(2)}" overlaps one ending at ${prevRight.toFixed(2)}"`
      );
    }
  });
});

test('the overview slide carries Vision and every brief field present', { skip: renderSkip() }, () => {
  const slides = render(fixture());
  const slide = slides.find((s) => titleOf(s.xml) === 'Agent Platform — Overview');
  const text = [...slide.xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]);
  ['VISION', 'PRIORITIES', 'NORTH STAR METRIC', 'RATIONALE FOR INITIATIVE', 'PARTNER STRATEGY'].forEach(
    (label) => assert.ok(text.includes(label), `${label} block missing: ${text.join(' | ')}`)
  );
  assert.ok(slide.xml.includes('One sentence of vision.'));
  assert.ok(slide.xml.includes('Adoption up 10% by the end of the quarter.'));
  assert.ok(slide.xml.includes('TBD'), 'a TBD field is shown, not hidden');
});

test('an L1 missing brief fields drops those blocks and still renders', { skip: renderSkip() }, () => {
  const data = fixture();
  data.initiatives[0].brief = { priorities: 'Only this one' };
  const slides = render(data);
  const slide = slides.find((s) => titleOf(s.xml) === 'Agent Platform — Overview');
  const text = [...slide.xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]);
  assert.ok(text.includes('PRIORITIES'));
  ['NORTH STAR METRIC', 'RATIONALE FOR INITIATIVE', 'PARTNER STRATEGY'].forEach((label) =>
    assert.ok(!text.includes(label), `${label} must be left off, not drawn empty`)
  );
});

test('the visuals slide is a placeholder and links the Vision Demo', { skip: renderSkip() }, () => {
  const slides = render(fixture());
  const slide = slides.find((s) => titleOf(s.xml) === 'Agent Platform — Visuals');
  assert.ok(slide.xml.includes('Drop a screenshot, short demo or clickthrough here.'));
  assert.ok(slide.rels.includes(DEMO_URL), 'the demo link must reach the slide relationships');
  assert.ok(slide.xml.includes('VISION DEMO'));
});

test('no Vision Demo leaves the placeholder without a chip', { skip: renderSkip() }, () => {
  const data = fixture();
  data.initiatives[0].brief.demo = 'TBD';
  const slides = render(data);
  const slide = slides.find((s) => titleOf(s.xml) === 'Agent Platform — Visuals');
  assert.ok(slide.xml.includes('Drop a screenshot, short demo or clickthrough here.'));
  assert.ok(!slide.xml.includes('VISION DEMO'), 'no chip when there is no link');
});

// ---------------------------------------------------------------------------
// Bar-label links, unstyled. These assert on the GROUPED deck, because that is
// the file that gets uploaded -- and on the run-level markup, because Google
// Slides decides a run is a link from the markup, not from its colour.
// ---------------------------------------------------------------------------

test('stripRunLinkFromShape removes a PAIRED run link, not just a self-closing one', () => {
  // The run-level a:hlinkClick wraps an a:extLst (Microsoft's hlinkClr hint), so
  // it is a paired element. A self-closing-only pattern matches nothing and the
  // blue links ship -- which is exactly what happened.
  const paired =
    '<p:sp><p:nvSpPr><p:cNvPr id="23" name="IT_0"><a:hlinkClick r:id="rId1" tooltip="T-1"/></p:cNvPr>' +
    '<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr/><p:txBody><a:p><a:r>' +
    '<a:rPr lang="en-US" sz="1000" u="none" dirty="0"><a:solidFill><a:srgbClr val="333333"/></a:solidFill>' +
    '<a:hlinkClick r:id="rId1" tooltip="T-1" history="1"><a:extLst><a:ext uri="{A12FA001}">' +
    '<ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing" val="tx"/>' +
    '</a:ext></a:extLst></a:hlinkClick></a:rPr><a:t>Label</a:t></a:r></a:p></p:txBody></p:sp>';
  const out = lib.stripRunLinkFromShape(paired);
  const body = out.slice(out.indexOf('<p:txBody>'));
  assert.ok(!body.includes('hlinkClick'), 'the run link must be gone');
  assert.ok(!body.includes('hlinkClr'), 'its extension goes with it');
  assert.ok(!out.includes('u="none"'), 'u="none" was only there for the run link');
  // The shape keeps the link, so the bar is still clickable.
  assert.ok(out.slice(0, out.indexOf('<p:txBody>')).includes('<a:hlinkClick r:id="rId1"'));
  assert.ok(out.includes('<a:t>Label</a:t>'), 'the label text survives');
  assert.ok(out.includes('srgbClr val="333333"'), 'the label keeps its colour');
});

test('stripRunLinkFromShape refuses to strip when the SHAPE has no link', () => {
  // Then the run is the only thing making the bar clickable: stripping it would
  // turn the link into plain text rather than into an unstyled link.
  const runOnly =
    '<p:sp><p:nvSpPr><p:cNvPr id="23" name="IT_0"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr/>' +
    '<p:txBody><a:p><a:r><a:rPr lang="en-US"><a:hlinkClick r:id="rId1"/></a:rPr>' +
    '<a:t>Label</a:t></a:r></a:p></p:txBody></p:sp>';
  assert.equal(lib.stripRunLinkFromShape(runOnly), runOnly);
});

test('stripRunLinkFromShape leaves every shape that is not a plan item alone', () => {
  // An initiative key, an ask row's ticket and a detail card's chip are SUPPOSED
  // to look like links.
  const other =
    '<p:sp><p:nvSpPr><p:cNvPr id="9" name="Shape 3"><a:hlinkClick r:id="rId1"/></p:cNvPr>' +
    '<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr/><p:txBody><a:p><a:r>' +
    '<a:rPr lang="en-US"><a:hlinkClick r:id="rId1"/></a:rPr><a:t>TPMO-29</a:t></a:r></a:p></p:txBody></p:sp>';
  assert.equal(lib.stripRunLinkFromShape(other), other);
  assert.equal(lib.isPlanItemShape(other), false);
  assert.equal(lib.isPlanItemShape('<p:cNvPr id="1" name="IT_12"/>'), true);
  assert.equal(lib.isPlanItemShape('<p:cNvPr id="1" name="IT_12x"/>'), false);
  assert.equal(lib.isPlanItemShape(''), false);
});

test('every L2 bar label links its ticket WITHOUT link styling', { skip: renderSkip() }, () => {
  // Asserted on the GROUPED deck: that is the file that is uploaded, and the
  // run-level link only comes off in group.js. Asserting on generate.js's output
  // is what let the blue links ship.
  const slides = renderGrouped2();
  const slide = slides.find((s) => titleOf(s.xml) === 'Agent Platform — 2027 Q1');
  assert.ok(
    slide.rels.includes('https://jira.atl.workiva.net/browse/TPMO-11'),
    'the L2 ticket must still be a slide relationship — the bar stays clickable'
  );
  // The link lives on the SHAPE, which no reader restyles.
  assert.ok(
    /<p:cNvPr[^>]*name="IT_\d+"[^>]*>\s*<a:hlinkClick/.test(slide.xml),
    'the bar shape must carry the link'
  );
  // And NOT on any run, which is the only thing Google Slides looks at before
  // repainting text in its hyperlink blue.
  const linkedRuns = [...slide.xml.matchAll(/<a:r>[\s\S]*?<\/a:r>/g)]
    .map((m) => m[0])
    .filter((run) => run.includes('hlinkClick'));
  assert.equal(linkedRuns.length, 0, 'no bar label run may carry a hyperlink');
  assert.ok(slide.xml.includes('<a:t>Linked capability</a:t>'), 'the label text survives');
  assert.ok(!slide.xml.includes('hlinkClr'), 'the hyperlink-colour extension goes too');
});
