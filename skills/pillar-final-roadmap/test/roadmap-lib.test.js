// Layout rules for the final roadmap. Runs with nothing installed.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'roadmap-lib.js'));

const WIN = lib.windowColumns('2026 Q4', '2026-10-19');
const cap = (milestones, extra = {}) => ({
  key: 'TPMO-1',
  status: 'In Progress',
  milestones: Object.fromEntries(Object.entries(milestones).map(([k, v]) => [k, { date: v }])),
  ...extra,
});

test('window: the quarter plus the next month, with the current month flagged', () => {
  assert.deepStrictEqual(WIN.months.map((m) => m.label), ['October', 'November', 'December', 'January']);
  assert.deepStrictEqual(WIN.months.map((m) => m.sub), ['This month', '2026', '2026', '2027']);
  assert.strictEqual(WIN.start, '2026-10-01');
  assert.strictEqual(WIN.end, '2027-01-31');
  assert.strictEqual(WIN.laterSub, 'After January');
});

test('window: no month is current when today is outside it', () => {
  const w = lib.windowColumns('2027 Q1', '2026-10-19');
  assert.deepStrictEqual(w.months.map((m) => m.label), ['January', 'February', 'March', 'April']);
  assert.ok(w.months.every((m) => !m.current));
  assert.strictEqual(w.months[1].end, '2027-02-28');
});

test('locate: column and fraction for in-window dates only', () => {
  assert.deepStrictEqual(lib.locate(WIN, '2026-10-01'), { col: 0, frac: 0 });
  assert.strictEqual(lib.locate(WIN, '2026-12-31').col, 2);
  assert.strictEqual(lib.locate(WIN, '2027-01-15').col, 3);
  assert.strictEqual(lib.locate(WIN, '2026-09-30'), null);
  assert.strictEqual(lib.locate(WIN, '2027-02-01'), null);
});

test('marks: in-window markers in date order, the first later date, history dropped', () => {
  const { marks, later } = lib.capabilityMarks(cap({ c0: '2025-10-20', eap: '2026-10-23', ga: '2027-03-31' }), WIN, '2026-10-19');
  assert.deepStrictEqual(marks.map((m) => [m.kind, m.date]), [['EAP', '2026-10-23']]);
  assert.deepStrictEqual([later.kind, later.date], ['GA', '2027-03-31']);
});

test('marks: same-day EAP and GA keep C0, EAP, GA order', () => {
  const { marks } = lib.capabilityMarks(cap({ c0: '2026-12-15', eap: '2026-12-31', ga: '2026-12-31' }), WIN, '2026-10-19');
  assert.deepStrictEqual(marks.map((m) => m.kind), ['C0', 'EAP', 'GA']);
});

test('marks: a tentative date draws only when there is no firm one', () => {
  const tentative = { c0: { date: '2026-12-15' }, ga: { date: '2026-11-01' } };
  const { marks } = lib.capabilityMarks(cap({ ga: '2026-12-31' }, { tentative }), WIN, '2026-10-19');
  assert.deepStrictEqual(marks.map((m) => [m.kind, m.tentative]), [['C0', true], ['GA', false]]);
});

test('marks: passed vs released', () => {
  const open = lib.capabilityMarks(cap({ ga: '2026-10-05' }), WIN, '2026-10-19').marks[0];
  assert.strictEqual(open.passed, true);
  assert.strictEqual(open.released, false);
  const done = lib.capabilityMarks(cap({ ga: '2026-10-05' }, { status: 'Done' }), WIN, '2026-10-19').marks[0];
  assert.strictEqual(done.released, true);
  assert.strictEqual(done.passed, false);
});

test('placeMarkers: markers stay in their own column and never overlap', () => {
  const geom = { gridX: 4, colW: 1.75, edge: 0.25, gap: 0.46 };
  const marks = lib.capabilityMarks(cap({ c0: '2026-12-15', eap: '2026-12-31', ga: '2026-12-31' }), WIN, '2026-10-19').marks;
  const placed = lib.placeMarkers(marks, WIN, geom);
  const decStart = geom.gridX + 2 * geom.colW;
  const decEnd = decStart + geom.colW;
  placed.forEach((m) => assert.ok(m.x >= decStart + geom.edge - 1e-9 && m.x <= decEnd - geom.edge + 1e-9, `${m.kind} at ${m.x}`));
  for (let i = 1; i < placed.length; i++) assert.ok(placed[i].x - placed[i - 1].x >= geom.gap - 1e-9);
});

test('placeMarkers: same-day C0/EAP/GA at month start stay in-column', () => {
  const geom = { gridX: 4, colW: 1.75, edge: 0.25, gap: 0.46 };
  const marks = lib.capabilityMarks(cap({ c0: '2026-10-01', eap: '2026-10-01', ga: '2026-10-01' }), WIN, '2026-10-19').marks;
  const placed = lib.placeMarkers(marks, WIN, geom);
  const lo = geom.gridX + geom.edge;
  const hi = geom.gridX + geom.colW - geom.edge;
  placed.forEach((m) => assert.ok(m.x >= lo - 1e-9 && m.x <= hi + 1e-9, `${m.kind} at ${m.x} left column`));
  for (let i = 1; i < placed.length; i++) assert.ok(placed[i].x - placed[i - 1].x >= geom.gap - 1e-9);
});

const ask = (key, l2, status, need, pillar = 'Frameworks') => ({
  key, l2_key: l2, l2_name: `${l2} name`, l1_key: 'TPMO-9', asking_pillar: pillar, status, need_by: need, ask: `ask ${key}`,
});

test('commitmentLanes: a lane per asking pillar, a row per planned deliverable, by date', () => {
  const asks = {
    inbound: [
      ask('A-2', 'TPMO-94', 'In Discussion', '2026-12-15'),
      ask('A-1', 'TPMO-94', 'Committed', '2026-11-01'),
      ask('A-3', 'TPMO-92', 'Committed', null),
      ask('A-4', 'TPMO-1583', 'Needs Scoping', '2026-12-31', 'Sustainability'),
      ask('A-5', 'TPMO-33', 'Committed', '2026-12-31', 'Financial Reporting'),
      ask('A-6', 'TPMO-1590', 'Committed', '2026-12-31', 'Sustainability'),
    ],
    outbound: [],
  };
  const { inbound, outbound } = lib.commitmentLanes(asks, new Set(['TPMO-33']));
  assert.deepStrictEqual(inbound.map((l) => l.pillar), ['Frameworks', 'Sustainability']);
  assert.deepStrictEqual(inbound[0].rows.map((r) => [r.key, r.forKey, r.status, r.date]), [
    ['A-1', 'TPMO-94', 'Committed', '2026-11-01'],
    ['A-2', 'TPMO-94', 'In Discussion', '2026-12-15'],
    ['A-3', 'TPMO-92', 'Committed', null],
  ]);
  assert.deepStrictEqual(inbound[1].rows.map((r) => r.key), ['A-6'], 'Needs Scoping is not drawn');
  assert.deepStrictEqual(outbound, []);
});

test('commitmentLanes: outbound asks lane by the pillar we asked, need-by first, else Jira due', () => {
  const { outbound } = lib.commitmentLanes({ inbound: [], outbound: [
    { key: 'INFSYS-1', ask: 'upgrade', l2_key: 'TPMO-1401', l2_name: 'BDH', dependent_pillar: 'Platform Operations', status: 'In Discussion', need_by: null, jira_due: '2026-10-30', jira_category: 'indeterminate' },
    { key: 'X-2', ask: 'thing', l2_key: 'TPMO-1', dependent_pillar: 'Platform Operations', status: 'Committed', need_by: '2026-10-15', jira_due: '2026-10-01', jira_category: 'done' },
  ] }, new Set());
  assert.strictEqual(outbound.length, 1);
  assert.deepStrictEqual(outbound[0].rows.map((r) => [r.key, r.date, r.dateKind, r.done]), [
    ['X-2', '2026-10-15', 'Need-by', true],
    ['INFSYS-1', '2026-10-30', 'Jira due', false],
  ]);
});

test('paginateLanes: splits a lane only when it is too big for a page, evenly', () => {
  const lanes = [{ name: 'A', rows: Array.from({ length: 14 }, (_, i) => i) }];
  const pages = lib.paginateLanes(lanes, 10, 1);
  assert.deepStrictEqual(pages.map((p) => p.map((l) => [l.name, l.rows.length, l.cont])), [[['A', 7, false]], [['A', 7, true]]]);
  pages.forEach((p) => assert.ok(p.reduce((n, l) => n + 1 + l.rows.length, 0) <= 10));
});

test('paginateLanes: balances pages at lane boundaries', () => {
  const lanes = [
    { name: 'SD', rows: [1, 2, 3, 4, 5] },
    { name: 'AR', rows: [1, 2, 3, 4, 5, 6] },
    { name: 'H1', rows: [1] },
    { name: 'H2', rows: [1] },
  ];
  const pages = lib.paginateLanes(lanes, 13.08, 0.79);
  assert.deepStrictEqual(pages.map((p) => p.map((l) => l.name)), [['SD'], ['AR', 'H1', 'H2']]);
  assert.ok(pages.every((p) => p.every((l) => !l.cont)), 'no lane split');
});

test('roadmapLayout: comfortable, then compact on one slide, then compact paginate', () => {
  const sizes = { row: 0.38, lane: 0.3, compactRow: 0.28, compactLane: 0.26 };
  const lanes = (n) => [{ name: 'A', rows: Array.from({ length: n }, (_, i) => i) }, { name: 'B', rows: [1, 2] }];
  assert.deepStrictEqual([lib.roadmapLayout(lanes(8), 4.97, sizes).mode, lib.roadmapLayout(lanes(8), 4.97, sizes).pages.length], ['comfortable', 1]);
  assert.deepStrictEqual([lib.roadmapLayout(lanes(13), 4.97, sizes).mode, lib.roadmapLayout(lanes(13), 4.97, sizes).pages.length], ['compact', 1]);
  const big = lib.roadmapLayout(lanes(30), 4.97, sizes);
  assert.strictEqual(big.mode, 'compact');
  assert.ok(big.pages.length > 1);
});

test('paginateLanes: a taller row costs more of the page', () => {
  const lanes = [{ name: 'A', rows: [2, 2, 2] }];
  const cost = (row) => row;
  const pages = lib.paginateLanes(lanes, 6, 1, cost);
  assert.deepStrictEqual(pages.map((p) => p.map((l) => [l.name, l.rows.length, l.cont])), [[['A', 2, false]], [['A', 1, true]]]);
  pages.forEach((p) => assert.ok(p.reduce((n, l) => n + 1 + l.rows.reduce((m, r) => m + cost(r), 0), 0) <= 6));
});

test('roadmapLayout: row heights and no compact mode paginate two-line rows', () => {
  const sizes = { row: 0.38, lane: 0.3, compactRow: null, compactLane: 0.26, rowH: (r) => (r.long ? 0.54 : 0.38) };
  const lanes = (n, long) => [{ name: 'A', rows: Array.from({ length: n }, () => ({ long })) }];
  assert.deepStrictEqual([lib.roadmapLayout(lanes(9, false), 4.97, sizes).mode, lib.roadmapLayout(lanes(9, false), 4.97, sizes).pages.length], ['comfortable', 1]);
  const tall = lib.roadmapLayout(lanes(9, true), 4.97, sizes);
  assert.strictEqual(tall.mode, 'comfortable', 'never one-line rows when they would cut a name');
  assert.strictEqual(tall.pages.length, 2);
  tall.pages.forEach((p) => assert.ok(p.reduce((h, l) => h + 0.3 + l.rows.length * 0.54, 0) <= 4.97 + 1e-9));
});

test('shortAsk: first sentence, then the part before a colon or comma', () => {
  assert.strictEqual(lib.shortAsk('Save Carbon data into the fact repo. First deliverable will be row level.'), 'Save Carbon data into the fact repo');
  assert.strictEqual(lib.shortAsk('Ironcore multi-key support: re-key lifecycle discovery and re-encryption'), 'Ironcore multi-key support');
  assert.strictEqual(lib.shortAsk('Upgrade ironcore to 2.0.1 to enable the virtual hosting option, the current version does not'), 'Upgrade ironcore to 2.0.1 to enable the virtual hosting option');
  assert.strictEqual(lib.shortAsk('Cube support for NextGen Carbon BI'), 'Cube support for NextGen Carbon BI');
});

test('paginateLanes: everything on one page when it fits', () => {
  const pages = lib.paginateLanes([{ name: 'A', rows: [1, 2] }, { name: 'B', rows: [1] }], 12, 0.8);
  assert.strictEqual(pages.length, 1);
});

test('laterLabel: month, with the year when it differs from the quarter', () => {
  assert.strictEqual(lib.laterLabel({ kind: 'GA', date: '2027-03-31' }, 2026), "GA Mar '27");
  assert.strictEqual(lib.laterLabel({ kind: 'GA', date: '2026-12-31' }, 2026), 'GA Dec');
});

test('laterLabel: tentative Later keeps the question mark', () => {
  assert.strictEqual(
    lib.laterLabel({ kind: 'GA', date: '2027-03-15', tentative: true }, 2026),
    "GA? Mar '27",
  );
});

test('marks: tentative Later keeps tentative true for the renderer', () => {
  const { later } = lib.capabilityMarks(
    cap({}, { tentative: { ga: { date: '2027-03-15' } } }),
    WIN,
    '2026-10-19',
  );
  assert.ok(later);
  assert.strictEqual(later.tentative, true);
  assert.strictEqual(later.kind, 'GA');
});

test('commitmentDateMarks: past need-by is a passed marker at quarter start', () => {
  const { marks, later } = lib.commitmentDateMarks('2026-09-15', WIN, '2026-10-19', {
    kind: 'Need-by', label: 'Sep 15', hollow: false,
  });
  assert.strictEqual(later, null);
  assert.strictEqual(marks.length, 1);
  assert.strictEqual(marks[0].date, WIN.start);
  assert.strictEqual(marks[0].passed, true);
  assert.strictEqual(marks[0].label, 'Sep 15');
});

test('commitmentDateMarks: in-window and Later unchanged', () => {
  const inWin = lib.commitmentDateMarks('2026-11-01', WIN, '2026-10-19', { label: 'Nov 1' });
  assert.strictEqual(inWin.marks[0].date, '2026-11-01');
  assert.strictEqual(inWin.later, null);
  const after = lib.commitmentDateMarks('2027-03-01', WIN, '2026-10-19', { label: 'Mar 1' });
  assert.deepStrictEqual(after.marks, []);
  assert.ok(after.later);
  assert.strictEqual(after.later.date, '2027-03-01');
});

test('roadmapLayout: many L1s with medium rows paginates compact at lane boundaries', () => {
  const sizes = { row: 0.38, lane: 0.3, compactRow: 0.28, compactLane: 0.26 };
  const lanes = Array.from({ length: 6 }, (_, i) => ({
    name: `L1-${i}`,
    rows: Array.from({ length: 4 }, (_, j) => j),
  }));
  const layout = lib.roadmapLayout(lanes, 4.97, sizes);
  assert.strictEqual(layout.mode, 'compact');
  assert.ok(layout.pages.length > 1, 'large multi-L1 pillar leaves one slide');
  layout.pages.forEach((page) => {
    page.forEach((lane) => assert.ok(lane.rows.length > 0));
  });
});

test('roadmapLayout: Platform-sized deck paginates denser in compact than comfortable would', () => {
  const sizes = { row: 0.38, lane: 0.3, compactRow: 0.28, compactLane: 0.26 };
  // A few fat L1s (real Platform shape), not one-lane-per-page slices.
  const lanes = [40, 35, 30, 28].map((n, i) => ({
    name: `L1-${i}`,
    rows: Array.from({ length: n }, (_, j) => j),
  }));
  const layout = lib.roadmapLayout(lanes, 4.97, sizes);
  const comfortablePages = lib.paginateLanes(lanes, 4.97 / sizes.row, sizes.lane / sizes.row).length;
  assert.strictEqual(layout.mode, 'compact');
  assert.ok(layout.pages.length < comfortablePages, `${layout.pages.length} compact pages should beat ${comfortablePages} comfortable`);
});

test('roadmapLayout: owned lanes plus UNDER host lanes share one layout pass', () => {
  const sizes = { row: 0.38, lane: 0.3, compactRow: 0.28, compactLane: 0.26 };
  const lanes = [
    { name: 'Owned A', rows: [1, 2, 3, 4, 5] },
    { name: 'Owned B', rows: [1, 2, 3] },
    { name: 'Host X', eyebrow: 'UNDER', rows: [1, 2] },
    { name: 'Host Y', eyebrow: 'UNDER', rows: [1] },
  ];
  const layout = lib.roadmapLayout(lanes, 4.97, sizes);
  const names = layout.pages.flatMap((p) => p.map((l) => l.name));
  assert.deepStrictEqual(names.sort(), ['Host X', 'Host Y', 'Owned A', 'Owned B'].sort());
});

test('paginateLanes: dense commitments across many pillars paginate', () => {
  const lanes = Array.from({ length: 8 }, (_, i) => ({
    name: `Pillar ${i}`,
    rows: Array.from({ length: 3 }, (_, j) => j),
  }));
  const pages = lib.paginateLanes(lanes, 13.08, 0.79);
  assert.ok(pages.length > 1);
  const totalRows = pages.reduce((n, p) => n + p.reduce((m, l) => m + l.rows.length, 0), 0);
  assert.strictEqual(totalRows, 24);
});

const CATALOG = {
  groups: ['Financial Reporting', 'GRC', 'Sustainability'],
  solutions: {
    'sec-reporting': { name: 'SEC Reporting', group: 'Financial Reporting' },
    'global-statutory-reporting': { name: 'Global Statutory Reporting', group: 'Financial Reporting' },
    'audit-management': { name: 'Audit Management', group: 'GRC' },
    carbon: { name: 'Carbon', group: 'Sustainability' },
    'sustainability-reporting': { name: 'Sustainability Reporting', group: 'Sustainability' },
  },
};
const texts = (pills) => pills.map((p) => p.text);

test('solutionPills: whole names when they fit, with the group index for colour', () => {
  const pills = lib.solutionPills(['carbon', 'sec-reporting'], CATALOG, 4);
  assert.deepStrictEqual(texts(pills), ['Carbon', 'SEC Reporting']);
  assert.deepStrictEqual(pills.map((p) => p.group), [2, 0]);
});

test('solutionPills: shortens only the longest name, as little as needed', () => {
  assert.deepStrictEqual(texts(lib.solutionPills(['carbon', 'sustainability-reporting'], CATALOG, 1.8)), ['Carbon', 'Sustainability Repo\u2026']);
});

test('solutionPills: one name and +N beat two stubs', () => {
  const pills = lib.solutionPills(['global-statutory-reporting', 'audit-management'], CATALOG, 1.6);
  assert.deepStrictEqual(texts(pills), ['Global Statutory Re\u2026', '+1']);
  assert.deepStrictEqual(pills[1].more, ['Audit Management']);
  assert.strictEqual(pills[1].group, -1);
});

test('solutionPills: shows the third name instead of +1 when it fits', () => {
  assert.deepStrictEqual(texts(lib.solutionPills(['carbon', 'sec-reporting', 'audit-management'], CATALOG, 5)), ['Carbon', 'SEC Reporting', 'Audit Management']);
  assert.deepStrictEqual(texts(lib.solutionPills(['carbon', 'sec-reporting', 'audit-management', 'sustainability-reporting'], CATALOG, 5)), ['Carbon', 'SEC Reporting', '+2']);
});

test('solutionPills: nothing to show, unknown ids, and no room', () => {
  assert.deepStrictEqual(lib.solutionPills([], CATALOG, 3), []);
  assert.deepStrictEqual(lib.solutionPills(['made-up'], CATALOG, 3), []);
  assert.deepStrictEqual(texts(lib.solutionPills(['carbon', 'sec-reporting'], CATALOG, 0.5)), ['+2']);
  assert.deepStrictEqual(lib.solutionPills(['carbon'], CATALOG, 0.1), []);
});

test('solutionPills: shown sets how many names a row or lane may show', () => {
  const four = ['carbon', 'sec-reporting', 'audit-management', 'sustainability-reporting'];
  assert.deepStrictEqual(texts(lib.solutionPills(four, CATALOG, 6, { shown: 3 })), ['Carbon', 'SEC Reporting', 'Audit Management', 'Sustainability Reporting']);
  assert.deepStrictEqual(texts(lib.solutionPills(four, CATALOG, 1.35, { shown: 1 })), ['Carbon', '+3']);
  assert.deepStrictEqual(texts(lib.solutionPills(['audit-management', 'sec-reporting', 'carbon'], CATALOG, 1.35, { shown: 1 })), ['Audit Manageme\u2026', '+2']);
});

test('shorten: adds an ellipsis only when cutting', () => {
  assert.strictEqual(lib.shorten('Carbon', 6), 'Carbon');
  assert.strictEqual(lib.shorten('Sustainability', 8), 'Sustain\u2026');
});

test('Capability Group members cluster at the first member and keep their order', () => {
  const g = (label) => ({ label, key: label.toLowerCase() });
  const rows = [
    { key: 'A', group: g('Filings') }, { key: 'B' }, { key: 'C', group: g('Tagging') },
    { key: 'D', group: g('Filings') }, { key: 'E' }, { key: 'F', group: g('Tagging') },
  ];
  assert.deepStrictEqual(lib.clusterByGroup(rows).map((r) => r.key), ['A', 'D', 'B', 'C', 'F', 'E']);
  const plain = [{ key: 'X' }, { key: 'Y' }];
  assert.deepStrictEqual(lib.clusterByGroup(plain).map((r) => r.key), ['X', 'Y']);
});

test('group runs mark solo, start, middle and end; ungrouped rows are blank', () => {
  const k = (key) => ({ group: key ? { label: key, key } : null });
  assert.deepStrictEqual(lib.groupRuns([k('a'), k('a'), k('a'), k(''), k('b'), k('a')]), ['start', 'middle', 'end', '', 'solo', 'solo']);
  assert.deepStrictEqual(lib.groupRuns([]), []);
});

test('group tone is stable, case-folded by key, and within the 8-tone palette', () => {
  assert.strictEqual(lib.GROUP_TONES.length, 8);
  assert.strictEqual(lib.groupToneIndex('agentic filings'), lib.groupToneIndex('agentic filings'));
  ['a', 'b', 'agentic filings', 'sustainability intelligent projects eap'].forEach((key) => {
    const i = lib.groupToneIndex(key);
    assert.ok(i >= 0 && i < 8, key);
    assert.strictEqual(lib.groupTone(key), lib.GROUP_TONES[i]);
  });
});

test('cleanText strips C0 control characters but keeps tab, newline and carriage return', () => {
  assert.strictEqual(lib.cleanText('Carbon\x08 Analysis\x0b Agent'), 'Carbon Analysis Agent');
  assert.strictEqual(lib.cleanText('a\tb\nc\rd'), 'a\tb\nc\rd');
  assert.strictEqual(lib.cleanText(7), 7);
});

test('a hedged firm date draws as tentative; an unhedged one stays firm', () => {
  const mk = (tentative) => ({ status: 'In Progress', milestones: { ga: { date: '2026-12-15' } }, tentative });
  assert.strictEqual(lib.capabilityMarks(mk({ ga: { date: '2026-12-15', hedged: true } }), WIN, '2026-10-19').marks[0].tentative, true);
  assert.strictEqual(lib.capabilityMarks(mk({}), WIN, '2026-10-19').marks[0].tentative, false);
});
