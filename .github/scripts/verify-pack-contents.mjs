#!/usr/bin/env node
/**
 * Packs the release tarball and verifies it excludes development-only content
 * and includes every distributable skill.
 *
 * Used by `pnpm test:pack` locally and in the package CI workflow. CI keeps the
 * tarball for artifact upload; local runs remove it afterward.
 */

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

for (const entry of readdirSync(repoRoot)) {
  if (entry.endsWith(".tgz")) {
    unlinkSync(join(repoRoot, entry));
  }
}

const { filename } = JSON.parse(
  execFileSync("pnpm", ["pack", "--json"], { cwd: repoRoot, encoding: "utf8" }),
);
const tarballPath = join(repoRoot, filename);

const entries = execFileSync("tar", ["-tzf", tarballPath], { encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .map((entry) => entry.replace(/^package\//, ""));

const isDevOnly = (path) =>
  path.split("/").some((part) => part === "evals" || part === "__pycache__") ||
  path.endsWith(".pyc");

const treeSkills = readdirSync(join(repoRoot, "skills"), { recursive: true })
  .map((path) => `skills/${path.split("\\").join("/")}`)
  .filter((path) => path.endsWith("/SKILL.md") && !isDevOnly(path));

// Only plugin skill paths are uncommented `- <path>` list items in the manifest.
const manifestSkills = [
  ...readFileSync(join(repoRoot, "marketplace.yaml"), "utf8").matchAll(/^\s*-\s+(\S+)\s*$/gm),
].map(([, path]) => `${path.replace(/\/$/, "")}/SKILL.md`);

const expectedSkills = [...new Set([...treeSkills, ...manifestSkills])];

const failures = [
  ...entries.filter(isDevOnly).map((path) => `development-only path shipped: ${path}`),
  ...["marketplace.yaml", "README.md", ...expectedSkills]
    .filter((path) => !entries.includes(path))
    .map((path) => `required file missing: ${path}`),
];

if (treeSkills.length === 0) {
  failures.push("no skills/**/SKILL.md found in the working tree");
}
if (manifestSkills.length === 0) {
  failures.push("no skill paths found in marketplace.yaml");
}

if (failures.length > 0) {
  console.error(`Pack verification failed for ${filename}:`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  console.error("Tarball contents:");
  for (const entry of entries) {
    console.error(`  ${entry}`);
  }
  process.exit(1);
}

console.log(
  `Pack verification passed: ${filename} has ${entries.length} files, ` +
    `${expectedSkills.length} skills (${manifestSkills.length} listed in marketplace.yaml), ` +
    `and no development-only paths.`,
);

if (!process.env.CI) {
  unlinkSync(tarballPath);
}
