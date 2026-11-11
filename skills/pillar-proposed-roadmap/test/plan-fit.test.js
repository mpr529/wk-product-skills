// Regression tests for Finding 3: plan bars running past the grid, over the
// legend, and off the bottom of the slide.
//
// Two things went wrong and compounded. Rows were sized from a column-depth
// estimate while the draw loop stacked a different (larger) slot count whenever a
// row-pinned EAP/GA pair pushed a later item into a higher slot; and the fill
// scale was Math.max(1, ...), so rows could only ever grow — nothing shrank and
// nothing warned when content exceeded the grid.
//
// The bounds below are FIXED numbers taken from the real slide geometry, not
// re-derivations of the implementation's own formula:
//   gridTop    = 1.57"  (0.54 pad + 0.55 title + 0.14 + 0.40 header + 0.08)
//   gridBottom = 6.55"  (6.95 minus a 0.40 legend band)
//   slide      = 7.50" tall
// A bar bottom above gridBottom is inside the grid; above 6.95 is at least still
// on the slide; anything past 7.50 is off the slide entirely.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

const GRID_TOP = 1.57;
const GRID_BOTTOM = 6.55;
const ROW_GAP = 0.1;
const BAR_GAP = 0.09;
// Natural slot height of a typical two-line capability label at ~10pt, which is
// what the generator's metrics produce for the measured shapes below.
const NATURAL_SLOT_H = 0.35;

const PLAN_OPTS = {
  gridTop: GRID_TOP,
  gridBottom: GRID_BOTTOM,
  rowGap: ROW_GAP,
  barGap: BAR_GAP,
};

function planFor(nInitiatives, slotsEach, slotH = NATURAL_SLOT_H) {
  return lib.planRowLayout(
    Array.from({ length: nInitiatives }, () => slotsEach),
    Array.from({ length: nInitiatives }, () => slotH),
    PLAN_OPTS
  );
}

// ---------- slot counts must match what the draw loop stacks ----------

test('a spanAll bar occupies every column so a dated bar cannot cover it', () => {
  const items = [
    { label: 'Undated', spanAll: true, milestones: [{ month: 0, kind: 'TBD' }] },
    { label: 'Dated', milestones: [{ month: 1, kind: 'GA' }] },
  ];
  const { nSlots, slotOfItem } = lib.assignPlanSlots(items, 4);
  assert.deepStrictEqual(slotOfItem, [0, 1]);
  assert.strictEqual(nSlots, 2);
});

test('a row-pinned EAP/GA pair can push nSlots above the deepest column depth', () => {
  // Columns: 0 = Oct, 1 = Nov. Item A occupies both (EAP in Oct, GA in Nov) and
  // is row-pinned to a single slot. Item B also lands in Oct.
  const items = [
    { label: 'A-eap', row: 7, deliveryMonth: 0, milestones: [{ month: 0, kind: 'EAP' }] },
    { label: 'A-ga', row: 7, deliveryMonth: 1, milestones: [{ month: 1, kind: 'GA' }] },
    { label: 'B', deliveryMonth: 1, milestones: [{ month: 1, kind: 'GA' }] },
    { label: 'C', deliveryMonth: 1, milestones: [{ month: 1, kind: 'GA' }] },
  ];
  const { nSlots, slotOfItem } = lib.assignPlanSlots(items, 2);
  // Column 1 (Nov) holds A-ga at slot 0, then B at 1 and C at 2 — three deep.
  assert.deepStrictEqual(slotOfItem, [0, 0, 1, 2]);
  assert.strictEqual(nSlots, 3);
});

test('converging EAP/GA pairs use distinct slots in their shared GA column', () => {
  const items = [
    { row: 'a', milestones: [{ month: 0, kind: 'EAP' }] },
    { row: 'a', milestones: [{ month: 2, kind: 'GA' }] },
    { row: 'b', milestones: [{ month: 1, kind: 'EAP' }] },
    { row: 'b', milestones: [{ month: 2, kind: 'GA' }] },
  ];

  const { nSlots, slotOfItem } = lib.assignPlanSlots(items, 3);

  assert.deepStrictEqual(slotOfItem, [0, 0, 1, 1]);
  assert.strictEqual(nSlots, 2);
});

test('splitPlanInitiative paginates whole capability rows without separating milestones', () => {
  const initiative = {
    name: 'Dense initiative',
    items: [
      { label: 'A EAP', row: 'a' },
      { label: 'A GA', row: 'a' },
      { label: 'B' },
      { label: 'C EAP', row: 'c' },
      { label: 'C GA', row: 'c' },
    ],
  };

  const pages = lib.splitPlanInitiative(
    initiative,
    (candidate) => lib.planItemGroups(candidate).length <= 2
  );

  assert.deepStrictEqual(
    pages.map((page) => page.items.map((item) => item.label)),
    [
      ['A EAP', 'A GA', 'B'],
      ['C EAP', 'C GA'],
    ]
  );
  assert.ok(pages.every((page) => page.name === initiative.name));
});

test('every bar of a row fits inside the row it was sized for', () => {
  const plan = planFor(3, 5);
  plan.rows.forEach((row, i) => {
    const barsBottom = row.stackTop + row.nSlots * row.slotH + BAR_GAP * (row.nSlots - 1);
    assert.ok(
      barsBottom <= row.y + row.h + 1e-9,
      `row ${i}: bars end at ${barsBottom.toFixed(3)} but the row ends at ${(row.y + row.h).toFixed(3)}`
    );
    assert.ok(row.stackTop >= row.y - 1e-9, `row ${i}: bars start above the row`);
  });
});

// ---------- the four measured overflow shapes ----------
// Before the fix these measured (on the real generator) 6.76", 7.78" and 9.83"
// — into the legend, off the slide, and far off the slide respectively.

const SHAPES = [
  { name: '3 initiatives x 5 undated capabilities', rows: 3, slots: 5 },
  { name: '3 initiatives x 6 same-month capabilities', rows: 3, slots: 6 },
  { name: '4 initiatives x 6 same-month capabilities', rows: 4, slots: 6 },
  { name: '4 initiatives x 6 undated capabilities', rows: 4, slots: 6 },
];

for (const shape of SHAPES) {
  test(`${shape.name}: stays inside the grid, or reports that it does not fit`, () => {
    const plan = planFor(shape.rows, shape.slots);
    if (plan.fits) {
      assert.ok(
        plan.maxBarBottom <= GRID_BOTTOM + 1e-9,
        `maxBarBottom ${plan.maxBarBottom.toFixed(3)}" exceeds gridBottom ${GRID_BOTTOM}"`
      );
    } else {
      // Not fitting is allowed — generate.js then spills the initiatives onto a
      // continuation plan slide, or fails loud. What must NEVER happen is a
      // plan that claims to fit while drawing past the grid.
      assert.ok(
        plan.maxBarBottom > GRID_BOTTOM,
        'a plan reported as not fitting must actually overflow'
      );
    }
  });

  test(`${shape.name}: split across slides, every page is inside the grid`, () => {
    // Mirror generate.js's greedy longest-prefix-that-fits pagination.
    let remaining = shape.rows;
    let pages = 0;
    while (remaining > 0) {
      let placed = 0;
      for (let n = remaining; n >= 1; n--) {
        if (planFor(n, shape.slots).fits) {
          placed = n;
          break;
        }
      }
      assert.ok(placed >= 1, `${shape.name}: not even one initiative fits on a slide`);
      const plan = planFor(placed, shape.slots);
      assert.ok(
        plan.maxBarBottom <= GRID_BOTTOM + 1e-9,
        `page ${pages}: maxBarBottom ${plan.maxBarBottom.toFixed(3)}" exceeds ${GRID_BOTTOM}"`
      );
      remaining -= placed;
      pages++;
      assert.ok(pages <= shape.rows, 'pagination must terminate');
    }
  });
}

// ---------- rows must be able to shrink, not only grow ----------

test('a one-bar row is tall enough for the initiative name', () => {
  const plan = planFor(1, 1);
  assert.ok(plan.rows[0].h >= 0.66 - 1e-9);
  assert.ok(plan.rows[0].y + plan.rows[0].h < GRID_BOTTOM - 1);
});

test('a sparse swimlane stays as tall as its bars', () => {
  const plan = planFor(1, 2);
  const row = plan.rows[0];
  const content = row.nSlots * row.slotH + BAR_GAP * (row.nSlots - 1);
  assert.ok(Math.abs(row.h - content) < 1e-6, `row is ${row.h}", bars use ${content}"`);
  assert.ok(row.y + row.h < GRID_BOTTOM - 1, 'one short row must not fill the grid');
});

test('rows shrink when content exceeds the grid instead of growing past it', () => {
  const sparse = planFor(2, 1);
  const dense = planFor(3, 5);
  assert.ok(sparse.scale > 1, 'a sparse slide should scale up to use the space');
  assert.ok(dense.scale < 1, 'a dense slide must be able to scale DOWN');
  assert.ok(dense.slotH[0] < NATURAL_SLOT_H, 'dense rows must actually get shorter bars');
});

test('bar height is never driven below the legible minimum', () => {
  const plan = planFor(4, 20); // hopelessly over-full
  plan.slotH.forEach((h) => assert.ok(h >= lib.PLAN_MIN_SLOT_H - 1e-9));
  assert.strictEqual(plan.fits, false, 'an over-full slide must report that it does not fit');
  assert.ok(plan.maxBarBottom > 7.5, 'this shape would run off the 7.5" slide if drawn');
});

test('a slide with no initiatives is a trivially fitting empty plan', () => {
  const plan = lib.planRowLayout([], [], PLAN_OPTS);
  assert.deepStrictEqual(plan.rows, []);
  assert.strictEqual(plan.fits, true);
});

// ---------- months cross-check (Finding 6) ----------

test('assertMonthsMatch accepts agreeing months and rejects a contradiction', () => {
  const bounds = lib.quarterBounds('2026 Q4');
  assert.doesNotThrow(() => lib.assertMonthsMatch(['Oct', 'Nov', 'Dec'], bounds));
  assert.doesNotThrow(() => lib.assertMonthsMatch(undefined, bounds));
  assert.throws(() => lib.assertMonthsMatch(['Jan', 'Feb', 'Mar'], bounds), /does not match/);
  assert.throws(() => lib.assertMonthsMatch(['Oct', 'Nov'], bounds), /does not match/);
});
