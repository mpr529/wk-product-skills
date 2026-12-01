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
