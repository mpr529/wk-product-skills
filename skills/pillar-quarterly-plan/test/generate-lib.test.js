const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const lib = require(path.join(__dirname, '..', 'scripts', 'generate-lib.js'));

const BOUNDS = lib.quarterBounds('2026 Q4');

function cap(overrides) {
  return Object.assign(
    {
      key: 'TPMO-403',
      name: 'Agent Studio',
      status: 'In Progress',
      milestones: {
        c0: { date: null, display: '—' },
        eap: { date: null, display: '—' },
        beta: { date: null, display: '—' },
        ga: { date: null, display: '—' },
      },
    },
    overrides
  );
}

test('quarterBounds derives months and calendar bounds', () => {
  assert.deepStrictEqual(BOUNDS.months, ['Oct', 'Nov', 'Dec']);
  assert.strictEqual(BOUNDS.start, '2026-10-01');
  assert.strictEqual(BOUNDS.end, '2026-12-31');
  assert.strictEqual(BOUNDS.year, 2026);
  assert.strictEqual(BOUNDS.quarter, 4);
});

test('quarterBounds handles Q1', () => {
  const q1 = lib.quarterBounds('2027 Q1');
  assert.deepStrictEqual(q1.months, ['Jan', 'Feb', 'Mar']);
  assert.strictEqual(q1.end, '2027-03-31');
});

test('quarterBounds handles Q2', () => {
  const q2 = lib.quarterBounds('2026 Q2');
  assert.deepStrictEqual(q2.months, ['Apr', 'May', 'Jun']);
  assert.strictEqual(q2.start, '2026-04-01');
  assert.strictEqual(q2.end, '2026-06-30');
});

test('quarterBounds handles Q3', () => {
  const q3 = lib.quarterBounds('2026 Q3');
  assert.deepStrictEqual(q3.months, ['Jul', 'Aug', 'Sep']);
  assert.strictEqual(q3.start, '2026-07-01');
  assert.strictEqual(q3.end, '2026-09-30');
});

test('quarterBounds rejects garbage', () => {
  assert.throws(() => lib.quarterBounds('someday'), /quarter/i);
});

test('bucketOf maps dates to month index or an overflow bucket', () => {
  assert.strictEqual(lib.bucketOf('2026-10-01', BOUNDS), 0);
  assert.strictEqual(lib.bucketOf('2026-10-15', BOUNDS), 0);
  assert.strictEqual(lib.bucketOf('2026-11-01', BOUNDS), 1);
  assert.strictEqual(lib.bucketOf('2026-12-31', BOUNDS), 2);
  assert.strictEqual(lib.bucketOf('2027-01-01', BOUNDS), 'later');
  // 'earlier' and 'undated' are SENTINELS, not columns: resolveColumns registers
  // neither, and indexOf() throws on both (asserted below). bucketOf still reports
  // them so callers can tell the two apart.
  assert.strictEqual(lib.bucketOf('2026-09-30', BOUNDS), 'earlier');
  assert.strictEqual(lib.bucketOf(null, BOUNDS), 'undated');
  assert.strictEqual(lib.isRenderableBucket(0), true);
  assert.strictEqual(lib.isRenderableBucket('later'), true);
  assert.strictEqual(lib.isRenderableBucket('earlier'), false);
  assert.strictEqual(lib.isRenderableBucket('undated'), false);
});

test('resolveColumns renders only the overflow columns that are used', () => {
  const initiatives = [
    { capabilities: [cap({ milestones: { ...cap().milestones, ga: { date: '2026-11-10' } } })] },
  ];
  const columns = lib.resolveColumns(initiatives, BOUNDS);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec']);
});

test('Later is the only overflow column, and it comes last', () => {
  // Capability A is dated entirely BEFORE the quarter and capability C is undated;
  // neither contributes to the column set. Later is here only because capability B
  // is genuinely scheduled after the quarter. There is no Earlier column at all, so
  // the quarter's three months plus Later are the whole set.
  const initiatives = [
    {
      capabilities: [
        cap({ key: 'A', milestones: { ...cap().milestones, ga: { date: '2026-08-01' } } }),
        cap({ key: 'B', milestones: { ...cap().milestones, ga: { date: '2027-03-01' } } }),
        cap({ key: 'C' }),
      ],
    },
  ];
  const columns = lib.resolveColumns(initiatives, BOUNDS);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec', 'Later']);
  assert.ok(!columns.labels.includes('Earlier'), 'Earlier must never be rendered');
  assert.strictEqual(columns.indexOf(0), 0);
  assert.strictEqual(columns.indexOf('later'), 3);
  // Neither sentinel aliases onto a real column, Later included.
  assert.throws(() => columns.indexOf('undated'), /Column bucket "undated" was not resolved/);
  assert.throws(() => columns.indexOf('earlier'), /Column bucket "earlier" was not resolved/);
});

test('a pre-quarter date alone never creates a column', () => {
  // The ONLY date in this pillar is before the quarter. If pre-quarter dates could
  // still reach resolveColumns this would render a fifth column with nothing in it,
  // which is the regression this guards. Three month columns, no Later either.
  const preQuarterOnly = cap({
    key: 'P',
    milestones: { ...cap().milestones, eap: { date: '2026-07-01' }, ga: { date: '2026-09-30' } },
  });
  const columns = lib.resolveColumns([{ capabilities: [preQuarterOnly] }], BOUNDS);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec']);
  assert.deepStrictEqual(lib.bucketsForCapability(preQuarterOnly, BOUNDS), []);
  assert.deepStrictEqual(lib.planItemsFor(preQuarterOnly, columns, BOUNDS), []);
});

test('a capability dated entirely before the quarter renders no bar and IS reported', () => {
  // Both of its dates precede the quarter, so it loses every bar. That is exactly
  // the case that must not vanish: it has to land in the coverage block, with a
  // reason that says why, and keep its detail card.
  const gone = cap({
    key: 'GONE',
    name: 'Shipped Last Quarter',
    milestones: { ...cap().milestones, eap: { date: '2026-08-01' }, ga: { date: '2026-09-15' } },
  });
  const kept = cap({ key: 'K', milestones: { ...cap().milestones, ga: { date: '2026-11-10' } } });
  const initiatives = [{ key: 'TPMO-1', name: 'Init', capabilities: [gone, kept] }];
  const columns = lib.resolveColumns(initiatives, BOUNDS);

  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec']);
  assert.deepStrictEqual(lib.planItemsFor(gone, columns, BOUNDS), []);

  const withoutBars = lib.capabilitiesWithoutBars(initiatives, BOUNDS);
  assert.deepStrictEqual(withoutBars, [
    {
      initiative: 'TPMO-1',
      key: 'GONE',
      name: 'Shipped Last Quarter',
      status: 'In Progress',
      reason: 'EAP and GA both dated before the quarter',
    },
  ]);

  // ... and it still gets its detail card.
  const carded = lib
    .detailSlidesFor(initiatives[0])
    .flatMap((p) => p.capabilities.map((c) => c.key));
  assert.deepStrictEqual(carded.sort(), ['GONE', 'K']);
});

test('noBarReason names the reason, and is null whenever a bar is drawn', () => {
  const r = (overrides) => lib.noBarReason(cap(overrides), BOUNDS);
  assert.strictEqual(r({}), 'no EAP or GA date');
  assert.strictEqual(
    r({ milestones: { ...cap().milestones, eap: { date: '2026-08-01' } } }),
    'EAP dated before the quarter'
  );
  assert.strictEqual(
    r({ milestones: { ...cap().milestones, ga: { date: '2026-08-01' } } }),
    'GA dated before the quarter'
  );
  assert.strictEqual(
    r({
      milestones: { ...cap().milestones, eap: { date: '2026-08-01' }, ga: { date: '2026-09-01' } },
    }),
    'EAP and GA both dated before the quarter'
  );
  // A pre-quarter EAP does NOT make a capability barless when its GA is in quarter.
  assert.strictEqual(
    r({
      milestones: { ...cap().milestones, eap: { date: '2026-08-01' }, ga: { date: '2026-12-01' } },
    }),
    null
  );
  assert.strictEqual(r({ milestones: { ...cap().milestones, ga: { date: '2027-05-01' } } }), null);
});

test('a pre-quarter EAP with an in-quarter GA renders ONE GA-badged bar', () => {
  // The shape every live capability with a pre-quarter EAP takes. The EAP is simply
  // not drawn; what must NOT happen is a row-pinned pair whose EAP half has no
  // column, or two bars for one capability.
  const capability = cap({
    milestones: {
      c0: { date: null },
      eap: { date: '2026-08-31' },
      beta: { date: null },
      ga: { date: '2026-12-31' },
    },
  });
  const columns = lib.resolveColumns([{ capabilities: [capability] }], BOUNDS);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec']);

  const items = lib.planItemsFor(capability, columns, BOUNDS);
  assert.strictEqual(items.length, 1, 'exactly one bar');
  assert.deepStrictEqual(
    items[0].milestones.map((m) => m.kind),
    ['GA']
  );
  assert.strictEqual(items[0].column, 2, 'drawn in the GA column');
  assert.strictEqual(items[0].row, undefined, 'a lone bar must carry no row pin');
});

test('an undated capability does not conjure a Later column', () => {
  // Nothing here is scheduled after the quarter; the only candidate for Later is
  // the undated capability, which no longer asks for one. A Later column appearing
  // with no bar in it is exactly the regression this guards.
  const undated = cap({ key: 'U' });
  const inQuarter = cap({
    key: 'Q',
    milestones: { ...cap().milestones, ga: { date: '2026-11-10' } },
  });
  const columns = lib.resolveColumns([{ capabilities: [undated, inQuarter] }], BOUNDS);
  assert.deepStrictEqual(columns.labels, ['Oct', 'Nov', 'Dec']);
  assert.deepStrictEqual(lib.bucketsForCapability(undated, BOUNDS), []);
  assert.deepStrictEqual(lib.planItemsFor(undated, columns, BOUNDS), []);
});

test('an initiative whose every capability is undated yields an empty swimlane', () => {
  // The plan still draws the initiative's lane; it simply holds no bars. The
  // measurement path must survive an empty item list rather than dividing by zero
  // or throwing, so assert the whole plan, not just the item count.
  const allUndated = [cap({ key: 'U1' }), cap({ key: 'U2' })];
  const dated = cap({ key: 'D', milestones: { ...cap().milestones, ga: { date: '2026-11-10' } } });
  const columns = lib.resolveColumns(
    [{ capabilities: allUndated }, { capabilities: [dated] }],
    BOUNDS
  );
  const items = allUndated.flatMap((c) => lib.planItemsFor(c, columns, BOUNDS));
  assert.deepStrictEqual(items, []);

  const slots = lib.assignPlanSlots(items, columns.labels.length);
  assert.strictEqual(slots.nSlots, 1, 'an empty lane still reserves one slot of height');
  assert.deepStrictEqual(slots.colOfItem, []);
  const plan = lib.planRowLayout([slots.nSlots, 1], [0.15, 0.15]);
  assert.ok(plan.fits, 'a page with an empty lane must still fit');
  assert.strictEqual(plan.rows.length, 2);
  plan.rows.forEach((row) => assert.ok(row.h > 0 && Number.isFinite(row.h), `row h ${row.h}`));
});

test('indexOf throws for a bucket that was not registered as a column', () => {
  // Built from an initiatives list whose every capability lands inside the quarter,
  // so no overflow bucket is registered.
  const columns = lib.resolveColumns(
    [{ capabilities: [cap({ milestones: { ...cap().milestones, ga: { date: '2026-11-10' } } })] }],
    BOUNDS
  );
  assert.throws(() => columns.indexOf('later'), /Column bucket "later" was not resolved/);
  assert.throws(() => columns.indexOf('undated'), /Column bucket "undated" was not resolved/);
  // 'earlier' is unresolvable under EVERY column set, not merely this one: if a
  // pre-quarter milestone ever leaked through to planItemsFor, this is the throw
  // that fires instead of a stray bar landing in an arbitrary column.
  assert.throws(() => columns.indexOf('earlier'), /Column bucket "earlier" was not resolved/);
  assert.throws(() => columns.indexOf('tbd'), /Column bucket "tbd" was not resolved/);
});

test('EAP and GA in different columns split into two items sharing a row', () => {
  const capability = cap({
    milestones: {
      c0: { date: null },
      eap: { date: '2026-10-15' },
      beta: { date: null },
      ga: { date: '2026-12-01' },
    },
  });
  const columns = lib.resolveColumns([{ capabilities: [capability] }], BOUNDS);
  const items = lib.planItemsFor(capability, columns, BOUNDS);
  assert.strictEqual(items.length, 2);
  assert.strictEqual(items[0].milestones[0].kind, 'EAP');
  assert.strictEqual(items[0].column, 0);
  assert.strictEqual(items[1].milestones[0].kind, 'GA');
  assert.strictEqual(items[1].column, 2);
  assert.strictEqual(items[0].row, items[1].row);
});

test('EAP and GA in the same column render one GA-badged item', () => {
  const capability = cap({
    milestones: {
      c0: { date: null },
      eap: { date: '2026-10-05' },
      beta: { date: null },
      ga: { date: '2026-10-28' },
    },
  });
  const columns = lib.resolveColumns([{ capabilities: [capability] }], BOUNDS);
  const items = lib.planItemsFor(capability, columns, BOUNDS);
  assert.strictEqual(items.length, 1);
  assert.deepStrictEqual(
    items[0].milestones.map((m) => m.kind),
    ['GA']
  );
  assert.strictEqual(items[0].column, 0);
});

test('GA only and EAP only render one item; neither renders none', () => {
  const gaOnlyCap = cap({
    milestones: { c0: {}, eap: { date: null }, beta: {}, ga: { date: '2026-11-01' } },
  });
  const eapOnlyCap = cap({
    milestones: { c0: {}, eap: { date: '2026-11-01' }, beta: {}, ga: { date: null } },
  });
  const neitherCap = cap();
  const columns = lib.resolveColumns(
    [{ capabilities: [gaOnlyCap, eapOnlyCap, neitherCap] }],
    BOUNDS
  );

  const gaOnly = lib.planItemsFor(gaOnlyCap, columns, BOUNDS);
  assert.strictEqual(gaOnly.length, 1);
  assert.strictEqual(gaOnly[0].milestones[0].kind, 'GA');

  const eapOnly = lib.planItemsFor(eapOnlyCap, columns, BOUNDS);
  assert.strictEqual(eapOnly.length, 1);
  assert.strictEqual(eapOnly[0].milestones[0].kind, 'EAP');

  // A capability with neither date produces NO item at all — no bar on the plan.
  // It keeps its detail card and is reported on the coverage slide instead.
  assert.deepStrictEqual(lib.planItemsFor(neitherCap, columns, BOUNDS), []);
});

test('item labels carry the capability name', () => {
  // Needs a date: an undated capability produces no item to carry a label.
  const capability = cap({ milestones: { ...cap().milestones, ga: { date: '2026-11-10' } } });
  const columns = lib.resolveColumns([{ capabilities: [capability] }], BOUNDS);
  assert.strictEqual(lib.planItemsFor(capability, columns, BOUNDS)[0].label, 'Agent Studio');
});

test('statusStripe and statusLabel cover every eligible status', () => {
  assert.strictEqual(lib.statusStripe('In Progress'), '1E7A34');
  assert.strictEqual(lib.statusStripe('Scoping'), 'B5610A');
  assert.strictEqual(lib.statusStripe('Discovery'), 'B5610A');
  assert.strictEqual(lib.statusStripe('Prioritized To Do'), '6B7280');
  assert.strictEqual(lib.statusStripe('Not Started'), '6B7280');
  assert.strictEqual(lib.statusStripe('On Hold'), 'A33B32');
  assert.strictEqual(lib.statusLabel('In Progress'), 'In Progress');
  assert.strictEqual(lib.statusLabel('Prioritized To Do'), 'Prioritized');
  assert.strictEqual(lib.statusLabel('Not Started'), 'Not started');
  assert.strictEqual(lib.statusLabel('On Hold'), 'On hold');
});

test('paginate chunks into pages of the given size', () => {
  assert.deepStrictEqual(lib.paginate([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
});

test('paginate produces no trailing empty page on an exact multiple', () => {
  assert.deepStrictEqual(lib.paginate([1, 2, 3, 4], 2), [
    [1, 2],
    [3, 4],
  ]);
});

test('paginate rejects a page size below 1 instead of hanging', () => {
  assert.throws(() => lib.paginate([1, 2], 0), /page size of at least 1/);
  assert.throws(() => lib.paginate([1, 2], -3), /page size of at least 1/);
});

// Superseded by the one-card-per-capability rule. splitDetailText() and
// expandCapabilityDetail() are gone: a capability whose text ran long used to
// become a second "<name> (cont.)" CARD, which read as a second capability.
// Long text is now truncated with an ellipsis inside a single, taller card.
test('detailSlidesFor emits exactly one card per capability, never a (cont.) card', () => {
  const scope = 'S'.repeat(370);
  const slides = lib.detailSlidesFor(
    {
      name: 'Long text',
      capabilities: [cap({ key: 'A', scope }), cap({ key: 'B', scope })],
    },
    3
  );
  const cards = slides.flatMap((slide) => slide.capabilities);

  assert.strictEqual(cards.length, 2);
  assert.ok(cards.every((card) => !/\(cont\.\)$/.test(card.name)));
  assert.strictEqual(cards[0].detailScope, scope);
});

// Single-narrative model (Workiva/tpm-utility-apps PR #574): a capability card
// carries exactly ONE text block, its Scope. There is no capability vision.
test('a detail card exposes exactly one narrative field: detailScope', () => {
  const slides = lib.detailSlidesFor(
    { name: 'One block', capabilities: [cap({ key: 'A', scope: 'the scope' })] },
    2
  );
  const card = slides[0].capabilities[0];
  assert.strictEqual(card.detailScope, 'the scope');
  const narrativeFields = Object.keys(card).filter((k) => /^detail/.test(k));
  assert.deepStrictEqual(narrativeFields, ['detailScope']);
  assert.strictEqual(card.detailVision, undefined);
});

test('a capability with neither scope nor scope_raw falls back to the placeholder', () => {
  const slides = lib.detailSlidesFor({ name: 'Bare', capabilities: [cap({ key: 'A' })] }, 2);
  assert.strictEqual(slides[0].capabilities[0].detailScope, 'Not documented in Jira');
});

// Superseded likewise: a long INITIATIVE vision no longer spawns dedicated
// header-only continuation slides. The header renders once, truncated to its box.
test('detailSlidesFor renders the initiative header once, on the first slide only', () => {
  const vision = 'V'.repeat(700);
  const slides = lib.detailSlidesFor(
    {
      name: 'Long header',
      vision,
      capabilities: [cap({ key: 'A' }), cap({ key: 'B' }), cap({ key: 'C' })],
    },
    2
  );

  assert.strictEqual(slides.filter((slide) => slide.showHeader).length, 1);
  assert.strictEqual(slides[0].showHeader, true);
  assert.strictEqual(slides[0].headerVision, vision);
  assert.ok(slides.slice(1).every((slide) => slide.showHeader === false));
});

// Single-narrative model: an initiative header carries exactly ONE text block,
// its Vision. There is no initiative scope.
test('the initiative header exposes exactly one narrative field: headerVision', () => {
  const slides = lib.detailSlidesFor(
    { name: 'One block', vision: 'the vision', capabilities: [cap({ key: 'A' })] },
    2
  );
  const headerFields = Object.keys(slides[0]).filter((k) => /^header/.test(k));
  assert.deepStrictEqual(headerFields, ['headerVision']);
  assert.strictEqual(slides[0].headerVision, 'the vision');
  assert.strictEqual(slides[0].headerScope, undefined);
});

test('detailSlidesFor tolerates a missing capabilities key', () => {
  const slides = lib.detailSlidesFor({ name: 'No key' }, 3);
  assert.strictEqual(slides.length, 1);
  assert.deepStrictEqual(slides[0].capabilities, []);
});

test('paginate returns one empty page for no items', () => {
  assert.deepStrictEqual(lib.paginate([], 3), [[]]);
});

test('detailSlidesFor marks the first page as the header page', () => {
  const initiative = {
    name: 'AI Platform',
    capabilities: [cap({ key: 'A' }), cap({ key: 'B' }), cap({ key: 'C' }), cap({ key: 'D' })],
  };
  const slides = lib.detailSlidesFor(initiative, 3);
  assert.strictEqual(slides.length, 2);
  assert.strictEqual(slides[0].title, 'AI Platform');
  assert.strictEqual(slides[0].showHeader, true);
  assert.strictEqual(slides[0].isContinuation, false);
  assert.strictEqual(slides[0].capabilities.length, 3);
  assert.strictEqual(slides[1].title, 'AI Platform (cont.)');
  assert.strictEqual(slides[1].showHeader, false);
  assert.strictEqual(slides[1].isContinuation, true);
  assert.strictEqual(slides[1].capabilities.length, 1);
});

test('detailSlidesFor packs continuations tighter and avoids a one-card tail', () => {
  const capabilities = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => cap({ key: `C${n}` }));
  const slides = lib.detailSlidesFor({ name: 'Pack', capabilities }, 3, 4);
  assert.deepStrictEqual(
    slides.map((slide) => slide.capabilities.length),
    [3, 3, 2]
  );
  assert.ok(slides.slice(1).every((slide) => slide.capabilities.length >= 2));
});

test('detailSlidesFor without a continuation size keeps one page size', () => {
  const capabilities = [1, 2, 3, 4, 5].map((n) => cap({ key: `C${n}` }));
  const slides = lib.detailSlidesFor({ name: 'Even', capabilities }, 2);
  assert.deepStrictEqual(
    slides.map((slide) => slide.capabilities.length),
    [2, 2, 1]
  );
});

test('detailSlidesFor still produces one slide when there are no capabilities', () => {
  const slides = lib.detailSlidesFor({ name: 'Empty', capabilities: [] }, 3);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].showHeader, true);
  assert.deepStrictEqual(slides[0].capabilities, []);
});

// The `Later` column spans everything after the quarter, so its badge should say
// what the NEXT major milestone is, not the biggest eventual one. Inside the
// quarter a month column is the delivery month, so GA still supersedes there.
function laterCols() {
  const b = lib.quarterBounds('2026 Q4');
  const cols = lib.resolveColumns(
    [{ capabilities: [{ milestones: { eap: { date: '2027-01-01' }, ga: { date: '2027-02-01' } } }] }],
    b,
  );
  return { b, cols };
}
function badgesFor(eap, ga) {
  const { b, cols } = laterCols();
  const capability = {
    key: 'K',
    name: 'N',
    status: 'In Progress',
    milestones: { c0: {}, eap: { date: eap }, beta: {}, ga: { date: ga } },
  };
  return lib.planItemsFor(capability, cols, b).map((i) => i.milestones.map((m) => m.kind).join('+'));
}

test('Later shows EAP when EAP is the next milestone before GA', () => {
  // TPMO-36 (2027-02-28 EAP / 2027-04-30 GA) and TPMO-236 render this way.
  assert.deepStrictEqual(badgesFor('2027-01-01', '2027-02-01'), ['EAP']);
});

test('Later still shows GA when EAP and GA share a date', () => {
  // TPMO-1047 — there is no "next" milestone to prefer.
  assert.deepStrictEqual(badgesFor('2027-03-15', '2027-03-15'), ['GA']);
});

test('Later still shows GA when GA precedes EAP', () => {
  // Odd data, but GA is then the nearer milestone.
  assert.deepStrictEqual(badgesFor('2027-05-01', '2027-02-01'), ['GA']);
});

test('a single milestone in Later keeps its own badge', () => {
  assert.deepStrictEqual(badgesFor(null, '2027-02-01'), ['GA']);
  assert.deepStrictEqual(badgesFor('2027-02-01', null), ['EAP']);
});

test('GA still supersedes EAP inside a quarter month', () => {
  // The rule is scoped to Later: a month column IS the delivery month.
  assert.deepStrictEqual(badgesFor('2026-11-05', '2026-11-20'), ['GA']);
});

test('an in-quarter EAP with a Later GA still splits into two bars', () => {
  assert.deepStrictEqual(badgesFor('2026-11-05', '2027-02-01'), ['EAP', 'GA']);
});

test('the Later rule does not crash a plan that has no Later column', () => {
  // Regression: looking up the 'later' bucket threw for a deck that never
  // rendered one, which is every plan whose work all lands inside the quarter.
  const b = lib.quarterBounds('2026 Q4');
  const capability = {
    key: 'K',
    name: 'N',
    status: 'In Progress',
    milestones: { c0: {}, eap: { date: '2026-11-05' }, beta: {}, ga: { date: '2026-11-20' } },
  };
  const cols = lib.resolveColumns([{ capabilities: [capability] }], b);
  assert.deepStrictEqual(cols.labels, ['Oct', 'Nov', 'Dec']);
  assert.deepStrictEqual(
    lib.planItemsFor(capability, cols, b).map((i) => i.milestones.map((m) => m.kind).join('')),
    ['GA'],
  );
});

// The initiative overview slide sits before the plan slide so a presenter can
// cover WHY each L1 exists before the audience sees the WHEN grid.
function inits(n) {
  return Array.from({ length: n }, (_, i) => ({
    key: `TPMO-${i}`,
    name: `Initiative ${i}`,
    vision: 'v',
    color: i % 4,
  }));
}
function lastEdge(page) {
  const n = page.initiatives.length;
  return lib.OVERVIEW_TOP + n * page.cardH + lib.OVERVIEW_CARD_GAP * (n - 1);
}

test('overviewPages keeps every card inside the slide band', () => {
  // 6.72 clears the Workiva logo, which sits near 6.9.
  for (const n of [1, 2, 3, 4, 5, 6, 8, 12, 20]) {
    lib.overviewPages(inits(n), 'P').forEach((page) => {
      assert.ok(
        lastEdge(page) <= lib.OVERVIEW_BOTTOM + 1e-9,
        `${n} initiatives: a card ends at ${lastEdge(page).toFixed(3)}"`,
      );
    });
  }
});

test('overviewPages never crushes a card below the readable minimum', () => {
  for (const n of [1, 5, 6, 12, 20]) {
    lib.overviewPages(inits(n), 'P').forEach((page) => {
      assert.ok(
        page.cardH >= lib.OVERVIEW_MIN_CARD_H - 1e-9,
        `${n} initiatives: cardH ${page.cardH.toFixed(3)}"`,
      );
    });
  }
});

test('overviewPages does not stretch a sparse page into slabs', () => {
  const [page] = lib.overviewPages(inits(1), 'P');
  assert.ok(page.cardH <= lib.OVERVIEW_MAX_CARD_H + 1e-9);
});

test('overviewPages spills to (cont.) and keeps every initiative', () => {
  const pages = lib.overviewPages(inits(12), 'Pillar — Initiatives');
  assert.ok(pages.length > 1, 'twelve initiatives must spill');
  assert.strictEqual(pages[0].title, 'Pillar — Initiatives');
  assert.strictEqual(pages[0].isContinuation, false);
  assert.strictEqual(pages[1].title, 'Pillar — Initiatives (cont.)');
  assert.strictEqual(pages[1].isContinuation, true);
  assert.deepStrictEqual(
    pages.flatMap((p) => p.initiatives.map((i) => i.key)),
    inits(12).map((i) => i.key),
    'no initiative may be dropped or reordered by pagination',
  );
});

test('overviewPages returns no slide when a pillar has no initiatives', () => {
  assert.deepStrictEqual(lib.overviewPages([], 'P'), []);
  assert.deepStrictEqual(lib.overviewPages(null, 'P'), []);
});
