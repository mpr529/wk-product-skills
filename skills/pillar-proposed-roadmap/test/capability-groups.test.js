// Capability groups: parsing the `h2. Capability Group` section into a lane, and
// the promise that an initiative whose L2s carry no group renders EXACTLY as it
// did before groups existed.
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const lib = require('../scripts/generate-lib.js');
const PARSE = path.join(__dirname, '..', 'scripts', 'parse_jira.py');

const cap = (key, group) => ({ key, name: key, group });

test('groups are laned in order of first appearance, never alphabetically', () => {
  const lanes = lib.capabilityGroupLanes([
    cap('A', 'Zulu'),
    cap('B', 'Alpha'),
    cap('C', 'Zulu'),
  ]);
  assert.deepStrictEqual(
    lanes.map((l) => [l.group, l.capabilities.map((c) => c.key)]),
    [
      ['Zulu', ['A', 'C']],
      ['Alpha', ['B']],
    ]
  );
});

test('ungrouped capabilities land in ONE trailing lane, not a group of their own', () => {
  const lanes = lib.capabilityGroupLanes([
    cap('A', null),
    cap('B', 'Alpha'),
    cap('C', ''),
    cap('D', '   '),
  ]);
  assert.deepStrictEqual(
    lanes.map((l) => [l.group, l.capabilities.map((c) => c.key)]),
    [
      ['Alpha', ['B']],
      [null, ['A', 'C', 'D']],
    ]
  );
});

test('an initiative with NO groups at all yields one lane, with no eyebrow', () => {
  const init = { name: 'Agentic Sustainability Management', color: 2, capabilities: [cap('A'), cap('B')] };
  const lanes = lib.planLanesForInitiative(init, (c) => [{ label: c.key }]);
  assert.strictEqual(lanes.length, 1);
  assert.strictEqual(lanes[0].name, 'Agentic Sustainability Management');
  assert.strictEqual(lanes[0].eyebrow, undefined, 'a groupless lane must not grow an eyebrow');
  assert.strictEqual(lanes[0].color, 2);
});

test('a grouped lane is named for the group and eyebrowed with the L1', () => {
  const init = {
    name: 'Unified & Competitive Carbon',
    color: 1,
    capabilities: [cap('A', 'NextGen Carbon CA Climate'), cap('B')],
  };
  const lanes = lib.planLanesForInitiative(init, (c) => [{ label: c.key }]);
  assert.deepStrictEqual(
    lanes.map((l) => [l.name, l.eyebrow, l.color]),
    [
      ['NextGen Carbon CA Climate', 'Unified & Competitive Carbon', 1],
      // The ungrouped remainder keeps the L1 name and no eyebrow, so it reads as
      // the initiative's own band rather than as a group called "Other".
      ['Unified & Competitive Carbon', undefined, 1],
    ]
  );
});

test('a lane that contributes no plan items is dropped, not drawn empty', () => {
  const init = { name: 'L1', color: 0, capabilities: [cap('A', 'Alpha'), cap('B', 'Beta')] };
  const lanes = lib.planLanesForInitiative(init, (c) => (c.key === 'A' ? [{ label: 'A' }] : []));
  assert.deepStrictEqual(lanes.map((l) => l.name), ['Alpha']);
});

test('capabilitiesByGroup keeps every capability, just reordered', () => {
  const caps = [cap('A'), cap('B', 'Alpha'), cap('C'), cap('D', 'Alpha')];
  const out = lib.capabilitiesByGroup(caps);
  assert.deepStrictEqual(out.map((c) => c.key), ['B', 'D', 'A', 'C']);
  assert.strictEqual(out.length, caps.length);
});

// --- parse_jira.py end of the contract ---

function parse(description) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-groups-'));
  const raw = path.join(dir, 'raw.json');
  const out = path.join(dir, 'out.json');
  fs.writeFileSync(
    raw,
    JSON.stringify({
      pillar: 'P',
      quarter: '2027 Q1',
      initiatives: [
        {
          key: 'TPMO-1',
          fields: { summary: 'L1', status: { name: 'In Progress' }, description: 'h2. Vision\nV' },
          capabilities: [
            {
              key: 'TPMO-2',
              fields: {
                summary: 'L2',
                status: { name: 'In Progress' },
                issuetype: { name: 'Epic' },
                customfield_39725: '2027-02-01',
                description,
              },
            },
          ],
        },
      ],
    })
  );
  execFileSync('python3', [PARSE, raw, out], { stdio: ['ignore', 'ignore', 'pipe'] });
  const data = JSON.parse(fs.readFileSync(out, 'utf8'));
  fs.rmSync(dir, { recursive: true, force: true });
  return data.initiatives[0].capabilities[0];
}

test('parse_jira.py reads h2. Capability Group onto the capability', () => {
  assert.strictEqual(parse('h2. Scope\nS\nh2. Capability Group\nNextGen Carbon CA Climate').group,
    'NextGen Carbon CA Climate');
});

test('a capability with no Capability Group section carries group: null', () => {
  const c = parse('h2. Scope\nS');
  assert.ok('group' in c, 'the key is always present so renderers need no guard');
  assert.strictEqual(c.group, null);
});

test('a multi-line Capability Group body collapses to its first line', () => {
  // A real ticket wrote a sentence under the heading. Taking the whole body
  // would make a lane name wider than the slide.
  assert.strictEqual(
    parse('h2. Scope\nS\nh2. Capability Group\n*Double Materiality*\nnotes about it\n').group,
    'Double Materiality'
  );
});

test('an empty Capability Group section is null, not an empty-string lane', () => {
  assert.strictEqual(parse('h2. Scope\nS\nh2. Capability Group\n\nh2. Blockers\nNone').group, null);
});

// ---------------------------------------------------------------------------
// Review findings from PR #107 (Cursor Bugbot), both confirmed by measurement.
// ---------------------------------------------------------------------------

test('a lane with a two-line eyebrow gets a row tall enough for a wrapping group name', () => {
  // The reported failure: at the bare 0.66" floor a two-line eyebrow takes 0.36"
  // and the ~0.20" left holds ONE 8pt line, so a group name needing two is
  // ellipsized even at the font floor meant to keep it whole.
  const nameW = lib.laneNameW(2.35);
  const lines = lib.laneEyebrowLines('Agentic Sustainability Management', nameW);
  assert.equal(lines, 2, 'that L1 name must be the two-line case this guards');
  const floor = lib.laneChipMinRowH(lines);
  const group = 'Sustainability Intelligent Projects Customer Zero';
  const nameH = Math.max(0.2, floor - 0.08 - lib.LANE_EYEBROW_LINE_H * lines);
  const drawn = lib.fitTextToBox(group, nameW * 0.9, Math.max(0.2, nameH - 0.02), lib.LANE_NAME_MIN_FONT);
  assert.equal(drawn, group, `group name must render whole in a ${floor.toFixed(3)}" row`);
});

test('the row floor holds the minimum chip lines, derived not hardcoded', () => {
  const lines = lib.LANE_NAME_MIN_LINES;
  const needed = (lines * lib.LANE_NAME_MIN_FONT * 1.2) / 72;
  for (const eyebrowLines of [0, 1, 2]) {
    const floor = lib.laneChipMinRowH(eyebrowLines);
    const forName = floor - 0.08 - lib.LANE_EYEBROW_LINE_H * eyebrowLines;
    assert.ok(
      forName >= needed - 1e-9,
      `${eyebrowLines}-line eyebrow leaves ${forName.toFixed(3)}" for the name, needs ${needed.toFixed(3)}"`
    );
  }
});

test('lanes with no eyebrow, or a one-line one, keep the floor they always had', () => {
  // The no-change promise: a pillar whose L2s carry no Capability Group, and a
  // lane whose L1 name fits one eyebrow line, must not get taller rows than
  // before -- that would re-paginate decks this change was not meant to touch.
  assert.equal(lib.laneChipMinRowH(0), lib.LANE_ROW_MIN_H);
  assert.equal(lib.laneChipMinRowH(1), lib.LANE_ROW_MIN_H);
  assert.equal(lib.laneEyebrowLines(undefined, lib.laneNameW(2.35)), 0);
  assert.equal(lib.laneEyebrowLines('Unified Carbon', lib.laneNameW(2.35)), 1);
});

test('planRowLayout honours a PER-ROW minimum height', () => {
  const perRow = lib.planRowLayout([1, 1], [0.15, 0.15], { minRowH: [0.66, 0.9] });
  assert.equal(perRow.rows[0].h, 0.66);
  assert.equal(perRow.rows[1].h, 0.9);
  // A scalar still works, and a short array falls back for the rows it misses.
  const scalar = lib.planRowLayout([1, 1], [0.15, 0.15], { minRowH: 0.8 });
  assert.equal(scalar.rows[0].h, 0.8);
  assert.equal(scalar.rows[1].h, 0.8);
  const short = lib.planRowLayout([1, 1], [0.15, 0.15], { minRowH: [0.9] });
  assert.equal(short.rows[0].h, 0.9);
  assert.equal(short.rows[1].h, lib.LANE_ROW_MIN_H);
});

test('hosted detail pages meet capabilities in the same group order as the host lane', () => {
  // The host ROADMAP lane is built with capabilitiesByGroup; the detail section
  // walked the raw array, so the two disagreed while owned initiatives agreed.
  const hosts = [
    {
      key: 'TPMO-900',
      name: 'Host L1',
      capabilities: [
        { key: 'A-1', name: 'first ungrouped' },
        { key: 'A-2', name: 'in group', group: 'Group One' },
        { key: 'A-3', name: 'second ungrouped' },
        { key: 'A-4', name: 'also group one', group: 'Group One' },
      ],
    },
  ];
  const pages = lib.hostedDetailPages(hosts, 'our L2s under other initiatives');
  const order = pages.flatMap((page) => page.capabilities.map((c) => c.key));
  const laneOrder = lib.capabilitiesByGroup(hosts[0].capabilities).map((c) => c.key);
  assert.deepEqual(order, laneOrder);
  assert.deepEqual(order, ['A-2', 'A-4', 'A-1', 'A-3']);
  // And nothing is lost or duplicated by the reorder.
  assert.equal(order.length, hosts[0].capabilities.length);
  assert.ok(order.every((k) => pages.some((p) => p.capabilities.some((c) => c.key === k && c.hostL1))));
});
