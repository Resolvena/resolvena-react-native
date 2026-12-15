// Publishes the package a second time under the brand's previous name
// (old-brand.mjs), so that both names get every release.
//
//   - skip unless @resolvena/react-native@<version> is already on npm;
//   - skip if the old-brand name at that version is already on npm;
//   - otherwise `pnpm pack`, rewrite the brand in the packed package.json,
//     built files and README, and `npm publish` the result.
//
// package.json's repository keeps this repository: npm provenance checks that
// it names the repository the build ran in.
//
//   node scripts/publish-alias.mjs            # publish
//   node scripts/publish-alias.mjs --dry-run  # pack, rewrite, npm publish --dry-run

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { NEW, REPOSITORY, toOldBrand } from "./old-brand.mjs";

const DRY_RUN = process.argv.includes("--dry-run");
const root = resolve(import.meta.dirname, "..");
const TEXT_FILE = /\.(c|m)?js$|\.d\.(c|m)?ts$|\.(c|m)?tsx?$|\.map$|\.json$|\.md$|LICENSE$/;

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], ...opts });

function onNpm(spec) {
  try {
    return (
      run("npm", ["view", spec, "version", "--json"], {
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() !== ""
    );
  } catch {
    return false; // E404
  }
}

// A version published a moment ago can take minutes to show in `npm view`.
const WAIT = Number(process.env.ALIAS_WAIT_SECONDS ?? 0);
async function seenOnNpm(spec) {
  const until = Date.now() + WAIT * 1000;
  for (;;) {
    if (onNpm(spec)) return true;
    if (Date.now() >= until) return false;
    console.log(`waiting for ${spec} to show on npm…`);
    await new Promise((done) => setTimeout(done, 20_000));
  }
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const { name, version } = manifest;
if (!name.startsWith(`@${NEW.lower}/`)) throw new Error(`unexpected package name ${name}`);
const alias = toOldBrand(name);

if (!(DRY_RUN || (await seenOnNpm(`${name}@${version}`)))) {
  console.log(`skip ${alias}@${version}: ${name}@${version} is not on npm yet`);
  process.exit(0);
}
if (onNpm(`${alias}@${version}`)) {
  console.log(`skip ${alias}@${version}: already published`);
  process.exit(0);
}

const work = mkdtempSync(join(tmpdir(), "alias-"));
run("pnpm", ["pack", "--pack-destination", work], { cwd: root });
const tarball = readdirSync(work).find((f) => f.endsWith(".tgz"));
run("tar", ["-xzf", join(work, tarball), "-C", work]);
const pkgDir = join(work, "package");

for (const file of walk(pkgDir)) {
  if (!TEXT_FILE.test(file)) continue;
  const before = readFileSync(file, "utf8");
  const after = toOldBrand(before);
  if (after !== before) writeFileSync(file, after);
}

const packedPath = join(pkgDir, "package.json");
const packed = JSON.parse(readFileSync(packedPath, "utf8"));
packed.repository = manifest.repository;
writeFileSync(packedPath, `${JSON.stringify(packed, null, 2)}\n`);
if (packed.name !== alias) throw new Error(`expected ${alias}, got ${packed.name}`);
if (!packed.repository?.url?.includes(REPOSITORY)) {
  throw new Error(`${alias}: repository.url must stay ${REPOSITORY} for provenance`);
}

console.log(
  `${DRY_RUN ? "would publish" : "publish"} ${alias}@${version} (from ${name}@${version})`,
);
execFileSync("npm", ["publish", pkgDir, "--access", "public", ...(DRY_RUN ? ["--dry-run"] : [])], {
  stdio: "inherit",
});
