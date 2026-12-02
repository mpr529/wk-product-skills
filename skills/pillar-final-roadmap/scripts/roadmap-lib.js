// The roadmap layout logic lives with the plan skill so both decks draw rows the
// same way: pillar-proposed-roadmap/scripts/roadmap-lib.js.

const path = require('node:path');

const SHARED = path.join(__dirname, '..', '..', 'pillar-proposed-roadmap', 'scripts', 'roadmap-lib.js');
try {
  module.exports = require(SHARED);
} catch (err) {
  if (err && err.code === 'MODULE_NOT_FOUND' && String(err.message).includes(SHARED)) {
    throw new Error(`pillar-final-roadmap needs its sibling skill: cannot load ${SHARED}. Install pillar-proposed-roadmap next to this skill (same repo, sibling folder).`);
  }
  throw err;
}
