const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');

test('smoke script generates and groups the expected deck structure', () => {
  const result = spawnSync('bash', [path.join(skillDir, 'scripts', 'smoke_generate.sh')], {
    cwd: skillDir,
    encoding: 'utf8',
  });

  assert.strictEqual(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /smoke_generate: OK \(7 slides, 7 groups\)/);
});
