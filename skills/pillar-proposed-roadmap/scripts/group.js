// Post-process the generated pptx: wrap each plan item's shapes (tagged with a
// shared objectName like "IT_12") into a single <p:grpSp> group so they select/move together.
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');
const os = require('node:os');
const lib = require('./generate-lib.js');

// Resolve both env paths against the CURRENT working directory, not against the
// temp working directory the archive commands run in. PQP_OUT / PQP_GROUPED are
// documented as plain relative filenames, so an unresolved value would make
// `unzip` look for the source inside the temp dir (it isn't there) and make
// `zip` write the deliverable into the temp dir (where the user will never find
// it). Resolving here is what makes the documented relative-path invocation work.
const SRC = path.resolve(process.cwd(), process.env.PQP_OUT || 'pillar_plan.pptx');
const DEST = path.resolve(process.cwd(), process.env.PQP_GROUPED || 'pillar_plan_grouped.pptx');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pqr-grp-'));

// Always clean the temp dir up, including on a thrown error or a signal.
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  try {
    fs.rmSync(WORK, { recursive: true, force: true });
  } catch {
    /* best effort */
  }
}
process.on('exit', cleanup);
process.on('SIGINT', () => {
  cleanup();
  process.exit(130);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(143);
});

if (!fs.existsSync(SRC)) {
  console.error(`group.js: source deck not found: ${SRC}`);
  console.error('Set PQP_OUT to the deck generate.js wrote, or run from its directory.');
  process.exit(1);
}

// execFileSync with an explicit `cwd` instead of a `cd ... && ...` shell string:
// arguments are passed to the binary verbatim, so paths containing spaces (or
// any shell metacharacter) need no quoting and there is no injection surface.
execFileSync('unzip', ['-o', '-q', SRC], { cwd: WORK });

const slidesDir = path.join(WORK, 'ppt/slides');
const slideFiles = fs.readdirSync(slidesDir).filter((f) => /^slide\d+\.xml$/.test(f));

// crude XML helpers ------------------------------------------------------------
// Split the spTree children into top-level elements (sp, grpSp, pic, graphicFrame,
// cxnSp, and the leading nvGrpSpPr/grpSpPr). We only need to isolate <p:sp>...</p:sp>.
const OPEN_TAG_RE = /<p:(\w+)(\s[^>]*?)?(\/?)>/;

// First match of `re` at or after `from`, with absolute offsets, or null.
// This replaces lastIndex bookkeeping, whose regex method call the repo's
// skill scanner cannot distinguish from a child_process call of the same
// name — a real ambiguity, since this file does import child_process.
function matchFrom(haystack, re, from) {
  const m = haystack.slice(from).match(re);
  if (!m) return null;
  const index = from + m.index;
  return { groups: m, index, end: index + m[0].length };
}

// Finds the next `<p:NAME>` or `<p:NAME ...>` open tag at or after `from`.
// Scans with indexOf rather than building a RegExp from `name`: the tag name
// is read out of the document being parsed, and a dynamically built regex is
// both a ReDoS footgun and flagged by Semgrep's detect-non-literal-regexp.
// Skips prefix collisions the same way the old `<p:NAME(\s[^>]*?)?>` pattern
// did — `<p:spPr` must not satisfy a search for `<p:sp`.
function findOpenTag(haystack, name, from) {
  const prefix = `<p:${name}`;
  let at = from;
  for (;;) {
    const start = haystack.indexOf(prefix, at);
    if (start === -1) return null;
    const after = haystack[start + prefix.length];
    if (after === '>') return { index: start, end: start + prefix.length + 1 };
    if (after !== undefined && /\s/.test(after)) {
      const close = haystack.indexOf('>', start + prefix.length);
      if (close === -1) return null;
      return { index: start, end: close + 1 };
    }
    at = start + prefix.length;
  }
}

function splitTopLevel(inner) {
  const parts = [];
  let i = 0;
  // We'll walk element by element using a depth counter on matching open/close tags.
  while (i < inner.length) {
    const open = matchFrom(inner, OPEN_TAG_RE, i);
    if (!open) {
      parts.push({ type: 'raw', xml: inner.slice(i) });
      break;
    }
    if (open.index > i) parts.push({ type: 'raw', xml: inner.slice(i, open.index) });
    const name = open.groups[1];
    const selfClose = open.groups[3] === '/';
    if (selfClose) {
      parts.push({ type: name, xml: inner.slice(open.index, open.end) });
      i = open.end;
      continue;
    }
    // find matching close tag for this element name, accounting for nesting
    const closeTag = `</p:${name}>`;
    let depth = 1;
    let cursor = open.end;
    while (depth > 0) {
      const nextClose = inner.indexOf(closeTag, cursor);
      const nextOpen = findOpenTag(inner, name, cursor);
      if (nextOpen && nextOpen.index < nextClose) {
        depth++;
        cursor = nextOpen.end;
      } else {
        depth--;
        cursor = nextClose + closeTag.length;
      }
    }
    parts.push({ type: name, xml: inner.slice(open.index, cursor) });
    i = cursor;
  }
  return parts;
}

function getName(spXml) {
  const m = spXml.match(/<p:cNvPr[^>]*\bname="([^"]*)"/);
  return m ? m[1] : null;
}
// extract xfrm off/ext (EMU) from a shape
function getXfrm(spXml) {
  const off = spXml.match(/<a:off x="(-?\d+)" y="(-?\d+)"\/>/);
  const ext = spXml.match(/<a:ext cx="(\d+)" cy="(\d+)"\/>/);
  if (!off || !ext) return null;
  return { x: +off[1], y: +off[2], cx: +ext[1], cy: +ext[2] };
}

let totalGroups = 0;
let totalLinksMoved = 0;
for (const f of slideFiles) {
  const p = path.join(slidesDir, f);
  let xml = fs.readFileSync(p, 'utf8');
  const treeM = xml.match(/(<p:spTree>)([\s\S]*)(<\/p:spTree>)/);
  if (!treeM) continue;
  const inner = treeM[2];
  const parts = splitTopLevel(inner);

  // Before grouping: drop each bar label's RUN-level hyperlink, keeping the
  // shape-level one pptxgenjs writes alongside it. Google Slides repaints a
  // linked run in its own hyperlink blue and underlines it, ignoring the colour
  // in the file, which on a coloured bar is unreadable noise. The shape link is
  // styled by neither reader, so the bar stays clickable and looks unchanged.
  // See generate-lib.js stripRunLinkFromShape().
  for (const part of parts) {
    if (part.type === 'sp') {
      const stripped = lib.stripRunLinkFromShape(part.xml);
      if (stripped !== part.xml) {
        part.xml = stripped;
        totalLinksMoved++;
      }
    }
  }

  // group consecutive <p:sp> parts sharing the same IT_ name
  const out = [];
  let idSeq = 10000; // high ids to avoid collisions
  let i = 0;
  while (i < parts.length) {
    const part = parts[i];
    if (part.type === 'sp') {
      const nm = getName(part.xml);
      if (nm && /^IT_\d+$/.test(nm)) {
        // gather the run
        const run = [part];
        let j = i + 1;
        while (j < parts.length && parts[j].type === 'sp' && getName(parts[j].xml) === nm) {
          run.push(parts[j]);
          j++;
        }
        if (run.length >= 2) {
          // compute bounding box
          let minX = Infinity,
            minY = Infinity,
            maxX = -Infinity,
            maxY = -Infinity;
          let ok = true;
          for (const r of run) {
            const xf = getXfrm(r.xml);
            if (!xf) {
              ok = false;
              break;
            }
            minX = Math.min(minX, xf.x);
            minY = Math.min(minY, xf.y);
            maxX = Math.max(maxX, xf.x + xf.cx);
            maxY = Math.max(maxY, xf.y + xf.cy);
          }
          if (ok) {
            const gx = minX,
              gy = minY,
              gcx = maxX - minX,
              gcy = maxY - minY;
            const gid = ++idSeq;
            const grp =
              `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${gid}" name="${nm}_group"/>` +
              `<p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
              `<p:grpSpPr><a:xfrm>` +
              `<a:off x="${gx}" y="${gy}"/><a:ext cx="${gcx}" cy="${gcy}"/>` +
              `<a:chOff x="${gx}" y="${gy}"/><a:chExt cx="${gcx}" cy="${gcy}"/>` +
              `</a:xfrm></p:grpSpPr>` +
              run.map((r) => r.xml).join('') +
              `</p:grpSp>`;
            out.push({ type: 'grpSp', xml: grp });
            totalGroups++;
            i = j;
            continue;
          }
        }
      }
    }
    out.push(part);
    i++;
  }

  const newInner = out.map((o) => o.xml).join('');
  // Splice by index rather than String.replace. The new spTree carries Jira
  // text verbatim, and on the replacement SIDE of replace() the sequences $&,
  // $`, $' and $$ are substitutions, not literals: a capability whose Scope
  // said "$&" used to have the entire spTree pasted into its own text run.
  // treeM.index is where the match starts, so this needs no re-scan either.
  const treeStart = treeM.index;
  const treeEnd = treeStart + treeM[0].length;
  xml = xml.slice(0, treeStart) + treeM[1] + newInner + treeM[3] + xml.slice(treeEnd);
  fs.writeFileSync(p, xml, 'utf8');
}

// repackage into the grouped output file
fs.rmSync(DEST, { force: true });
fs.mkdirSync(path.dirname(DEST), { recursive: true });
execFileSync('zip', ['-r', '-q', '-X', DEST, '.', '-x', '.*'], { cwd: WORK });
cleanup();
// Print the RESOLVED absolute path: this is the file to hand to the user, and a
// relative echo of PQP_GROUPED would be ambiguous about which directory it means.
console.log(
  'groups created:',
  totalGroups,
  `(${totalLinksMoved} bar labels unstyled, link kept on the shape)`,
  '->',
  DEST
);
