// XML 1.0 forbids most C0 control characters, and pptxgenjs writes text into
// <a:t> verbatim: it neither strips nor escapes them. A single \x0b in a Jira
// Vision or Scope therefore produced a slide whose XML is not well formed, and
// nothing in the pipeline noticed — group.js splices the spTree by index
// without parsing it, so the deck wrote cleanly and only PowerPoint complained,
// offering to repair the file or dropping the slide. Text pasted out of Word
// carries these characters routinely.
//
// The strip runs in two places and both are covered here: parse_jira.py, so
// pillar_data.json is clean by construction, and generate.js at the pptxgenjs
// boundary, which also catches the Vision and Scope the summarize stage writes
// without going through parse_jira at all.

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');
const lib = require(path.join(skillDir, 'scripts', 'generate-lib.js'));

const VT = '\u000b'; // vertical tab
const BS = '\u0008'; // backspace

test('stripXmlForbidden removes C0 controls but keeps tab, newline and return', () => {
  assert.strictEqual(lib.stripXmlForbidden(`a${VT}b${BS}c`), 'abc');
  assert.strictEqual(lib.stripXmlForbidden('keep\tthe\nlegal\rones'), 'keep\tthe\nlegal\rones');
  assert.strictEqual(lib.stripXmlForbidden('\u0000\u001f￾￿'), '');
});

test('stripXmlForbidden keeps astral characters but drops lone surrogates', () => {
  // A rocket is a valid surrogate PAIR and is legal XML; half of one is not.
  assert.strictEqual(lib.stripXmlForbidden('ship \u{1F680} it'), 'ship \u{1F680} it');
  assert.strictEqual(lib.stripXmlForbidden(`lone \uD800 high`), 'lone  high');
  assert.strictEqual(lib.stripXmlForbidden(`lone \uDC00 low`), 'lone  low');
});

test('stripXmlForbidden leaves non-strings alone', () => {
  assert.strictEqual(lib.stripXmlForbidden(undefined), undefined);
  assert.strictEqual(lib.stripXmlForbidden(null), null);
  assert.strictEqual(lib.stripXmlForbidden(12), 12);
});

test('stripXmlForbiddenDeep reaches text runs and hyperlink tooltips', () => {
  // Both are shapes slide.addText is actually called with, and a tooltip is
  // written into the slide XML just as a text run is.
  assert.deepStrictEqual(lib.stripXmlForbiddenDeep([{ text: `a${VT}b` }, { text: 'c' }]), [
    { text: 'ab' },
    { text: 'c' },
  ]);
  assert.deepStrictEqual(
    lib.stripXmlForbiddenDeep({ hyperlink: { url: 'u', tooltip: `t${BS}x` }, fontSize: 10 }),
    { hyperlink: { url: 'u', tooltip: 'tx' }, fontSize: 10 }
  );
});

test('parse_jira.py strips control characters out of a description section', () => {
  const run = spawnSync(
    'python3',
    [
      '-c',
      [
        'import sys; sys.path.insert(0, sys.argv[1])',
        'import parse_jira as pj',
        'desc = "h2. Vision\\nWe ship fa\\x0bst and \\x08clean.\\n"',
        '_, sections = pj.split_sections(desc)',
        'print(repr(sections["vision"]))',
      ].join('\n'),
      path.join(skillDir, 'scripts'),
    ],
    { encoding: 'utf8' }
  );
  assert.strictEqual(run.status, 0, run.stderr);
  assert.strictEqual(run.stdout.trim(), "'We ship fast and clean.'");
});

// --- End to end: the deck's slide XML must actually parse. -----------------

function toolingAvailable() {
  try {
    require.resolve('pptxgenjs');
  } catch {
    return 'pptxgenjs is not resolvable (set NODE_PATH)';
  }
  if (spawnSync('unzip', ['-v'], { encoding: 'utf8' }).status !== 0) return 'unzip is unavailable';
  if (spawnSync('python3', ['-c', 'import xml.etree.ElementTree'], { encoding: 'utf8' }).status !== 0)
    return 'python3 is unavailable';
  return null;
}

// vision_raw and scope_raw, not vision and scope: detailSource() picks whichever
// is LONGER, and the raw Jira text normally wins. Injecting into the short
// summarized field is what made an earlier attempt at this repro come back
// green while the bug was still there.
function poisonedFixture() {
  const data = JSON.parse(
    fs.readFileSync(path.join(skillDir, 'references', 'example_pillar_data.json'), 'utf8')
  );
  let placed = 0;
  for (const init of data.initiatives) {
    if (init.vision_raw && placed < 1) {
      init.vision_raw = init.vision_raw.replace(' ', VT);
      placed += 1;
    }
    for (const cap of init.capabilities || []) {
      if (cap.scope_raw && placed < 2) {
        cap.scope_raw = cap.scope_raw.replace(' ', BS);
        placed += 1;
      }
      if (cap.name && placed < 3) {
        cap.name = `${cap.name}${VT}`;
        placed += 1;
      }
    }
  }
  assert.strictEqual(placed, 3, 'fixture did not receive all three control characters');
  return data;
}

test('every slide of a deck built from control-character text parses as XML', (t) => {
  const why = toolingAvailable();
  if (why) {
    t.skip(why);
    return;
  }
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-ctl-'));
  try {
    const fixture = path.join(root, 'pillar_data.json');
    const out = path.join(root, 'deck.pptx');
    fs.writeFileSync(fixture, JSON.stringify(poisonedFixture()), 'utf8');

    const run = spawnSync('node', [path.join(skillDir, 'scripts', 'generate.js')], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PQP_DATA: fixture,
        PQP_OUT: out,
        PQP_ASSETS_DIR: path.join(root, 'assets'),
      },
    });
    assert.strictEqual(run.status, 0, run.stderr || run.stdout);

    const listed = spawnSync('unzip', ['-Z1', out], { encoding: 'utf8' });
    assert.strictEqual(listed.status, 0, listed.stderr);
    const slides = listed.stdout.split('\n').filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
    assert.ok(slides.length > 0, 'no slides in the deck');

    const broken = [];
    for (const name of slides) {
      const got = spawnSync('unzip', ['-p', out, name], {
        encoding: 'buffer',
        maxBuffer: 1 << 28,
      });
      assert.strictEqual(got.status, 0);
      const xmlPath = path.join(root, 'slide.xml');
      fs.writeFileSync(xmlPath, got.stdout);
      const parsed = spawnSync(
        'python3',
        ['-c', 'import sys,xml.etree.ElementTree as ET; ET.parse(sys.argv[1])', xmlPath],
        { encoding: 'utf8' }
      );
      if (parsed.status !== 0) broken.push(`${name}: ${parsed.stderr.trim()}`);
    }
    assert.deepStrictEqual(broken, [], `slide XML is not well formed:\n${broken.join('\n')}`);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
