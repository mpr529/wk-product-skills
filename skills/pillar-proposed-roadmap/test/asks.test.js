// Cross-pillar asks: lane, column, grouping, layout and coverage rules
// (generate-lib.js), plus a rendered check that the asks slides stay on the slide.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));

const BOUNDS = lib.quarterBounds('2026 Q4');

function ask(overrides) {
  return Object.assign(
    {
      key: 'DPLT-1835',
      ask: 'Activity Service queries at scale',
      status: 'In Discussion',
      asking_pillar: 'Frameworks',
      l1_key: 'TPMO-1422',
      l1_name: 'Enterprise Grade Security and Authorization',
      l2_key: 'TPMO-94',
      l2_name: 'Enhanced Audit Logs',
      team: 'Data Platform',
      need_by: '2026-12-15',
      priority: 'High',
    },
    overrides
  );
}

function lanesFor(asks) {
  return lib.askLanes(asks, lib.askColumns(asks, BOUNDS), BOUNDS);
}

test('askLanes: one lane per asking L1, carrying its pillar; one bar per asking L2', () => {
  const lanes = lanesFor([
    ask({ key: 'DPLT-2239', asking_pillar: 'Sustainability', l1_key: 'TPMO-212', l1_name: 'Unified and Competitive Carbon', l2_key: 'TPMO-739', l2_name: 'NextGen Carbon Phase 2' }),
    ask({ key: 'DPLT-1835' }),
    ask({ key: 'DPLT-2070' }),
    ask({ key: 'ESG-16175', l2_key: 'TPMO-404', l2_name: 'Security Encapsulation Adoption', status: 'Committed' }),
  ]);
  assert.deepStrictEqual(
    lanes.map((lane) => [lane.eyebrow, lane.name, lane.items.length]),
    [
      ['Sustainability', 'Unified and Competitive Carbon', 1],
      ['Frameworks', 'Enterprise Grade Security and Authorization', 2],
    ]
  );
});

test('askLanes: a bar reads like a plan bar, the L2 key and name', () => {
  const [lane] = lanesFor([ask()]);
  assert.strictEqual(lane.items[0].label, 'TPMO-94 Enhanced Audit Logs');
});

test('askLanes: the badge counts distinct L3 tickets', () => {
  const [lane] = lanesFor([ask({ key: 'A-1' }), ask({ key: 'A-2' }), ask({ key: 'A-2' })]);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 2, kind: '2 L3' }]);
});

test('askLanes: asks with no L3 ticket are never counted as one', () => {
  // A sheet row with no Dependency Ticket, or a cell that is not one key, is not an L3.
  const none = lanesFor([ask({ key: null, row: 11 }), ask({ key: null, ticket_raw: 'A-1, A-2', row: 12 })]);
  assert.deepStrictEqual(none[0].items[0].milestones, [{ month: 2, kind: 'No L3' }]);
  const mixed = lanesFor([ask({ key: 'A-1' }), ask({ key: null, row: 14 })]);
  assert.deepStrictEqual(mixed[0].items[0].milestones, [{ month: 2, kind: '1 L3' }]);
  assert.strictEqual(lib.askTicketCount([ask({ key: 'A-1' }), ask({ key: 'A-1' }), ask({ key: null })]), 1);
});

test('askLanes: a spanning bar with no L3 is badged No L3 and names the date problem', () => {
  const undated = lanesFor([ask({ key: null, need_by: null, row: 11 })]);
  assert.strictEqual(undated[0].items[0].spanAll, true);
  assert.strictEqual(undated[0].items[0].label, 'TPMO-94 Enhanced Audit Logs · no need-by date');
  assert.deepStrictEqual(undated[0].items[0].milestones, [{ month: 0, kind: 'No L3' }]);
  const late = lanesFor([ask({ key: null, need_by: '2026-08-01', row: 12 })]);
  assert.strictEqual(late[0].items[0].label, 'TPMO-94 Enhanced Audit Logs · need-by before the quarter');
  assert.deepStrictEqual(late[0].items[0].milestones, [{ month: 0, kind: 'No L3' }]);
});

test('askLanes: a spanning bar with L3s keeps TBD or Late and names the count', () => {
  const undated = lanesFor([ask({ key: 'A-1', need_by: null }), ask({ key: null, need_by: null, row: 9 })]);
  assert.strictEqual(undated[0].items[0].label, 'TPMO-94 Enhanced Audit Logs · 1 L3');
  assert.deepStrictEqual(undated[0].items[0].milestones, [{ month: 0, kind: 'TBD' }]);
  const late = lanesFor([ask({ key: 'A-1', need_by: '2026-08-01' }), ask({ key: 'A-2', need_by: '2026-07-01' })]);
  assert.strictEqual(late[0].items[0].label, 'TPMO-94 Enhanced Audit Logs · 2 L3');
  assert.deepStrictEqual(late[0].items[0].milestones, [{ month: 0, kind: 'Late' }]);
});

test('askLanes: the bar sits in the month of the latest need-by', () => {
  const [lane] = lanesFor([ask({ key: 'A-1', need_by: '2026-10-05' }), ask({ key: 'A-2', need_by: '2026-11-20' })]);
  assert.strictEqual(lane.items[0].deliveryMonth, 1);
});

test('askLanes: any Committed ask makes the bar Committed', () => {
  const [lane] = lanesFor([ask({ key: 'A-1' }), ask({ key: 'A-2', status: 'Committed' })]);
  assert.strictEqual(lane.items[0].status, 'Committed');
});

test('askLanes: asks that are not a planned status are not drawn', () => {
  assert.deepStrictEqual(
    lanesFor([
      ask({ status: 'New' }),
      ask({ status: 'Declined' }),
      ask({ status: 'Needs Scoping' }),
      ask({ status: 'Deferred' }),
      ask({ status: 'Flagged' }),
      ask({ status: 'Completed' }),
      ask({ status: 'Not Committed' }),
    ]),
    []
  );
});

test('askLanes: a Previously Committed ask IS drawn', () => {
  // Work the pillar already agreed to and is re-confirming this cycle. It is a
  // commitment, so it belongs on the plan; parse_asks.py used to drop the row
  // as an unknown status and it never reached the slide at all.
  const [lane] = lanesFor([ask({ key: 'A-1', status: 'Previously Committed' })]);
  assert.strictEqual(lane.items.length, 1);
  // And it takes the Committed stripe, not the "in discussion" one: it is a
  // commitment, and the legend has no third colour.
  assert.strictEqual(lane.items[0].status, 'Committed');
});

test('askLanes: Previously Committed beside In Discussion still reads Committed', () => {
  const [lane] = lanesFor([
    ask({ key: 'A-1', status: 'In Discussion' }),
    ask({ key: 'A-2', status: 'Previously Committed' }),
  ]);
  assert.strictEqual(lane.items[0].status, 'Committed');
});

test('askLanes: no need-by spans every column, badged TBD', () => {
  const [lane] = lanesFor([ask({ need_by: null })]);
  assert.strictEqual(lane.items[0].spanAll, true);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 0, kind: 'TBD' }]);
});

test('askLanes: a need-by before the quarter spans badged Late, not TBD', () => {
  const [lane] = lanesFor([ask({ need_by: '2026-08-01' })]);
  assert.strictEqual(lane.items[0].spanAll, true);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 0, kind: 'Late' }]);
});

test('askColumns: Later only when an ask is needed after the quarter', () => {
  assert.deepStrictEqual(lib.askColumns([ask()], BOUNDS).labels, ['Oct', 'Nov', 'Dec']);
  const later = [ask({ need_by: '2027-02-01' })];
  assert.deepStrictEqual(lib.askColumns(later, BOUNDS).labels, ['Oct', 'Nov', 'Dec', 'Later']);
  const [lane] = lanesFor(later);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 3, kind: '1 L3' }]);
});

test('askColumns: a New ask needed after the quarter does not add a Later column', () => {
  assert.deepStrictEqual(lib.askColumns([ask({ status: 'New', need_by: '2027-02-01' })], BOUNDS).labels, ['Oct', 'Nov', 'Dec']);
});

test('askPillars: planned asking pillars in first-seen order', () => {
  assert.deepStrictEqual(
    lib.askPillars([ask({ asking_pillar: 'B' }), ask({ asking_pillar: 'A', status: 'New' }), ask({ asking_pillar: 'C' }), ask({ asking_pillar: 'B' })]),
    ['B', 'C']
  );
});

test('askDateLabel: need-by and Jira due are never conflated', () => {
  assert.strictEqual(lib.askDateLabel(ask({ need_by: '2026-12-15', jira_due: '2026-10-30' })), 'need-by Dec 15');
  assert.strictEqual(lib.askDateLabel(ask({ need_by: null, jira_due: '2026-10-30' })), 'Jira due Oct 30');
  assert.strictEqual(lib.askDateLabel(ask({ need_by: null })), 'no need-by');
});

test('dependencySections: deliver cards per asking L2, need cards per pillar asked', () => {
  const sections = lib.dependencySections({
    inbound: [ask({ key: 'A-1' }), ask({ key: 'A-2', status: 'New' }), ask({ key: 'A-3' })],
    outbound: [ask({ key: 'INFSYS-2867', dependent_pillar: 'Platform Operations', team: 'Infrastructure Systems', l2_key: 'TPMO-1401', ask: 'Ironcore upgrade', need_by: null, jira_due: '2026-10-30' })],
  });
  assert.deepStrictEqual(sections.map((s) => [s.heading, s.count, s.cards.length]), [
    ['We deliver for other pillars', 2, 1],
    ['We need from other pillars', 1, 1],
  ]);
  const deliver = sections[0].cards[0];
  assert.strictEqual(deliver.pillar, 'Frameworks');
  assert.strictEqual(deliver.title, 'TPMO-94 Enhanced Audit Logs');
  assert.deepStrictEqual(Object.keys(deliver.rows[0]).sort(), ['date', 'key', 'status', 'team', 'text', 'url']);
  const need = sections[1].cards[0];
  assert.strictEqual(need.pillar, 'Platform Operations');
  assert.strictEqual(need.rows[0].text, 'For TPMO-1401: Ironcore upgrade');
  assert.strictEqual(need.rows[0].date, 'Jira due Oct 30');
});

test('planDependencyPages: everything fits above bottom, spilling onto more pages', () => {
  const many = Array.from({ length: 30 }, (_, i) => ask({ key: `A-${i}`, l2_key: `TPMO-${i % 4}` }));
  const pages = lib.planDependencyPages(lib.dependencySections({ inbound: many, outbound: [] }), { top: 1.25, bottom: 6.72 });
  assert.ok(pages.length > 1);
  const rows = pages.flat().filter((it) => it.kind === 'card').reduce((n, c) => n + c.rows.length, 0);
  assert.strictEqual(rows, 30);
  pages.flat().forEach((it) => {
    assert.ok(it.y >= 1.25 - 1e-9 && it.y + it.h <= 6.72 + 1e-9, JSON.stringify({ kind: it.kind, y: it.y, h: it.h }));
  });
  // A page that starts mid-section repeats the heading, marked as continued.
  assert.ok(pages.slice(1).every((page) => page[0].kind === 'heading' && page[0].cont));
});

test('planDependencyPages: a split card repeats its title, marked as continued', () => {
  const many = Array.from({ length: 30 }, (_, i) => ask({ key: `A-${i}` }));
  const cards = lib
    .planDependencyPages(lib.dependencySections({ inbound: many }), { top: 1.25, bottom: 6.72 })
    .flat()
    .filter((it) => it.kind === 'card');
  assert.ok(cards.length > 1);
  assert.strictEqual(cards[0].cont, false);
  assert.ok(cards.slice(1).every((c) => c.cont && c.title === cards[0].title));
});

test('splitOwnL2Asks: an ask on one of our own L2s is not cross-pillar work', () => {
  const asks = {
    inbound: [ask({ key: 'A-1', l2_key: 'TPMO-33', asking_pillar: 'Financial Reporting' }), ask({ key: 'A-2' })],
    outbound: [ask({ key: 'B-1' })],
  };
  const split = lib.splitOwnL2Asks(asks, new Set(['TPMO-33', 'TPMO-562']));
  assert.deepStrictEqual(split.inbound.map((a) => a.key), ['A-2']);
  assert.deepStrictEqual(split.own_l2.map((a) => a.key), ['A-1']);
  assert.deepStrictEqual(split.outbound.map((a) => a.key), ['B-1']);
  const lines = lib.askCoverageBlocks(split, BOUNDS).find((b) => b.heading.startsWith('Asks on our own L2s')).lines;
  assert.deepStrictEqual(lines, ['A-1 — Financial Reporting on TPMO-33 · Activity Service queries at scale · In Discussion']);
  // An own-L2 ask is never flagged at risk: it is not on the asks slides at all.
  const risk = lib.askCoverageBlocks(split, BOUNDS).find((b) => b.heading === 'Asks at risk').lines;
  assert.ok(risk.every((line) => !line.startsWith('A-1')));
});

test('splitOwnL2Asks: no own-L2 block when nothing matches', () => {
  const split = lib.splitOwnL2Asks({ inbound: [ask()] }, new Set(['TPMO-1']));
  assert.ok(!lib.askCoverageBlocks(split, BOUNDS).some((b) => b.heading.startsWith('Asks on our own L2s')));
});

function block(blocks, heading) {
  return blocks.find((b) => b.heading.startsWith(heading)).lines;
}

test('askCoverageBlocks: every unplanned ask is reported with its status', () => {
  const blocks = lib.askCoverageBlocks({ inbound: [ask({ key: 'DPS-341', status: 'New' }), ask({ key: null, row: 9, status: 'Declined' })] }, BOUNDS);
  const lines = block(blocks, 'Asks on us not on the plan');
  assert.strictEqual(lines.length, 2);
  assert.match(lines[0], /^DPS-341 — .* · New · /);
  assert.match(lines[1], /^row 9 — .* · Declined · /);
});

test('askCoverageBlocks: Committed but not started in Jira is at risk (by status category)', () => {
  const blocks = lib.askCoverageBlocks({ inbound: [ask({ status: 'Committed', jira_status: 'Backlog-ish', jira_category: 'new', assignee: 'Meg Louw' })] }, BOUNDS);
  assert.deepStrictEqual(block(blocks, 'Asks at risk'), ['DPLT-1835 — Committed in the asks list, but Backlog-ish in Jira']);
});

test('askCoverageBlocks: a planned ask with no ticket, or a passed need-by, is at risk', () => {
  const blocks = lib.askCoverageBlocks({
    inbound: [ask({ key: null, row: 4, status: 'Committed' }), ask({ key: 'A-1', need_by: '2026-08-01' })],
  }, BOUNDS);
  const lines = block(blocks, 'Asks at risk');
  assert.match(lines[0], /^row 4 — Committed, but no Dependency Ticket/);
  assert.match(lines[1], /^A-1 — In Discussion, need-by Aug 1 is before this quarter/);
});

test('askCoverageBlocks: no assignee is at risk only when Jira was looked up', () => {
  const looked = lib.askCoverageBlocks({ inbound: [ask({ jira_status: 'In Progress', assignee: null })] }, BOUNDS);
  assert.strictEqual(block(looked, 'Asks at risk').length, 1);
  const notLooked = lib.askCoverageBlocks({ inbound: [ask()] }, BOUNDS);
  assert.deepStrictEqual(block(notLooked, 'Asks at risk'), []);
});

test('askCoverageBlocks: our asks of others name the date source and what they are for', () => {
  const blocks = lib.askCoverageBlocks({
    outbound: [ask({ key: 'INFSYS-2867', ask: 'Ironcore upgrade', team: 'Infrastructure Systems', dependent_pillar: 'Platform Operations', l2_key: 'TPMO-1401', l2_name: 'BDH: Source Expansion', need_by: null, jira_status: 'In Progress', jira_due: '2026-10-30', assignee: null })],
  }, BOUNDS);
  assert.deepStrictEqual(block(blocks, 'Our asks of other pillars'), [
    'INFSYS-2867 — Ironcore upgrade · Infrastructure Systems (Platform Operations) · In Discussion · Jira In Progress, unassigned · Jira due Oct 30 · for TPMO-1401 BDH: Source Expansion',
  ]);
});

test('askCoverageBlocks: no asks block at all when data has none', () => {
  assert.deepStrictEqual(lib.askCoverageBlocks(undefined, BOUNDS), []);
});

test('askNotStarted: falls back to the status name when there is no category', () => {
  assert.strictEqual(lib.askNotStarted(ask({ jira_status: 'Prioritized To Do' })), true);
  assert.strictEqual(lib.askNotStarted(ask({ jira_status: 'In Progress' })), false);
  assert.strictEqual(lib.askNotStarted(ask({ jira_status: 'Open', jira_category: 'indeterminate' })), false);
});

test('askCoverageBlocks: blank cells never print "null" or "undefined"', () => {
  const sparse = { key: null, row: 7, status: '(no status)', asking_pillar: 'X' };
  const blocks = lib.askCoverageBlocks(
    { inbound: [sparse, { ...sparse, status: 'Committed' }], outbound: [{ key: 'A-1', status: 'New' }] },
    BOUNDS
  );
  blocks.forEach((b) => b.lines.forEach((line) => assert.doesNotMatch(line, /null|undefined|  ·|· ·/, line)));
});

test('askLanes / askGroups: a blank L1 or L2 gets a visible placeholder', () => {
  const blank = ask({ l1_key: null, l1_name: null, l2_key: null, l2_name: null });
  const [lane] = lanesFor([blank]);
  assert.strictEqual(lane.items[0].label, '(no L2 in sheet)');
  assert.strictEqual(lib.askGroups([blank])[0].title, '(no L2 in sheet)');
  const [noPillar] = lanesFor([ask({ l1_key: null, l1_name: null, asking_pillar: null })]);
  assert.strictEqual(noPillar.name, '(no L1 in sheet)');
});

test('planDependencyPages: throws rather than loop when no row can fit', () => {
  const sections = lib.dependencySections({ inbound: [ask()] });
  assert.throws(() => lib.planDependencyPages(sections, { top: 1, bottom: 1.5 }), /cannot hold a single row/);
});

// ---------- rendered: the asks slides stay on the slide ----------

const EMU = 914400;
const SLIDE_W = 13.33;
const SLIDE_H = 7.5;

function renderSkip() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  return false;
}

test('rendered: asks slides paginate and every shape stays on the slide', { skip: renderSkip() }, () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json'), 'utf8'));
  const long = 'Lands both tabular and PDF pre-verified data ahead of user actions to create a verified fact, end to end';
  const pillars = ['Sustainability', 'Frameworks', 'Financial Reporting', 'AI & Automation', 'Growth'];
  data.asks = {
    inbound: Array.from({ length: 15 }, (_, i) =>
      ask({
        key: `DPLT-${100 + i}`,
        ask: long,
        team: 'Environmental, Social, and Governance Engineering',
        asking_pillar: pillars[i % pillars.length],
        l1_key: `TPMO-${i % 5}`,
        l1_name: `Initiative ${i % 5}`,
        l2_key: `TPMO-${50 + (i % 7)}`,
        l2_name: 'A capability with a long name that has to fit its bar',
        status: i % 3 ? 'Committed' : 'In Discussion',
        need_by: [null, '2026-08-01', '2026-10-15', '2026-12-31', '2027-03-01'][i % 5],
      })
    ),
    // A row parse_asks.py would skip, still rendered safely if it slips through.
    // (Appended below: asking_pillar blank, no L1/L2.)
    outbound: Array.from({ length: 3 }, (_, i) =>
      ask({ key: `INFSYS-${i}`, ask: long, team: 'Infrastructure Systems', dependent_pillar: 'Platform Operations', l2_key: 'TPMO-1401' })
    ),
  };
  data.asks.inbound.push(ask({ key: 'DPLT-999', asking_pillar: '', l1_key: null, l1_name: null, l2_key: null, l2_name: null }));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-asks-'));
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
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const slides = names.map((name) => spawnSync('unzip', ['-p', out, name], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout);
  const titleOf = (xml) => (xml.match(/<a:t>([^<]*)<\/a:t>/) || [])[1] || '';
  const askSlides = slides.filter((xml) => /Cross-pillar dependencies|supporting other pillars/.test(titleOf(xml)));

  assert.ok(askSlides.some((xml) => titleOf(xml) === 'Cross-pillar dependencies (cont.)'), 'dependencies spill onto (cont.)');
  assert.ok(askSlides.some((xml) => /supporting other pillars/.test(titleOf(xml))), 'asks plan slide present');
  const planXml = askSlides.find((xml) => /supporting other pillars/.test(titleOf(xml)));
  const eyeAt = planXml.indexOf('name="PILL_EYE_');
  assert.ok(eyeAt !== -1, 'ask lane eyebrow opens the asking L1');
  const eye = planXml.slice(eyeAt, planXml.indexOf('</p:sp>', eyeAt));
  assert.equal((eye.match(/<a:hlinkClick/g) || []).length, 1, 'eyebrow click stayed on the text run');
  assert.doesNotMatch(eye, /u="sng"/);
  askSlides.forEach((xml) => {
    const shapes = [...xml.matchAll(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/g)];
    assert.ok(shapes.length > 10, `expected shapes on "${titleOf(xml)}", parsed ${shapes.length}`);
    for (const m of xml.matchAll(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/g)) {
      const [x, y, w, h] = m.slice(1).map((v) => Number(v) / EMU);
      assert.ok(x >= -1e-6 && y >= -1e-6, `shape at ${x},${y} on "${titleOf(xml)}"`);
      assert.ok(x + w <= SLIDE_W + 0.01 && y + h <= SLIDE_H + 0.01, `shape ${x},${y} ${w}x${h} off "${titleOf(xml)}"`);
      // The dependencies content stops above the logo band, like every other slide.
      if (/Cross-pillar dependencies/.test(titleOf(xml)) && y > 1) {
        assert.ok(y + h <= 6.72 + 0.01, `dependencies shape ${x},${y} ${w}x${h} runs into the logo band`);
      }
    }
  });
});
