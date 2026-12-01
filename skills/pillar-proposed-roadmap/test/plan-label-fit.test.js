// Regression tests for the two rendering defects found in a REAL generated deck
// (Sustainability 2026 Q4): plan capability labels drawn outside their bars,
// and a single L2 capability split across several detail cards.
//
// Everything here is driven by the actual pillar data that produced the broken
// deck (test/fixtures/pillar_data_sustainability_2026q4.json), not by invented
// strings, and every bound below is a FIXED number transcribed from the slide
// geometry rather than a re-derivation of the implementation's own formula.
//
//   slide width            13.33"
//   content margin  MX      0.54"
//   initiative label chip   2.35"  + 0.10" gutter
//   grid width             13.33 - 0.54 - (0.54 + 2.35 + 0.10) = 9.80"
//   four columns (Oct Nov Dec Later) -> colW 2.45"
//   bar width              colW - 0.18 = 2.27"
//   left text pad          0.11 stripe + 0.10 = 0.21"
//
// There is no TBD column and no Earlier column: an undated capability draws no bar
// at all, and a milestone dated BEFORE the quarter is not drawn. The live pillar
// therefore renders four columns, and every bar is 0.49" wider than at five.
//
// The EAP/GA chip is a FIXED 0.16" x 0.384" on every bar (lib.PLAN_BADGE_H /
// PLAN_BADGE_W) — it no longer scales with the bar's font, so the inline label
// box no longer varies with it either.
//
// Label boxes, matching what generate.js hands to fitBarLabel(), including the
// 0.78 width safety:
//   top-strip layout : 0.78 * (barW - 0.21 - 0.10)         = 1.53"
//   inline-badge     : 0.78 * (barW - 0.21 - 0.18 - 0.384) = 1.17"
//
// Bar heights are capped by PLAN_MAX_SLOT_H (0.6") and floored by
// PLAN_MIN_SLOT_H (0.17"); the live deck draws 0.453" bars. All three are
// exercised.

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

const BAR_W = 2.27; // four columns: (9.80 / 4) - 0.18
const TEXT_PAD_L = 0.21;
const STRIP_LABEL_W = BAR_W - TEXT_PAD_L - 0.1; // 1.96"
// Fixed chip geometry, transcribed rather than re-derived — the test still fails if
// the implementation changes the numbers out from under it, see the guard below.
const BADGE_H = 0.16;
const BADGE_W = 0.384;
const BADGE_FONT = 6;

// Live bar heights seen in the rendered deck, plus the geometry's own floor and
// cap, so the assertions hold across the whole range a bar can take.
const BAR_HEIGHTS = [0.17, 0.3, 0.453, 0.6];

const LONGEST_LABEL = 'Sustainability Tasking Agent (Platform Agent)';

// Mirrors generate.js's planLabelBoxes for the four-column live geometry. The
// badge is the same size in both layouts and at every bar height now, so neither
// box depends on the bar's font any more.
// generate.js fits into 78% of this width. Roboto is wider than the 0.55em
// estimate, and pptxgenjs does not clip, so the fitter has to stop early.
const LABEL_W_SAFETY = 0.78;

function labelBoxes(nBadges, barH) {
  return [
    {
      name: 'inline',
      w: Math.max(0.05, (BAR_W - TEXT_PAD_L - 0.18 - (nBadges ? BADGE_W : 0)) * LABEL_W_SAFETY),
      h: Math.max(0, barH - 0.06),
    },
    {
      name: 'strip',
      w: STRIP_LABEL_W * LABEL_W_SAFETY,
      h: Math.max(0, barH - 0.13 - BADGE_H),
    },
  ];
}

// Independent check that a fitted label is inside its box: estimated line count
// times line height must not exceed the box height, and the widest estimated
// line must not exceed the box width. 0.55 em average glyph width and a 1.2
// line-height multiple are the deck's published text model.
function assertInsideBox(fit, box, what) {
  const lineH = (fit.fontSize * 1.2) / 72;
  const charW = (fit.fontSize * 0.55) / 72;
  const lines = fit.text === '' ? 0 : lib.estLines(fit.text, box.w, fit.fontSize);
  const widest = lib.wrapEstimate(fit.text, box.w, fit.fontSize).maxLineChars;

  assert.ok(
    lines * lineH <= box.h + 1e-9,
    `${what}: ${lines} lines x ${lineH.toFixed(3)}" = ${(lines * lineH).toFixed(3)}" ` +
      `exceeds the ${box.h.toFixed(3)}" box at ${fit.fontSize}pt`
  );
  assert.ok(
    widest * charW <= box.w + 1e-9,
    `${what}: widest line ${widest} chars = ${(widest * charW).toFixed(3)}" ` +
      `exceeds the ${box.w.toFixed(3)}" box at ${fit.fontSize}pt`
  );
  assert.ok(
    fit.fontSize >= 6 && fit.fontSize <= 10,
    `${what}: font ${fit.fontSize}pt out of range`
  );
}

function liveCapabilities() {
  return DATA.initiatives.flatMap((init) => init.capabilities || []);
}

test('the badge geometry this file assumes is the geometry the library publishes', () => {
  // Every bound below is written against these numbers; if the implementation moves
  // them, fail here with a clear message rather than silently testing stale boxes.
  assert.strictEqual(lib.PLAN_BADGE_H, BADGE_H);
  assert.strictEqual(lib.PLAN_BADGE_W, BADGE_W);
  assert.strictEqual(lib.PLAN_BADGE_ASPECT, 2.4);
  assert.strictEqual(lib.PLAN_BADGE_FONT, BADGE_FONT);
});

test('badge text fits inside the fixed chip at the fixed badge font', () => {
  // The chip shrank; its text must still fit it. Checked against the chip itself
  // (0.384" x 0.16"), not against the wider text box generate.js draws around it.
  ['EAP', 'GA'].forEach((kind) => {
    assert.ok(
      lib.textFitsBox(kind, BADGE_W, BADGE_H, BADGE_FONT),
      `"${kind}" does not fit a ${BADGE_W}" x ${BADGE_H}" chip at ${BADGE_FONT}pt`
    );
    assert.strictEqual(lib.estLines(kind, BADGE_W, BADGE_FONT), 1, `"${kind}" must be one line`);
  });
});

test('live data is the four-column Sustainability 2026 Q4 pillar', () => {
  // Four capabilities in this pillar carry a pre-quarter EAP (TPMO-574, TPMO-612,
  // TPMO-675, TPMO-358). None of them may put an Earlier column on the slide.
  const bounds = lib.quarterBounds(DATA.quarter);
  const columns = lib.resolveColumns(DATA.initiatives, bounds);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec', 'Later']);
  assert.strictEqual(DATA.initiatives.length, 5);
  assert.strictEqual(liveCapabilities().length, 13);

  // The bar geometry every bound in this file is written against.
  assert.strictEqual(9.8 / columns.labels.length - 0.18, BAR_W);
});

test('the four pre-quarter-EAP capabilities each render ONE GA-badged bar', () => {
  // TPMO-574 / 612 / 675 have an EAP in Aug or Sep and a GA on Dec 31; TPMO-358 has
  // an Aug EAP and an Oct GA. Under the old Earlier column each drew a row-pinned
  // PAIR. The EAP is now simply not drawn, so each must draw exactly one bar, badged
  // GA, in its GA month — and carry no row pin, because there is no partner to pin to.
  const bounds = lib.quarterBounds(DATA.quarter);
  const columns = lib.resolveColumns(DATA.initiatives, bounds);
  const expected = {
    'TPMO-574': 'Dec',
    'TPMO-612': 'Dec',
    'TPMO-675': 'Dec',
    'TPMO-358': 'Oct',
  };

  Object.entries(expected).forEach(([key, month]) => {
    const capability = liveCapabilities().find((c) => c.key === key);
    assert.ok(capability, `${key} is missing from the live fixture`);
    const eap = (capability.milestones.eap || {}).date;
    assert.ok(eap && eap < bounds.start, `${key} is expected to have a pre-quarter EAP (${eap})`);

    const items = lib.planItemsFor(capability, columns, bounds);
    assert.strictEqual(items.length, 1, `${key} must render exactly one bar, got ${items.length}`);
    assert.deepStrictEqual(
      items[0].milestones.map((m) => m.kind),
      ['GA'],
      `${key} must be GA-badged`
    );
    assert.strictEqual(columns.labels[items[0].column], month, `${key} belongs in ${month}`);
    assert.strictEqual(items[0].row, undefined, `${key} must carry no leftover row pin`);
  });
});

test('no live capability contributes an Earlier bucket to the columns', () => {
  // The column set is built from bucketsForCapability; planItemsFor draws from
  // the same decision. If they ever disagreed, indexOf would throw — assert the
  // agreement directly so the failure names the cause instead of the symptom.
  const bounds = lib.quarterBounds(DATA.quarter);
  liveCapabilities().forEach((capability) => {
    lib.bucketsForCapability(capability, bounds).forEach((bucket) => {
      assert.ok(
        lib.isRenderableBucket(bucket),
        `${capability.key} offered unrenderable bucket "${bucket}"`
      );
    });
  });
});

test('the two undated live capabilities draw no plan bar at all', () => {
  // TPMO-739 / TPMO-740 have neither an EAP nor a GA date, so they are off the
  // plan entirely. They are NOT dropped from the deck: the detail-card and
  // coverage-slide halves of that promise are asserted in the two tests below.
  const bounds = lib.quarterBounds(DATA.quarter);
  const columns = lib.resolveColumns(DATA.initiatives, bounds);

  ['TPMO-739', 'TPMO-740'].forEach((key) => {
    const capability = liveCapabilities().find((c) => c.key === key);
    assert.ok(capability, `${key} is missing from the live fixture`);
    const ms = capability.milestones || {};
    assert.ok(!(ms.eap && ms.eap.date), `${key} is expected to have no EAP date`);
    assert.ok(!(ms.ga && ms.ga.date), `${key} is expected to have no GA date`);
    assert.deepStrictEqual(
      lib.planItemsFor(capability, columns, bounds),
      [],
      `${key} must produce no plan item`
    );
  });

  // 13 capabilities, 11 of them dated. Counted end-to-end so a capability quietly
  // gaining or losing a bar shows up here, not only in the two named checks.
  const items = DATA.initiatives.flatMap((init) =>
    (init.capabilities || []).flatMap((c) => lib.planItemsFor(c, columns, bounds))
  );
  const keysOnPlan = new Set(items.map((it) => it.key));
  assert.strictEqual(keysOnPlan.size, 11, [...keysOnPlan].sort().join(', '));
  assert.ok(!keysOnPlan.has('TPMO-739'));
  assert.ok(!keysOnPlan.has('TPMO-740'));
});

test('the two undated live capabilities each keep a detail card', () => {
  // Dropped from the plan, kept in the deck. detailSlidesFor() is the function
  // generate.js uses to build the detail slides, so this is the card the reader
  // actually gets.
  const carded = DATA.initiatives.flatMap((init) =>
    lib.detailSlidesFor(init).flatMap((page) => page.capabilities.map((c) => c.key))
  );
  ['TPMO-739', 'TPMO-740'].forEach((key) => {
    assert.ok(carded.includes(key), `${key} must have at least one detail card`);
  });
  assert.strictEqual(new Set(carded).size, 13, 'every capability appears on a detail card');
});

test('every live capability with no bar is reported on the coverage slide', () => {
  // capabilitiesWithoutBars is what generate.js renders the block from, and it is
  // derived from the same bucketing that places the bars — so this is a closed
  // loop: every capability absent from the plan is present here, with a reason.
  const bounds = lib.quarterBounds(DATA.quarter);
  const columns = lib.resolveColumns(DATA.initiatives, bounds);
  const withoutBars = lib.capabilitiesWithoutBars(DATA.initiatives, bounds);

  assert.deepStrictEqual(
    withoutBars.map((e) => e.key).sort(),
    ['TPMO-739', 'TPMO-740'],
    'only the two undated capabilities lose every bar in this pillar'
  );
  withoutBars.forEach((entry) => {
    const capability = liveCapabilities().find((c) => c.key === entry.key);
    assert.strictEqual(entry.name, capability.name);
    assert.strictEqual(entry.status, capability.status);
    assert.ok(entry.initiative, `${entry.key} must name its parent initiative`);
    assert.strictEqual(entry.reason, 'no EAP or GA date', `${entry.key} must say why`);
  });

  // Nothing is both off the plan and off this list.
  const barless = liveCapabilities()
    .filter((c) => lib.planItemsFor(c, columns, bounds).length === 0)
    .map((c) => c.key)
    .sort();
  assert.deepStrictEqual(barless, withoutBars.map((e) => e.key).sort());
});

test('the parse-time undated record is a subset of the rendered no-bar block', () => {
  // parse_jira.py records capabilities with NO date at all; the slide's block is the
  // quarter-aware superset. The two are allowed to differ in size but never to
  // disagree — a key in the parse record that is missing from the block would mean a
  // capability reported by the parser and silently absent from the deck.
  const bounds = lib.quarterBounds(DATA.quarter);
  const undated = (DATA.excluded || {}).capabilities_without_dates;
  assert.ok(Array.isArray(undated), 'excluded.capabilities_without_dates must always be present');
  const block = new Set(lib.capabilitiesWithoutBars(DATA.initiatives, bounds).map((e) => e.key));
  undated.forEach((entry) => {
    assert.ok(block.has(entry.key), `${entry.key} is recorded by the parser but not on the slide`);
  });
});

test('every live capability label fits inside its bar, at every bar height', () => {
  const labels = liveCapabilities().map((c) => c.name);
  assert.ok(labels.includes(LONGEST_LABEL));

  BAR_HEIGHTS.forEach((barH) => {
    [0, 1, 2].forEach((nBadges) => {
      labelBoxes(nBadges, barH).forEach((box) => {
        labels.forEach((label) => {
          const fit = lib.fitBarLabel(label, box.w, box.h, { maxFontSize: 10 });
          assertInsideBox(fit, box, `"${label}" @ barH ${barH} / ${box.name} / ${nBadges} badges`);
        });
      });
    });
  });
});

test('the longest live label fits the live bar untruncated, in the layout that wins', () => {
  // 45 characters, the longest capability name in the live pillar.
  //
  // The fitter uses 78% of the geometric box because Roboto is wider than the
  // 0.55em estimate. At that width this label fits at 7.5pt on three lines.
  assert.strictEqual(LONGEST_LABEL.length, 45);
  const [inlineBox, stripBox] = labelBoxes(1, 0.453);
  const inlineFit = lib.fitBarLabel(LONGEST_LABEL, inlineBox.w, inlineBox.h, { maxFontSize: 10 });
  const stripFit = lib.fitBarLabel(LONGEST_LABEL, stripBox.w, stripBox.h, { maxFontSize: 10 });

  // Same choice generate.js's draw loop makes.
  assert.strictEqual(
    lib.betterBarLabelFit(stripFit, inlineFit),
    false,
    'the inline layout must be the one the draw loop picks for this label'
  );
  assert.strictEqual(inlineFit.text, LONGEST_LABEL, 'longest live label must not be truncated');
  assert.strictEqual(inlineFit.truncated, false);
  assert.strictEqual(inlineFit.fontSize, 7.5);
  assert.strictEqual(inlineFit.lines, 3);
  assertInsideBox(inlineFit, inlineBox, 'longest live label');
});

test('NOT ONE label on the live plan is truncated', () => {
  // TIGHTENED, and inverted. At five columns the 72-character NextGen Carbon Phase 2
  // name was the one label that had to be cut, and the bound was "keeps more than 30
  // characters". At four columns it fits whole at 7pt, so the bound is now the
  // strongest available: every bar the live deck draws carries its FULL label.
  //
  // (That particular 72-character name belongs to an undated capability and draws no
  // bar at all now, so it is checked here as a label, not as a bar.)
  const bounds = lib.quarterBounds(DATA.quarter);
  const columns = lib.resolveColumns(DATA.initiatives, bounds);
  const drawn = DATA.initiatives.flatMap((init) =>
    (init.capabilities || []).flatMap((c) => lib.planItemsFor(c, columns, bounds))
  );
  assert.strictEqual(drawn.length, 12, 'the live pillar draws 12 bars');

  drawn.forEach((item) => {
    const [inlineBox, stripBox] = labelBoxes(item.milestones.length, 0.453);
    const inlineFit = lib.fitBarLabel(item.label, inlineBox.w, inlineBox.h, { maxFontSize: 10 });
    const stripFit = lib.fitBarLabel(item.label, stripBox.w, stripBox.h, { maxFontSize: 10 });
    const winner = lib.betterBarLabelFit(stripFit, inlineFit) ? stripFit : inlineFit;
    const box = winner === stripFit ? stripBox : inlineBox;
    assert.strictEqual(
      winner.truncated,
      false,
      `"${item.label}" was truncated to "${winner.text}"`
    );
    assert.strictEqual(winner.text, item.label);
    assertInsideBox(winner, box, `live bar "${item.label}"`);
  });

  const longest = 'NextGen Carbon Phase 2 (Scope 1&2 Expansion + Utility Data Integrations)';
  assert.ok(liveCapabilities().some((c) => c.name === longest));
  assert.strictEqual(longest.length, 72);
  const [box] = labelBoxes(1, 0.453);
  const fit = lib.fitBarLabel(longest, box.w, box.h, { maxFontSize: 10 });
  // 72 characters do not fit the safer box. The ellipsis is the point: the
  // alternative is glyphs painted past the bar.
  assert.strictEqual(fit.truncated, true);
  assert.ok(fit.text.endsWith('\u2026'));
  assert.strictEqual(fit.fontSize, 6);
  assertInsideBox(fit, box, 'longest name of all');
});

test('a label too long for its bar is truncated with an ellipsis, never overflowed', () => {
  // Truncation coverage is NOT dropped just because the live data no longer needs
  // it: a narrow bar must still cut on a word boundary and end in an ellipsis rather
  // than draw outside the shape.
  const box = { w: 0.9, h: 0.2 };
  const long = 'NextGen Carbon Phase 2 (Scope 1&2 Expansion + Utility Data Integrations)';
  const fit = lib.fitBarLabel(long, box.w, box.h, { maxFontSize: 10 });

  assert.strictEqual(fit.truncated, true);
  assert.ok(fit.text.endsWith('…'));
  assert.ok(fit.text.length < long.length);
  assert.ok(long.startsWith(fit.text.slice(0, -1)), 'truncation must be a prefix of the label');
  assert.ok(fit.text.length > 1, 'something of the label must survive');
  assertInsideBox(fit, box, 'truncated label');
});

test('fitBarLabel never returns overflowing text, even in a box too small for anything', () => {
  const fit = lib.fitBarLabel(LONGEST_LABEL, 0.2, 0.05, { maxFontSize: 10 });
  assert.strictEqual(fit.text, '');
  assert.strictEqual(fit.lines, 0);
});

// PLAN_MIN_SLOT_H is a derived figure, not a taste call: it is the height two
// lines of the minimum bar font need. Dropping it back to one line is what used
// to ellipsize every L2 summary past ~40 characters in a dense lane, so pin it
// to the derivation rather than to the number.
test('the minimum bar height holds TWO lines of the smallest bar font', () => {
  const twoLines = (2 * (lib.BAR_LABEL_MIN_FONT * 1.2)) / 72;
  assert.ok(
    lib.PLAN_MIN_SLOT_H >= twoLines,
    `PLAN_MIN_SLOT_H ${lib.PLAN_MIN_SLOT_H}" must hold two ${lib.BAR_LABEL_MIN_FONT}pt lines (${twoLines}")`
  );
  // And it must stay well under the maximum, or every lane would be forced tall.
  assert.ok(lib.PLAN_MIN_SLOT_H < lib.PLAN_MAX_SLOT_H, 'min slot height must stay below the max');
});
