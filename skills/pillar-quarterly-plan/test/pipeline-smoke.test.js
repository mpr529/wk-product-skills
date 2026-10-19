const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');

test('smoke script generates and groups both variants of the deck', () => {
  const result = spawnSync('bash', [path.join(skillDir, 'scripts', 'smoke_generate.sh')], {
    cwd: skillDir,
    encoding: 'utf8',
  });

  assert.strictEqual(result.status, 0, result.stderr || result.stdout);
  // The proposed deck is the full 8; the final deck is its cover, overview and
  // plan slide. Both carry the same 7 plan-bar groups — the trim drops slides,
  // never plan content.
  assert.match(result.stdout, /smoke_generate: OK \(8 proposed slides, 3 final slides, 7 groups\)/);
});
