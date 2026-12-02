// The proposed roadmap draws the quarter's three months and Later; the final
// roadmap adds the month after the quarter. One window function serves both.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'roadmap-lib.js'));

test("months: 3 is the quarter's three months, and Later starts after them", () => {
  const win = lib.windowColumns('2027 Q1', '2026-12-02', { months: 3 });
  assert.deepStrictEqual(win.months.map((m) => m.label), ['January', 'February', 'March']);
  assert.strictEqual(win.start, '2027-01-01');
  assert.strictEqual(win.end, '2027-03-31');
  assert.strictEqual(win.laterSub, 'After March');
  assert.ok(win.months.every((m) => !m.current), 'a plan built before the quarter highlights no month');
});

test('the default window keeps the month after the quarter, as the final roadmap draws it', () => {
  const win = lib.windowColumns('2026 Q4', '2026-10-19');
  assert.deepStrictEqual(win.months.map((m) => m.label), ['October', 'November', 'December', 'January']);
  assert.strictEqual(win.end, '2027-01-31');
  assert.strictEqual(win.months[0].sub, 'This month');
});

test('a date after a three-month window is a Later mark, not a month mark', () => {
  const win = lib.windowColumns('2027 Q1', '2026-12-02', { months: 3 });
  const cap = { status: 'In Progress', milestones: { eap: { date: '2027-02-10' }, ga: { date: '2027-04-30' } } };
  const { marks, later } = lib.capabilityMarks(cap, win, '2026-12-02');
  assert.deepStrictEqual(marks.map((m) => m.kind), ['EAP']);
  assert.strictEqual(later.kind, 'GA');
});
