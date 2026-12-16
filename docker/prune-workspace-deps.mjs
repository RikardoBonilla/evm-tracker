// Removes from node_modules every package the given workspace does not need at runtime.
//
// Why: the workspaces share one hoisted node_modules. `npm ci --workspace <name> --omit=dev`
// still installs the production dependencies of the other workspaces (the Expo app brings Babel,
// Metro and React Native), and `npm prune` leaves them. Walking the workspace's own dependency tree
// and deleting the rest keeps the service images small.
//
// Usage (in a Docker build stage, from the repository root): node docker/prune-workspace-deps.mjs services/evm-service
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const NODE_MODULES = join(process.cwd(), 'node_modules');
const workspace = process.argv[2];
if (!workspace) {
  throw new Error('Pass the workspace folder, e.g. services/evm-service');
}

const tree = JSON.parse(
  execFileSync('npm', ['ls', '--all', '--long', '--json', '--omit=dev', '--workspace', workspace], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }),
);

/** Top-level folder of an installed package: "rxjs" or "@nestjs/core"; nested copies live inside it. */
function topLevelName(packagePath) {
  const parts = relative(NODE_MODULES, packagePath).split(sep);
  return parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
}

const keep = new Set();
function collect(dependencies = {}) {
  for (const dependency of Object.values(dependencies)) {
    // A package can appear several times: once in full, elsewhere as a "deduped" leaf without
    // children. The JSON is a finite tree, so walk every occurrence.
    if (dependency.path?.startsWith(NODE_MODULES)) {
      keep.add(dependency.path);
    }
    collect(dependency.dependencies);
  }
}
// Start from the workspace only: npm also lists the leftover packages at the top of the tree.
const { name } = JSON.parse(readFileSync(join(workspace, 'package.json'), 'utf8'));
const root = tree.dependencies?.[name];
if (!root) {
  throw new Error(`${name} is not in the npm tree`);
}
collect(root.dependencies);
const keepNames = new Set([...keep].map(topLevelName));

let removed = 0;
for (const entry of readdirSync(NODE_MODULES)) {
  const names = entry.startsWith('@')
    ? readdirSync(join(NODE_MODULES, entry)).map((name) => `${entry}/${name}`)
    : [entry];
  for (const name of names.filter(
    (candidate) => !candidate.startsWith('.') && !keepNames.has(candidate),
  )) {
    rmSync(join(NODE_MODULES, name), { recursive: true, force: true });
    removed += 1;
  }
}
console.log(`Kept ${keepNames.size} packages for ${workspace}, removed ${removed}`);
