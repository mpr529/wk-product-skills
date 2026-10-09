const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

const BOUNDS = lib.quarterBounds('2026 Q4');
// Oct / Nov / Dec, no Later column: what a pillar with no post-quarter work gets.
const COLUMNS = lib.resolveColumns([], BOUNDS);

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

test('askLanes: one lane per asking L1, one bar per asking L2', () => {
  const lanes = lib.askLanes(
    [
      ask({ key: 'DPLT-2239', asking_pillar: 'Sustainability', l1_key: 'TPMO-212', l1_name: 'Unified and Competitive Carbon', l2_key: 'TPMO-739', l2_name: 'NextGen Carbon Phase 2' }),
      ask({ key: 'DPLT-1835' }),
      ask({ key: 'DPLT-2070' }),
      ask({ key: 'ESG-16175', l2_key: 'TPMO-404', l2_name: 'Security Encapsulation Adoption', status: 'Committed' }),
    ],
    COLUMNS,
    BOUNDS
  );
  assert.deepStrictEqual(
    lanes.map((lane) => [lane.name, lane.items.length]),
    [
      ['Unified and Competitive Carbon', 1],
      ['Enterprise Grade Security and Authorization', 2],
    ]
  );
});

test('askLanes: each bar names the requesting pillar and its L2', () => {
  const [lane] = lib.askLanes([ask()], COLUMNS, BOUNDS);
  assert.strictEqual(lane.items[0].label, 'Frameworks · TPMO-94 Enhanced Audit Logs');
});

test('askLanes: the badge counts the L3s on that L2', () => {
  const [lane] = lib.askLanes([ask({ key: 'A-1' }), ask({ key: 'A-2' })], COLUMNS, BOUNDS);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 2, kind: '2 L3' }]);
});

test('askLanes: the bar sits in the month of the latest need-by', () => {
  const [lane] = lib.askLanes(
    [ask({ key: 'A-1', need_by: '2026-10-05' }), ask({ key: 'A-2', need_by: '2026-11-20' })],
    COLUMNS,
    BOUNDS
  );
  assert.strictEqual(lane.items[0].deliveryMonth, 1);
});

test('askLanes: any Committed ask makes the bar Committed', () => {
  const [lane] = lib.askLanes(
    [ask({ key: 'A-1' }), ask({ key: 'A-2', status: 'Committed' })],
    COLUMNS,
    BOUNDS
  );
  assert.strictEqual(lane.items[0].status, 'Committed');
});

test('askLanes: New asks are not drawn', () => {
  assert.deepStrictEqual(lib.askLanes([ask({ status: 'New' })], COLUMNS, BOUNDS), []);
});

test('askLanes: no need-by spans every column, badged TBD', () => {
  const [lane] = lib.askLanes([ask({ need_by: null })], COLUMNS, BOUNDS);
  assert.strictEqual(lane.items[0].spanAll, true);
  assert.deepStrictEqual(lane.items[0].milestones, [{ month: 0, kind: 'TBD' }]);
});

test('askLanes: a post-quarter need-by with no Later column spans instead of throwing', () => {
  const [lane] = lib.askLanes([ask({ need_by: '2027-02-01' })], COLUMNS, BOUNDS);
  assert.strictEqual(lane.items[0].spanAll, true);
});

test('askLanes: a post-quarter need-by lands in Later when the plan has one', () => {
  const withLater = lib.resolveColumns(
    [{ capabilities: [{ milestones: { ga: { date: '2027-06-30' } } }] }],
    BOUNDS
  );
  const [lane] = lib.askLanes([ask({ need_by: '2027-02-01' })], withLater, BOUNDS);
  assert.strictEqual(lane.items[0].deliveryMonth, 3);
});

test('askGroups: planned asks grouped by the asking pillar L2', () => {
  const groups = lib.askGroups([
    ask({ key: 'A-1' }),
    ask({ key: 'A-2', status: 'New' }),
    ask({ key: 'A-3' }),
  ]);
  assert.strictEqual(groups.length, 1);
  assert.strictEqual(groups[0].title, 'Frameworks  ›  TPMO-94 Enhanced Audit Logs');
  assert.deepStrictEqual(groups[0].rows.map((r) => r.key), ['A-1', 'A-3']);
});

function block(blocks, heading) {
  return blocks.find((b) => b.heading === heading).lines;
}

test('askCoverageBlocks: New asks are reported, not dropped', () => {
  const blocks = lib.askCoverageBlocks({ inbound: [ask({ key: 'DPS-341', status: 'New' })], outbound: [] });
  const lines = block(blocks, 'Asks on us still New (not on the plan)');
  assert.strictEqual(lines.length, 1);
  assert.match(lines[0], /^DPS-341 — /);
});

test('askCoverageBlocks: Committed but not started in Jira is at risk', () => {
  const blocks = lib.askCoverageBlocks({
    inbound: [ask({ status: 'Committed', jira_status: 'Open', assignee: 'Meg Louw' })],
  });
  assert.deepStrictEqual(block(blocks, 'Asks at risk'), [
    'DPLT-1835 — Committed in the asks list, but Open in Jira',
  ]);
});

test('askCoverageBlocks: no assignee is at risk only when Jira was looked up', () => {
  const looked = lib.askCoverageBlocks({ inbound: [ask({ jira_status: 'In Progress', assignee: null })] });
  assert.strictEqual(block(looked, 'Asks at risk').length, 1);
  const notLooked = lib.askCoverageBlocks({ inbound: [ask()] });
  assert.deepStrictEqual(block(notLooked, 'Asks at risk'), []);
});

test('askCoverageBlocks: outbound asks name what they are for', () => {
  const blocks = lib.askCoverageBlocks({
    inbound: [],
    outbound: [
      ask({
        key: 'INFSYS-2867',
        ask: 'Ironcore upgrade',
        team: 'Infrastructure Systems',
        dependent_pillar: 'Platform Operations',
        l2_key: 'TPMO-1401',
        l2_name: 'BDH: Source Expansion',
        jira_status: 'In Progress',
        jira_due: '2026-10-30',
        assignee: null,
      }),
    ],
  });
  assert.deepStrictEqual(block(blocks, 'Our asks of other pillars'), [
    'INFSYS-2867 — Ironcore upgrade · Infrastructure Systems (Platform Operations) · In Discussion · Jira In Progress, due Oct 30, unassigned · for TPMO-1401 BDH: Source Expansion',
  ]);
});

test('askCoverageBlocks: no asks block at all when data has none', () => {
  assert.deepStrictEqual(lib.askCoverageBlocks(undefined), []);
});

test('shortDate', () => {
  assert.strictEqual(lib.shortDate('2026-12-15'), 'Dec 15');
  assert.strictEqual(lib.shortDate(null), 'no date');
});
