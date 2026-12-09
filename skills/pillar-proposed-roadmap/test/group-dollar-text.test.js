// group.js rewrites each slide's <p:spTree> after wrapping tagged shapes in
// groups. The rewrite must be literal: Jira Scope text reaches the deck verbatim,
// and `$&`, `$\``, `$'` and `$$` are all special on the replacement side of
// String.prototype.replace. Before the fix, a capability whose scope mentioned
// "$&" had the entire spTree spliced into its own text run.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const groupScript = path.join(__dirname, '..', 'scripts', 'group.js');

// Every sequence String.prototype.replace treats as special in a replacement.
const DOLLAR_TEXT = "Scope: hold $$ spend, cut $&amp; waste, keep $` and $' intact";

function shape(id, name, x) {
  return (
    `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${x}" y="100"/><a:ext cx="500" cy="200"/></a:xfrm></p:spPr>` +
    `</p:sp>`
  );
}

function textShape(id, body) {
  return (
    `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Scope"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="0" y="900"/><a:ext cx="9000" cy="400"/></a:xfrm></p:spPr>` +
    `<p:txBody><a:p><a:r><a:t>${body}</a:t></a:r></a:p></p:txBody>` +
    `</p:sp>`
  );
}

const SLIDE =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ` +
  `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">` +
  `<p:cSld><p:spTree>` +
  `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
  `<p:grpSpPr/>` +
  shape(2, 'IT_1', 100) +
  shape(3, 'IT_1', 700) +
  textShape(4, DOLLAR_TEXT) +
  `</p:spTree></p:cSld></p:sld>`;

function runGroup(slideXml = SLIDE) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-dollar-'));
  try {
    const src = path.join(root, 'deck.pptx');
    const dest = path.join(root, 'deck_grouped.pptx');
    const staging = path.join(root, 'staging');
    fs.mkdirSync(path.join(staging, 'ppt', 'slides'), { recursive: true });
    fs.writeFileSync(path.join(staging, 'ppt', 'slides', 'slide1.xml'), slideXml, 'utf8');
    execFileSync('zip', ['-r', '-q', '-X', src, '.'], { cwd: staging });

    const result = spawnSync(process.execPath, [groupScript], {
      env: { ...process.env, PQP_OUT: src, PQP_GROUPED: dest },
      encoding: 'utf8',
    });
    assert.strictEqual(result.status, 0, result.stderr || result.stdout);
    const out = execFileSync('unzip', ['-p', dest, 'ppt/slides/slide1.xml'], {
      encoding: 'utf8',
    });
    return { stdout: result.stdout, xml: out };
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

const hasZip = ['zip', 'unzip'].every(
  (bin) => spawnSync('command', ['-v', bin], { shell: true }).status === 0
);

test('grouping leaves $ sequences in slide text untouched', { skip: !hasZip }, () => {
  const { stdout, xml } = runGroup();
  assert.match(stdout, /groups created: 1/);
  // The run survives character for character.
  assert.ok(xml.includes(`<a:t>${DOLLAR_TEXT}</a:t>`), xml);
  // And nothing was duplicated into it: exactly one spTree, one text run.
  assert.strictEqual(xml.split('<p:spTree>').length - 1, 1, xml);
  assert.strictEqual(xml.split('<a:t>').length - 1, 1, xml);
});

function linkedShape(id, name, x, click) {
  return (
    `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}">${click}</p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${x}" y="100"/><a:ext cx="500" cy="200"/></a:xfrm></p:spPr>` +
    `</p:sp>`
  );
}

test('grouping copies one shared bar link onto the group and leaves a split bar alone', { skip: !hasZip }, () => {
  const same = '<a:hlinkClick r:id="rId4" tooltip="TPMO-675"/>';
  const left = '<a:hlinkClick r:id="rId7" tooltip="TPMO-1"/>';
  const right = '<a:hlinkClick r:id="rId8" tooltip="TPMO-2"/>';
  const slide =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ` +
    `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">` +
    `<p:cSld><p:spTree>` +
    `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
    `<p:grpSpPr/>` +
    linkedShape(2, 'IT_1', 100, same) +
    linkedShape(3, 'IT_1', 700, same) +
    linkedShape(4, 'IT_2', 100, left) +
    linkedShape(5, 'IT_2', 700, right) +
    `</p:spTree></p:cSld></p:sld>`;
  const { xml } = runGroup(slide);
  assert.match(xml, /name="IT_1_group"><a:hlinkClick r:id="rId4" tooltip="TPMO-675"\/>/);
  assert.match(xml, /name="IT_2_group"\/>/);
});
