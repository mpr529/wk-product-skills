const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const script = path.join(__dirname, '..', 'scripts', 'import_slides.js');
const SLIDES_MIME = 'application/vnd.google-apps.presentation';

// A stand-in for rclone: records each call and answers listremotes / copyto /
// lsjson from FAKE_RCLONE_* env vars, so the test needs no network or sign-in.
const FAKE_RCLONE = `#!/usr/bin/env node
const fs = require('fs');
const args = process.argv.slice(2);
fs.appendFileSync(process.env.FAKE_RCLONE_LOG, JSON.stringify(args) + '\\n');
if (args[0] === 'listremotes') {
  process.stdout.write(process.env.FAKE_RCLONE_REMOTES || '');
} else if (args[0] === 'copyto') {
  if (process.env.FAKE_RCLONE_COPY_FAIL) {
    process.stderr.write('copy exploded');
    process.exit(1);
  }
} else if (args[0] === 'lsjson') {
  process.stdout.write(process.env.FAKE_RCLONE_LSJSON || '[]');
}
`;

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pqp-import-'));
  const fake = path.join(dir, 'rclone');
  fs.writeFileSync(fake, FAKE_RCLONE, { mode: 0o755 });
  const deck = path.join(dir, 'pillar_plan_grouped.pptx');
  fs.writeFileSync(deck, 'not really a deck');
  const log = path.join(dir, 'calls.log');
  return { dir, fake, deck, log };
}

function entry(name, mime, id = 'FILE123') {
  return { Name: name, ID: id, Metadata: { 'content-type': mime } };
}

function run(ctx, env) {
  return spawnSync(process.execPath, [script], {
    cwd: ctx.dir,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      PQP_RCLONE: ctx.fake,
      PQP_GROUPED: ctx.deck,
      PQP_SLIDES_TITLE: 'Intelligence Proposed Roadmap 2026 Q4',
      FAKE_RCLONE_LOG: ctx.log,
      FAKE_RCLONE_REMOTES: 'gdrive:\n',
      ...env,
    },
  });
}

function calls(ctx) {
  if (!fs.existsSync(ctx.log)) return [];
  return fs.readFileSync(ctx.log, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

test('uploads with pptx import and prints the Slides link', () => {
  const ctx = setup();
  const result = run(ctx, {
    FAKE_RCLONE_LSJSON: JSON.stringify([
      entry('Other deck.pptx', SLIDES_MIME, 'OTHER'),
      entry('Intelligence Proposed Roadmap 2026 Q4.pptx', SLIDES_MIME),
    ]),
  });

  assert.strictEqual(result.status, 0, result.stderr);
  assert.match(result.stdout, /^slides_id: FILE123$/m);
  assert.match(result.stdout, /^slides_url: https:\/\/docs\.google\.com\/presentation\/d\/FILE123\/edit$/m);
  assert.match(result.stdout, /^slides_path: Pillar Plans\/Intelligence Proposed Roadmap 2026 Q4$/m);

  const copy = calls(ctx).find((args) => args[0] === 'copyto');
  assert.deepStrictEqual(copy, [
    'copyto',
    ctx.deck,
    'gdrive:Pillar Plans/Intelligence Proposed Roadmap 2026 Q4.pptx',
    '--drive-import-formats',
    'pptx',
  ]);
});

test('honours a custom remote and folder', () => {
  const ctx = setup();
  const result = run(ctx, {
    PQP_GDRIVE_REMOTE: 'work',
    PQP_SLIDES_FOLDER: 'Plans/2026',
    FAKE_RCLONE_REMOTES: 'gdrive:\nwork:\n',
    FAKE_RCLONE_LSJSON: JSON.stringify([entry('Intelligence Proposed Roadmap 2026 Q4.pptx', SLIDES_MIME)]),
  });

  assert.strictEqual(result.status, 0, result.stderr);
  const copy = calls(ctx).find((args) => args[0] === 'copyto');
  assert.strictEqual(copy[2], 'work:Plans/2026/Intelligence Proposed Roadmap 2026 Q4.pptx');
  const list = calls(ctx).find((args) => args[0] === 'lsjson');
  assert.strictEqual(list[list.length - 1], 'work:Plans/2026');
});

test('exits 3 with setup steps when rclone is not installed', () => {
  const ctx = setup();
  const result = run(ctx, { PQP_RCLONE: path.join(ctx.dir, 'no-such-rclone') });

  assert.strictEqual(result.status, 3);
  assert.match(result.stderr, /rclone not found/);
  assert.match(result.stderr, /rclone config create gdrive drive scope=drive\.file/);
});

test('exits 4 when the remote is not configured, without uploading', () => {
  const ctx = setup();
  const result = run(ctx, { FAKE_RCLONE_REMOTES: 'other:\n' });

  assert.strictEqual(result.status, 4);
  assert.match(result.stderr, /remote "gdrive" is not configured/);
  assert.ok(!calls(ctx).some((args) => args[0] === 'copyto'));
});

test('exits 5 when Drive stored the file without converting it', () => {
  const ctx = setup();
  const result = run(ctx, {
    FAKE_RCLONE_LSJSON: JSON.stringify([
      entry(
        'Intelligence Proposed Roadmap 2026 Q4.pptx',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ),
    ]),
  });

  assert.strictEqual(result.status, 5);
  assert.match(result.stderr, /not converted to Google Slides/);
});

test('exits 5 when the folder holds duplicate titles', () => {
  const ctx = setup();
  const name = 'Intelligence Proposed Roadmap 2026 Q4.pptx';
  const result = run(ctx, {
    FAKE_RCLONE_LSJSON: JSON.stringify([entry(name, SLIDES_MIME, 'A'), entry(name, SLIDES_MIME, 'B')]),
  });

  assert.strictEqual(result.status, 5);
  assert.match(result.stderr, /holds 2 files named/);
});

test('reports a failed upload', () => {
  const ctx = setup();
  const result = run(ctx, { FAKE_RCLONE_COPY_FAIL: '1' });

  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /upload failed:\ncopy exploded/);
});

test('rejects bad inputs before calling rclone', () => {
  for (const [env, pattern] of [
    [{ PQP_SLIDES_TITLE: '' }, /PQP_SLIDES_TITLE is required/],
    [{ PQP_SLIDES_TITLE: 'Q4/Q1 plan' }, /must not contain "\/"/],
    [{ PQP_SLIDES_FOLDER: '../elsewhere' }, /must not contain "\.\."/],
    [{ PQP_GROUPED: 'missing.pptx' }, /grouped deck not found/],
  ]) {
    const ctx = setup();
    const result = run(ctx, env);
    assert.strictEqual(result.status, 2, result.stderr);
    assert.match(result.stderr, pattern);
    assert.deepStrictEqual(calls(ctx), []);
  }
});
