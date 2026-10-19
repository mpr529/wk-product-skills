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
  placed.forEach((m) => assert.ok(m.x >= decStart && m.x <= decEnd - geom.edge + 1e-9, `${m.kind} at ${m.x}`));
  for (let i = 1; i < placed.length; i++) assert.ok(placed[i].x - placed[i - 1].x >= geom.gap - 1e-9);
});

const ask = (key, l2, status, need, pillar = 'Frameworks') => ({
  key, l2_key: l2, l2_name: `${l2} name`, l1_key: 'TPMO-9', asking_pillar: pillar, status, need_by: need, ask: `ask ${key}`,
});

test('askLanes: planned asks only, one row per asking L2, least-committed status wins', () => {
  const asks = {
    inbound: [
      ask('A-1', 'TPMO-94', 'Committed', '2026-12-15'),
      ask('A-2', 'TPMO-94', 'In Discussion', '2026-12-15'),
      ask('A-3', 'TPMO-92', 'Committed', '2026-12-15'),
      ask('A-4', 'TPMO-1583', 'Needs Scoping', '2026-12-31', 'Sustainability'),
      ask('A-5', 'TPMO-33', 'Committed', null, 'Financial Reporting'),
    ],
    outbound: [],
  };
  const lanes = lib.askLanes(asks, new Set(['TPMO-33']));
  assert.deepStrictEqual(lanes.map((l) => l.pillar), ['Frameworks']);
  const rows = lanes[0].rows;
  assert.deepStrictEqual(rows.map((r) => [r.key, r.tickets, r.status]), [
    ['TPMO-94', ['A-1', 'A-2'], 'In Discussion'],
    ['TPMO-92', ['A-3'], 'Committed'],
  ]);
  assert.deepStrictEqual(rows[0].needs, ['2026-12-15']);
});

test('outboundRows: need-by first, else the Jira due date', () => {
  const rows = lib.outboundRows({ outbound: [
    { key: 'INFSYS-1', ask: 'upgrade', l2_key: 'TPMO-1401', dependent_pillar: 'Platform Operations', status: 'In Discussion', need_by: null, jira_due: '2026-10-30' },
    { key: 'X-2', ask: 'thing', l2_key: 'TPMO-1', dependent_pillar: 'Frameworks', status: 'Committed', need_by: '2026-11-15', jira_due: '2026-10-01' },
  ] });
  assert.deepStrictEqual(rows.map((r) => [r.date, r.dateKind]), [['2026-10-30', 'Jira due'], ['2026-11-15', 'Need-by']]);
});

test('paginateLanes: splits a long lane and marks the continuation', () => {
  const lanes = [
    { name: 'A', rows: [1, 2, 3, 4, 5, 6, 7, 8] },
    { name: 'B', rows: [1, 2, 3, 4, 5, 6] },
  ];
  const pages = lib.paginateLanes(lanes, 11, 1);
  assert.strictEqual(pages.length, 2);
  assert.deepStrictEqual(pages.map((p) => p.map((l) => [l.name, l.rows.length, l.cont])), [
    [['A', 8, false], ['B', 1, false]],
    [['B', 5, true]],
  ]);
  pages.forEach((p) => assert.ok(p.reduce((n, l) => n + 1 + l.rows.length, 0) <= 11));
});

test('paginateLanes: everything on one page when it fits', () => {
  const pages = lib.paginateLanes([{ name: 'A', rows: [1, 2] }, { name: 'B', rows: [1] }], 12, 0.8);
  assert.strictEqual(pages.length, 1);
});

test('laterLabel: month, with the year when it differs from the quarter', () => {
  assert.strictEqual(lib.laterLabel({ kind: 'GA', date: '2027-03-31' }, 2026), "GA Mar '27");
  assert.strictEqual(lib.laterLabel({ kind: 'GA', date: '2026-12-31' }, 2026), 'GA Dec');
});

test('healthOf maps Jira Delivery Status keys', () => {
  assert.strictEqual(lib.healthOf('at_risk').label, 'At Risk');
  assert.strictEqual(lib.healthOf(null), null);
});
