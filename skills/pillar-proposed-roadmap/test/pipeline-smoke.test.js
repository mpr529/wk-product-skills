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
  assert.match(result.stdout, /smoke_generate: OK \(8 slides, 7 groups\)/);
});
