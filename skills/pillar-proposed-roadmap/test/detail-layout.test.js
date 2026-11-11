const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

// Mirrors the constants generate.js uses when calling into these functions.
const CONTENT_Y = 1.41; // CONTENT_PAD (0.54) + TITLE_H (0.55) + TITLE_GAP (0.32)
const CARD_GAP = 0.16;
const SLIDE_BOTTOM = 6.95;
const HEADER_H = 1.28;

// A closed interval [start, end]. Two intervals overlap when they share more
// than a touching boundary point. EPS absorbs floating-point noise from
// independent additions/subtractions that should land on the same boundary
// (e.g. one box's bottom computed as cardH - footerH, the neighbor's top
// computed as titleH + halfH + gap) without masking a real overlap.
const EPS = 1e-9;
function overlaps(a, b) {
  return a.start < b.end - EPS && b.start < a.end - EPS;
}

function assertNoOverlap(boxes) {
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      assert.ok(
        !overlaps(boxes[i].interval, boxes[j].interval),
        `${boxes[i].name} [${boxes[i].interval.start.toFixed(3)}, ${boxes[i].interval.end.toFixed(3)}] ` +
          `overlaps ${boxes[j].name} [${boxes[j].interval.start.toFixed(3)}, ${boxes[j].interval.end.toFixed(3)}]`
      );
    }
  }
}

// Builds the absolute vertical intervals for every internal box of one
// capability card, the same way buildDetail positions them: card top `cardY`
// plus the band offsets from detailCardBands(cardH).
function cardBoxes(cardY, cardH) {
  const bands = lib.detailCardBands(cardH);
  return [
    {
      name: 'title',
      interval: { start: cardY + bands.titleY, end: cardY + bands.titleY + bands.titleH },
    },
    {
      // Single-narrative model (PR #574): one body band per card, holding the
      // capability's Scope. It takes the room the old vision/scope pair shared.
      name: 'body',
      interval: { start: cardY + bands.bodyY, end: cardY + bands.bodyY + bands.bodyH },
    },
    {
      name: 'footer',
      interval: { start: cardY + bands.footerY, end: cardY + bands.footerY + bands.footerH },
    },
  ];
}

function headerBoxes(headerY) {
  // The header holds one box now: the initiative's Vision.
  const box = lib.singleBox(HEADER_H, { topPad: 0.1, bottomPad: 0.1 });
  return [
    {
      name: 'header-vision',
      interval: { start: headerY + box.y, end: headerY + box.y + box.h },
    },
  ];
}

for (const showHeader of [false, true]) {
  for (const count of [1, 2, 3]) {
    test(`detail slide geometry: showHeader=${showHeader}, ${count} card(s)`, () => {
      let y = CONTENT_Y - 0.12;
      const allBoxes = [];

      if (showHeader) {
        const hb = headerBoxes(y);
        allBoxes.push(...hb);
        // The header's own box must stay inside the header card.
        hb.forEach((b) => {
          assert.ok(b.interval.start >= y - 1e-9, `${b.name} starts above header card top`);
          assert.ok(
            b.interval.end <= y + HEADER_H + 1e-9,
            `${b.name} extends past header card bottom`
          );
        });
        y += HEADER_H + CARD_GAP;
      }

      const cardH = lib.computeDetailCardHeight(y, count, {
        bottom: SLIDE_BOTTOM,
        gap: CARD_GAP,
        maxH: 1.55,
      });
      assert.ok(cardH > 0, 'cardH must be positive');

      for (let i = 0; i < count; i++) {
        const cardY = lib.detailCardY(y, i, cardH, CARD_GAP);
        const boxes = cardBoxes(cardY, cardH);

        // Every box for this card stays within the card's own bounds.
        boxes.forEach((b) => {
          assert.ok(
            b.interval.start >= cardY - 1e-9,
            `${b.name} (card ${i}) starts above its card top`
          );
          assert.ok(
            b.interval.end <= cardY + cardH + 1e-9,
            `${b.name} (card ${i}) extends past its card bottom (this is the ` +
              `body/date-row overlap regression Finding 1 guards against)`
          );
        });

        allBoxes.push(...boxes.map((b) => ({ name: `${b.name}#${i}`, interval: b.interval })));
      }

      // No two boxes anywhere on the slide overlap vertically.
      assertNoOverlap(allBoxes);

      // The last card stays above the slide's bottom bound.
      const lastCardY = lib.detailCardY(y, count - 1, cardH, CARD_GAP);
      assert.ok(
        lastCardY + cardH <= SLIDE_BOTTOM + 1e-9,
        `last card bottom (${(lastCardY + cardH).toFixed(3)}) exceeds slide bound (${SLIDE_BOTTOM})`
      );
    });
  }
}

test('detailCardBands shrinks font instead of overlapping when the middle band is starved', () => {
  // A pathologically short card: title + footer bands alone consume most of it,
  // leaving a starved-but-nonzero body band for the Scope block.
  const cardH = 0.9; // titleH .3 + footerH .32 + only .28 left for the body
  const bands = lib.detailCardBands(cardH);
  assert.ok(bands.middleH < lib.DETAIL_MIN_MIDDLE_H, 'test setup should starve the middle band');
  assert.ok(bands.fontScale < 1, 'fontScale should shrink below 1 when middle band is too small');
  assert.ok(
    bands.fontScale >= lib.DETAIL_MIN_FONT_SCALE,
    'fontScale should not go below the floor'
  );
  // Even starved, the derived boxes must not overlap or escape the card.
  const boxes = cardBoxes(0, cardH);
  assertNoOverlap(boxes);
  boxes.forEach((b) => {
    assert.ok(b.interval.start >= -1e-9);
    assert.ok(b.interval.end <= cardH + 1e-9);
  });
});

test('detailCardBands never produces a negative-height middle band', () => {
  const bands = lib.detailCardBands(0.1); // smaller than titleH + footerH
  assert.ok(bands.bodyH >= 0);
  assert.ok(bands.middleH >= 0);
});

// Single-narrative model: the one body block gets the whole middle band —
// the room the old vision + scope boxes shared, plus the gap between them.
test('the body band is the whole middle band, not half of it', () => {
  const cardH = lib.computeDetailCardHeight(2.73, 2, { bottom: 6.95, gap: CARD_GAP, maxH: 1.55 });
  const bands = lib.detailCardBands(cardH);
  assert.strictEqual(bands.bodyY, bands.titleY + bands.titleH);
  assert.strictEqual(bands.bodyH, bands.middleH);
  assert.strictEqual(bands.bodyY + bands.bodyH, bands.footerY);
  assert.strictEqual(bands.visionH, undefined);
  assert.strictEqual(bands.scopeH, undefined);
});

// ---------- Coverage slide block sizing ----------
// Finding 5: blocks used to be sized as equal quarters of the slide, so every
// category showed at most 4 keys plus "+N more" while empty categories each
// burned a full quarter rendering "None". Blocks are now sized to the lines they
// hold and spill onto a continuation slide. Bounds below are fixed numbers, not
// re-derivations of the implementation's formula.

const COVERAGE_TOP = CONTENT_Y - 0.12; // 1.29

function coverageBoxes(pageBlocks) {
  return pageBlocks.map((b, i) => ({
    name: `block#${i} ${b.heading}`,
    interval: { start: b.y, end: b.y + b.h },
  }));
}

test('coverage blocks never overlap and never pass the slide bound', () => {
  const blocks = [
    { heading: 'A', lines: [] },
    { heading: 'B', lines: ['b1'] },
    { heading: 'C', lines: Array.from({ length: 12 }, (_, i) => `C-${i}`) },
    { heading: 'D', lines: Array.from({ length: 12 }, (_, i) => `D-${i}`) },
  ];
  const pages = lib.planCoverageBlocks(blocks, {
    y: COVERAGE_TOP,
    bottom: SLIDE_BOTTOM,
    gap: CARD_GAP,
  });
  assert.ok(pages.length >= 1);
  pages.forEach((pageBlocks) => {
    assertNoOverlap(coverageBoxes(pageBlocks));
    pageBlocks.forEach((b) => {
      assert.ok(b.y >= COVERAGE_TOP - 1e-9, `block starts above ${COVERAGE_TOP}`);
      assert.ok(
        b.y + b.h <= SLIDE_BOTTOM + 1e-9,
        `block bottom ${(b.y + b.h).toFixed(3)} exceeds slide bound ${SLIDE_BOTTOM}`
      );
    });
  });
});

test('every excluded key is reachable: a 12-line category is spilled, never truncated', () => {
  const lines = Array.from({ length: 12 }, (_, i) => `TPMO-90${String(i).padStart(2, '0')}`);
  const blocks = [
    { heading: 'Initiatives excluded by status', lines: [] },
    { heading: 'Initiatives with no eligible capabilities', lines: [] },
    { heading: 'Capabilities excluded by status', lines },
    { heading: 'Active capabilities under an excluded initiative', lines },
  ];
  const pages = lib.planCoverageBlocks(blocks, {
    y: COVERAGE_TOP,
    bottom: SLIDE_BOTTOM,
    gap: CARD_GAP,
  });
  const rendered = pages.flat().flatMap((b) => b.lines);
  lines.forEach((key) => {
    assert.strictEqual(
      rendered.filter((l) => l === key).length,
      2,
      `${key} must appear once in each of the two 12-line categories`
    );
  });
  assert.ok(
    !rendered.some((l) => /^\+\d+ more$/.test(l)),
    'nothing may be summarised away as "+N more" — every key must be rendered'
  );
});

test('an empty category takes a heading and one line, not an equal share of the slide', () => {
  const big = Array.from({ length: 20 }, (_, i) => `X-${i}`);
  const pages = lib.planCoverageBlocks(
    [
      { heading: 'empty', lines: [] },
      { heading: 'big', lines: big },
    ],
    { y: COVERAGE_TOP, bottom: SLIDE_BOTTOM, gap: CARD_GAP, maxExtra: 0 }
  );
  const emptyBlock = pages[0][0];
  const bigBlock = pages[0][1];
  assert.deepStrictEqual(emptyBlock.lines, ['None']);
  // An equal two-way split of the 5.66" of available space would be ~2.75" each.
  // The empty block must be far smaller than that.
  assert.ok(
    emptyBlock.h < 1.0,
    `empty block height ${emptyBlock.h.toFixed(3)}" should be well under 1"`
  );
  assert.ok(
    bigBlock.h > emptyBlock.h * 2,
    'a 20-line category must get much more room than an empty one'
  );
});

test('continuation blocks keep the category heading and its true total', () => {
  const lines = Array.from({ length: 60 }, (_, i) => `Y-${i}`);
  const pages = lib.planCoverageBlocks([{ heading: 'Huge', lines }], {
    y: COVERAGE_TOP,
    bottom: SLIDE_BOTTOM,
    gap: CARD_GAP,
  });
  assert.ok(pages.length >= 2, '60 lines must spill onto at least two slides');
  const flat = pages.flat();
  assert.strictEqual(flat[0].isContinuation, false);
  flat.slice(1).forEach((b) => assert.strictEqual(b.isContinuation, true));
  flat.forEach((b) => {
    assert.strictEqual(b.heading, 'Huge');
    assert.strictEqual(b.totalLines, 60);
  });
  assert.deepStrictEqual(
    flat.flatMap((b) => b.lines),
    lines
  );
});

test('coverageBlockNaturalHeight gives an empty block room for exactly one line', () => {
  const empty = lib.coverageBlockNaturalHeight(0);
  const one = lib.coverageBlockNaturalHeight(1);
  assert.strictEqual(empty, one);
  // heading 0.44 + one 10pt line (0.1667) + 0.1 bottom pad
  assert.ok(Math.abs(empty - 0.7067) < 0.001, `expected ~0.707", got ${empty}`);
});
