const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skillDir = path.join(__dirname, '..');

test('smoke script generates and groups the expected deck structure', () => {
  const nodePath = process.env.NODE_PATH || '';
  const localModules = path.join(process.env.HOME || '', '.local', 'node_modules');
  const result = spawnSync('bash', [path.join(skillDir, 'scripts', 'smoke_generate.sh')], {
    cwd: skillDir,
    encoding: 'utf8',
    env: {
      ...process.env,
      NODE_PATH: nodePath || localModules,
    },
  });

  assert.strictEqual(result.status, 0, result.stderr || result.stdout);

  // The script decides whether it can run: with no node or no pptxgenjs it
  // prints "skip — ..." and exits 0, and duplicating that check here would let
  // the two disagree. A MISSING zip/unzip still exits non-zero and fails above,
  // so this only passes on a real skip or a real success.
  const output = `${result.stdout}${result.stderr}`;
  if (/smoke_generate: skip —/.test(output)) {
    assert.doesNotMatch(output, /smoke_generate: OK/, 'skipped and succeeded at once');
    return;
  }
  assert.match(output, /smoke_generate: OK \(13 slides, 7 groups\)/);
});
