// Import the grouped deck into Google Drive as a native Google Slides file.
//
// rclone does the upload because the Drive MCP can only take file content
// inline as base64, and a branded deck (~700 KB, ~935K base64 characters) is far
// past what an agent can pass through a tool call without corrupting it.
// `--drive-import-formats pptx` makes Drive convert on upload, so the result is
// a Google Slides file, not a stored .pptx.
//
// Re-running with the same title replaces the existing file in place and keeps
// its file id, so a link that was already shared keeps working.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RCLONE = process.env.PQP_RCLONE || 'rclone';
const REMOTE = process.env.PQP_GDRIVE_REMOTE || 'gdrive';
const FOLDER = process.env.PQP_SLIDES_FOLDER || 'Pillar Plans';
const SRC = path.resolve(process.cwd(), process.env.PQP_GROUPED || 'pillar_plan_grouped.pptx');
const TITLE = (process.env.PQP_SLIDES_TITLE || '').trim();
const SLIDES_MIME = 'application/vnd.google-apps.presentation';

const SETUP = [
  '  brew install rclone            # or see https://rclone.org/install/',
  `  rclone config create ${REMOTE} drive scope=drive.file`,
].join('\n');

function fail(code, message) {
  console.error(`import_slides.js: ${message}`);
  process.exit(code);
}

function rclone(args) {
  const result = spawnSync(RCLONE, args, { encoding: 'utf8' });
  if (result.error && result.error.code === 'ENOENT') {
    fail(3, `rclone not found (${RCLONE}). Install and sign in once:\n${SETUP}`);
  }
  if (result.error) fail(1, `could not run rclone: ${result.error.message}`);
  return result;
}

if (!TITLE) fail(2, 'PQP_SLIDES_TITLE is required, e.g. "Intelligence Proposed Roadmap 2026 Q4"');
// rclone treats "/" in a destination as a folder separator.
if (TITLE.includes('/')) fail(2, `PQP_SLIDES_TITLE must not contain "/": ${TITLE}`);
if (FOLDER.split('/').some((part) => part === '..')) {
  fail(2, `PQP_SLIDES_FOLDER must not contain "..": ${FOLDER}`);
}
if (!fs.existsSync(SRC)) fail(2, `grouped deck not found: ${SRC}`);

const remotes = rclone(['listremotes']);
if (remotes.status !== 0) fail(1, `rclone listremotes failed:\n${remotes.stderr}`);
if (!remotes.stdout.split('\n').map((line) => line.trim()).includes(`${REMOTE}:`)) {
  fail(4, `rclone remote "${REMOTE}" is not configured. Sign in once with:\n${SETUP}`);
}

// The ".pptx" suffix tells rclone which import format applies; Drive drops it
// from the converted file's name.
const destName = `${TITLE}.pptx`;
const dest = `${REMOTE}:${FOLDER}/${destName}`;
const copy = rclone(['copyto', SRC, dest, '--drive-import-formats', 'pptx']);
if (copy.status !== 0) fail(1, `upload failed:\n${copy.stderr}`);
// rclone reports some problems only as NOTICE lines on a successful run, e.g.
// that its shared Google client id is being retired.
if (copy.stderr.trim()) process.stderr.write(copy.stderr);

const listing = rclone(['lsjson', '-M', '--files-only', `${REMOTE}:${FOLDER}`]);
if (listing.status !== 0) fail(1, `could not list "${FOLDER}" after upload:\n${listing.stderr}`);

let entries;
try {
  entries = JSON.parse(listing.stdout);
} catch (err) {
  fail(1, `could not parse rclone lsjson output: ${err.message}`);
}

const matches = entries.filter((entry) => entry.Name === destName);
if (matches.length === 0) fail(5, `uploaded, but "${destName}" is not listed in "${FOLDER}"`);
if (matches.length > 1) {
  fail(5, `"${FOLDER}" holds ${matches.length} files named "${TITLE}"; remove the duplicates in Drive and re-run`);
}

const file = matches[0];
const mime = (file.Metadata || {})['content-type'];
if (mime !== SLIDES_MIME) {
  fail(5, `"${TITLE}" was uploaded but not converted to Google Slides (content-type: ${mime || 'unknown'})`);
}

console.log(`slides_id: ${file.ID}`);
console.log(`slides_url: https://docs.google.com/presentation/d/${file.ID}/edit`);
console.log(`slides_path: ${FOLDER}/${TITLE}`);
