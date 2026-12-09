// Lane pills and bar names link to the Jira issue they name. The link has to
// sit on the shape: a text-run hyperlink is what pptxgenjs underlines and what
// Google Slides recolours, and the name has to keep the face and color it had.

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
      url: 'https://jira.atl.workiva.net/browse/TPMO-403',
      status: 'In Progress',
      milestones: {
        c0: { date: null },
        eap: { date: null },
        beta: { date: null },
        ga: { date: '2026-11-10' },
      },
    },
    overrides
  );
}

test('plan items carry the capability url so the bar name can link to it', () => {
  const columns = lib.resolveColumns([{ capabilities: [cap()] }], BOUNDS);
  const [item] = lib.planItemsFor(cap(), columns, BOUNDS);
  assert.strictEqual(item.url, 'https://jira.atl.workiva.net/browse/TPMO-403');
  assert.strictEqual(item.key, 'TPMO-403');

  const split = cap({
    milestones: {
      c0: { date: null },
      eap: { date: '2026-10-15' },
      beta: { date: null },
      ga: { date: '2026-12-01' },
    },
  });
  const columnsSplit = lib.resolveColumns([{ capabilities: [split] }], BOUNDS);
  const items = lib.planItemsFor(split, columnsSplit, BOUNDS);
  assert.strictEqual(items.length, 2);
  items.forEach((bar) => {
    assert.strictEqual(bar.url, split.url);
    assert.strictEqual(bar.key, 'TPMO-403');
  });
});

test('plan items with no url stay unlinked', () => {
  const bare = cap({ url: undefined });
  const columns = lib.resolveColumns([{ capabilities: [bare] }], BOUNDS);
  assert.strictEqual(lib.planItemsFor(bare, columns, BOUNDS)[0].url, null);
});

function ask(overrides) {
  return Object.assign(
    {
      key: 'DPLT-1835',
      status: 'In Discussion',
      asking_pillar: 'Frameworks',
      l1_key: 'TPMO-1422',
      l1_name: 'Enterprise Grade Security and Authorization',
      l2_key: 'TPMO-94',
      l2_name: 'Enhanced Audit Logs',
      need_by: '2026-12-15',
    },
    overrides
  );
}

test('ask lanes link the lane to the asking L1 and the bar to the asking L2', () => {
  const lanes = lib.askLanes([ask()], lib.askColumns([ask()], BOUNDS), BOUNDS);
  assert.strictEqual(lanes[0].key, 'TPMO-1422');
  assert.strictEqual(lanes[0].url, 'https://jira.atl.workiva.net/browse/TPMO-1422');
  assert.strictEqual(lanes[0].items[0].key, 'TPMO-94');
  assert.strictEqual(lanes[0].items[0].url, 'https://jira.atl.workiva.net/browse/TPMO-94');
});

test('ask lanes do not invent a link when the sheet has no Jira key', () => {
  const rows = [ask({ l1_key: null, l2_key: null }), ask({ l1_key: 'not a key', l2_key: 'TPMO-94, TPMO-95' })];
  const lanes = lib.askLanes(rows, lib.askColumns(rows, BOUNDS), BOUNDS);
  lanes.forEach((lane) => {
    assert.strictEqual(lane.url, null);
    lane.items.forEach((item) => assert.strictEqual(item.url, null));
  });
});

// A lane pill and a bar, as pptxgenjs writes them: the shape click AND a run
// click, and the run click forces u="sng". A Jira key elsewhere on the deck is
// the same shape, and that one must keep its underline — it is supposed to
// read as a link.
const PILL = `<p:sp><p:nvSpPr><p:cNvPr id="4" name="PILL_TPMO-29"><a:hlinkClick r:id="rId3" tooltip="TPMO-29"/></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:rPr lang="en-US" sz="1100" b="1" u="sng" dirty="0"><a:solidFill><a:srgbClr val="333333"/></a:solidFill><a:latin typeface="Roboto" pitchFamily="34" charset="0"/><a:hlinkClick r:id="rId3" invalidUrl="" action="" tgtFrame="" tooltip="TPMO-29" history="1" highlightClick="0" endSnd="0"> <a:extLst>  <a:ext uri="{A12FA001-AC4F-418D-AE19-62706E023703}">   <ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing/2018/hyperlinkcolor" val="tx"/>  </a:ext> </a:extLst></a:hlinkClick></a:rPr><a:t>Cost is $&amp; more</a:t></a:r></a:p><a:p><a:r><a:rPr lang="en-US" sz="1100" b="1" u="sng" dirty="0"><a:solidFill><a:srgbClr val="333333"/></a:solidFill><a:hlinkClick r:id="rId3" tooltip="TPMO-29"/></a:rPr><a:t>line two</a:t></a:r></a:p></p:txBody></p:sp>`;

const BAR = PILL.replace('name="PILL_TPMO-29"', 'name="IT_12"').replace('Cost is $&amp; more', 'ESRS Transition Agent');

const KEY_LINK = `<p:sp><p:nvSpPr><p:cNvPr id="8" name="Text 5"><a:hlinkClick r:id="rId9" tooltip="TPMO-29"/></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:rPr lang="en-US" sz="1100" u="sng" dirty="0"><a:solidFill><a:srgbClr val="C4E2FF"/></a:solidFill><a:hlinkClick r:id="rId9" tooltip="TPMO-29"/></a:hlinkClick></a:rPr><a:t>TPMO-29</a:t></a:r></a:p></p:txBody></p:sp>`;

test('pill and bar names keep their type and color, and the link stays on the shape', () => {
  const xml = lib.quietPillLinkRuns(`<p:spTree>${PILL}${BAR}${KEY_LINK}</p:spTree>`);

  const pill = xml.slice(xml.indexOf('name="PILL_TPMO-29"'), xml.indexOf('name="IT_12"'));
  assert.match(pill, /^name="PILL_TPMO-29"><a:hlinkClick r:id="rId3"/);
  assert.equal(pill.match(/<a:hlinkClick/g).length, 1, 'the run-level link is what underlines the name');
  assert.doesNotMatch(pill, /u="sng"/);
  assert.match(pill, /<a:srgbClr val="333333"/);
  assert.match(pill, /b="1"/);
  assert.match(pill, /typeface="Roboto"/);
  assert.match(pill, /<a:t>Cost is \$&amp; more<\/a:t>/);
  assert.match(pill, /<a:t>line two<\/a:t>/);

  const bar = xml.slice(xml.indexOf('name="IT_12"'), xml.indexOf('name="Text 5"'));
  assert.match(bar, /<a:hlinkClick r:id="rId3"/);
  assert.equal(bar.match(/<a:hlinkClick/g).length, 1);
  assert.doesNotMatch(bar, /u="sng"/);
  assert.match(bar, /<a:t>ESRS Transition Agent<\/a:t>/);

  assert.ok(xml.endsWith(`${KEY_LINK}</p:spTree>`), 'Jira keys elsewhere stay underlined text links');
});

test('quieting pill links is idempotent', () => {
  const once = lib.quietPillLinkRuns(PILL);
  assert.strictEqual(lib.quietPillLinkRuns(once), once);
});
