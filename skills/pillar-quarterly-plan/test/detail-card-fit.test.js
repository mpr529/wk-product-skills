// Regression test for the second rendering defect found in a REAL generated deck
// (Sustainability 2026 Q4): a single L2 capability split across several detail
// cards, the later ones titled "<name> (cont.)", which read as extra
// capabilities. There is now exactly ONE card per capability, two cards per
// slide so each card is taller, and text that does not fit is truncated with an
// ellipsis rather than continued.
//
// Driven by the actual pillar data that produced the broken deck. Bounds are
// FIXED numbers transcribed from generate.js's card geometry:
//   first card top y = 1.29 (header page) + 1.28 header + 0.16 gap = 2.73
//   card height      = min(1.55, (6.95 - y - 0.16 * (n - 1)) / n)
//   body text box    = CARD_W - 0.5  = 13.33 - 1.08 - 0.5  = 11.75" wide
//   header text box  = CARD_W - 0.32 = 13.33 - 1.08 - 0.32 = 11.93" wide

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

const DATA = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, 'fixtures', 'pillar_data_sustainability_2026q4.json'),
    'utf8'
  )
);

function liveCapabilities() {
  return DATA.initiatives.flatMap((init) => init.capabilities || []);
}

const DETAIL_BODY_W = 11.75;
const HEADER_BODY_W = 13.33 - 1.08 - 0.32;

// Single-narrative model (Workiva/tpm-utility-apps PR #574): one text block per
// entity — the initiative header shows Vision, each capability card shows Scope.
test('each rendered element carries exactly one narrative text block', () => {
  DATA.initiatives.forEach((init) => {
    lib.detailSlidesFor(init).forEach((page) => {
      assert.deepStrictEqual(
        Object.keys(page).filter((k) => /^header/.test(k)),
        ['headerVision'],
        `${init.key}: the header must carry Vision and nothing else`
      );
      page.capabilities.forEach((capability) => {
        assert.deepStrictEqual(
          Object.keys(capability).filter((k) => /^detail/.test(k)),
          ['detailScope'],
          `${capability.key}: the card must carry Scope and nothing else`
        );
      });
    });
  });
});

test('the live deck renders exactly one detail card per capability', () => {
  const cards = DATA.initiatives.flatMap((init) =>
    lib.detailSlidesFor(init).flatMap((page) => page.capabilities)
  );

  assert.strictEqual(cards.length, liveCapabilities().length);
  assert.strictEqual(cards.length, 13);
  assert.deepStrictEqual(
    cards.map((c) => c.key).sort(),
    liveCapabilities()
      .map((c) => c.key)
      .sort()
  );
  assert.deepStrictEqual(
    cards.filter((c) => /\(cont\.\)\s*$/.test(c.name)),
    [],
    'no capability card may be a "(cont.)" continuation of another card'
  );
});

test('detail cards are two per slide so each card is taller', () => {
  assert.strictEqual(lib.DETAIL_CARDS_PER_SLIDE, 2);
  const cardH = lib.computeDetailCardHeight(2.73, 2, { bottom: 6.95, gap: 0.16, maxH: 1.55 });
  const threeUpH = lib.computeDetailCardHeight(2.73, 3, { bottom: 6.95, gap: 0.16, maxH: 1.55 });
  assert.ok(cardH > threeUpH, `two-up card ${cardH} should be taller than three-up ${threeUpH}`);
  // Bands still cannot overlap at the larger card height.
  const bands = lib.detailCardBands(cardH);
  assert.ok(bands.bodyY >= bands.titleY + bands.titleH - 1e-9);
  assert.ok(bands.footerY >= bands.bodyY + bands.bodyH - 1e-9);
  assert.ok(bands.footerY + bands.footerH <= cardH + 1e-9);
});

test('no live detail text overflows its box', () => {
  const cardH = lib.computeDetailCardHeight(2.73, 2, { bottom: 6.95, gap: 0.16, maxH: 1.55 });
  const bands = lib.detailCardBands(cardH);
  const bodyFontSize = Math.round(10 * bands.fontScale * 10) / 10;
  const headerBox = lib.singleBox(1.28, { topPad: 0.1, bottomPad: 0.1 });

  const check = (text, w, h, fontSize, reserveChars, what) => {
    const fitted = lib.fitTextToBox(text, w, h, fontSize, { reserveChars });
    const probe = reserveChars ? `${'X'.repeat(reserveChars)} ${fitted}` : fitted;
    const m = lib.wrapEstimate(probe, w, fontSize);
    assert.ok(
      m.lines * m.lineH <= h + 1e-9,
      `${what}: ${m.lines} lines at ${fontSize}pt exceed the ${h.toFixed(3)}" box`
    );
    assert.ok(m.maxLineChars <= m.cpl, `${what}: a line is wider than the ${w}" box`);
    assert.ok(fitted === text.trim() || fitted.endsWith('…'), `${what}: cut without ellipsis`);
  };

  DATA.initiatives.forEach((init) => {
    lib.detailSlidesFor(init).forEach((page) => {
      if (page.showHeader) {
        check(page.headerVision, HEADER_BODY_W, headerBox.h, 11, 8, `${init.key} vision`);
      }
      page.capabilities.forEach((capability) => {
        check(
          capability.detailScope,
          DETAIL_BODY_W,
          bands.bodyH,
          bodyFontSize,
          7,
          `${capability.key} scope`
        );
      });
    });
  });
});
