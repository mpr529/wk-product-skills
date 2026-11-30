// Regression guard for detail-slide narrative layout: each capability's Scope
// and each initiative's Vision must fit their allotted boxes at a fixed readable
// font without ellipsis truncation. Long narratives spill to continuation cards
// or header continuations instead.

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

const HEADER_BODY_W = 13.33 - 1.08 - 0.32;

test('each rendered element carries exactly one narrative text block', () => {
  DATA.initiatives.forEach((init) => {
    lib.detailSlidesFor(init).forEach((page) => {
      ['headerVision', 'headerContinuation'].forEach((key) => {
        assert.ok(key in page, `${init.key}: missing ${key} on detail page`);
      });
      page.capabilities.forEach((capability) => {
        const detailFields = Object.keys(capability).filter((k) => /^detail/.test(k));
        assert.ok(detailFields.includes('detailScope'), `${capability.key}: missing detailScope`);
        assert.strictEqual(capability.detailVision, undefined);
      });
    });
  });
});

test('the live deck renders every capability at least once', () => {
  const cards = DATA.initiatives.flatMap((init) =>
    lib.detailSlidesFor(init).flatMap((page) => page.capabilities)
  );
  const keys = cards.map((c) => c.key).sort();
  const live = liveCapabilities()
    .map((c) => c.key)
    .sort();
  live.forEach((key) => {
    assert.ok(keys.includes(key), `${key} must appear on a detail card`);
  });
  assert.strictEqual(new Set(keys).size, live.length);
});

test('no live detail text is truncated with an ellipsis', () => {
  const headerBox = lib.singleBox(lib.DETAIL_HEADER_H, { topPad: 0.1, bottomPad: 0.1 });

  const assertFits = (text, w, h, fontSize, reserveChars, what) => {
    const probe = reserveChars ? `${'X'.repeat(reserveChars)} ${text}` : text;
    assert.ok(
      lib.narrativeFitsInBox(text, w, h, fontSize, { reserveChars }),
      `${what}: narrative does not fit its box`
    );
    const m = lib.wrapEstimate(probe, w, fontSize);
    assert.ok(m.lines * m.lineH <= h + 1e-9, `${what}: ${m.lines} lines exceed the ${h}" box`);
    assert.ok(!text.endsWith('…'), `${what}: must not end with ellipsis`);
  };

  DATA.initiatives.forEach((init) => {
    lib.detailSlidesFor(init).forEach((page) => {
      const cardH = page.cardH || lib.DETAIL_CARD_MAX_H;
      const bands = lib.detailCardBands(cardH);
      if (page.showHeader && page.headerVision) {
        assertFits(
          page.headerVision,
          HEADER_BODY_W,
          headerBox.h,
          lib.DETAIL_HEADER_FONT_SIZE,
          8,
          `${init.key} vision (header chunk)`
        );
      }
      page.capabilities.forEach((capability) => {
        assertFits(
          capability.detailScope,
          lib.DETAIL_BODY_TEXT_W,
          bands.bodyH,
          lib.DETAIL_BODY_FONT_SIZE,
          7,
          `${capability.key} scope`
        );
      });
    });
  });
});

test('continuation scope cards keep the same capability key', () => {
  const scope = `${'Long scope sentence. '.repeat(200)}`.trim();
  const slides = lib.detailSlidesFor({
    name: 'Long',
    capabilities: [{ key: 'TPMO-1', name: 'Cap', scope }],
  });
  const cards = slides.flatMap((p) => p.capabilities);
  assert.ok(cards.length >= 2, 'very long scope should continue onto another card');
  assert.ok(cards.every((c) => c.key === 'TPMO-1'));
  assert.ok(cards.some((c) => c.scopeContinuation));
});
