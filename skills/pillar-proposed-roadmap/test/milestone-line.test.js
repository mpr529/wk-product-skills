// Regression guard for the milestone-date line on a capability card.
//
// MILESTONE_SLOT_MAX_CHARS exists to stop an unparseable raw Jira date (which
// normalize_date passes through at up to ~23 characters) from running the
// wrap:false line into the link chips. At 12 it was also clipping
// "Planned — TBD" — a string parse_jira.py emits deliberately for a milestone
// that is planned but has no date — so a card read "Beta Planned — T…".
//
// These tests pin both halves: the parser's own strings survive intact, and a
// runaway string is still cut.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

test('every display string the parser emits on purpose renders unclipped', () => {
  lib.MILESTONE_INTENDED_DISPLAYS.forEach((display) => {
    const line = lib.milestoneLine({ beta: { display } });
    assert.ok(
      line.includes(`Beta ${display}`),
      `"${display}" (${display.length} chars) was clipped by a cap of ` +
        `${lib.MILESTONE_SLOT_MAX_CHARS}: got ${JSON.stringify(line)}`
    );
    assert.ok(!line.includes('…'), `unexpected ellipsis in ${JSON.stringify(line)}`);
  });
});

test('the cap is at least as wide as the widest intended display', () => {
  const widest = Math.max(...lib.MILESTONE_INTENDED_DISPLAYS.map((d) => d.length));
  assert.ok(
    lib.MILESTONE_SLOT_MAX_CHARS >= widest,
    `cap ${lib.MILESTONE_SLOT_MAX_CHARS} is below the widest intended display (${widest})`
  );
});

test('an unparseable raw date is still cut, so the line cannot run into the chips', () => {
  // What normalize_date passes through when it cannot read the date at all.
  const raw = 'TBD, waiting on legal to come back to us';
  const line = lib.milestoneLine({ ga: { display: raw } });
  assert.ok(line.includes('…'), `expected truncation, got ${JSON.stringify(line)}`);
  assert.ok(!line.includes('legal'), `raw tail leaked: ${JSON.stringify(line)}`);
});

test('the worst-case four-slot line stays bounded', () => {
  const raw = { display: 'x'.repeat(200) };
  const line = lib.milestoneLine({ c0: raw, eap: raw, beta: raw, ga: raw });
  // 4 slots x (label + space + cap) + 3 separators of 7 characters.
  const labels = 'C0'.length + 'EAP'.length + 'Beta'.length + 'GA'.length;
  const bound = labels + 4 * (1 + lib.MILESTONE_SLOT_MAX_CHARS) + 3 * 7;
  assert.strictEqual(line.length, bound);
  assert.ok(line.length < 100, `line is ${line.length} characters`);
});

test('a missing slot renders an em dash, not an empty label', () => {
  assert.strictEqual(lib.milestoneLine({}), 'C0 —   ·   EAP —   ·   Beta —   ·   GA —');
  assert.strictEqual(lib.milestoneLine(null), 'C0 —   ·   EAP —   ·   Beta —   ·   GA —');
});
