#!/usr/bin/env bash
set -euo pipefail

# Pack the current workspace, install the tarball into a scratch
# project, and verify every exported subpath resolves and the root
# + fixtures import at runtime.

echo "=== pack-smoke: pack → install in scratch → verify ==="

TARBALL=$(npm pack --silent | tail -1)
echo "Packed: $TARBALL"

TMPDIR=$(mktemp -d)
trap "rm -rf $TMPDIR" EXIT
cd "$TMPDIR"

npm init -y > /dev/null
npm install --silent --no-audit --no-fund "$OLDPWD/$TARBALL"

echo "=== resolve every exported subpath (import.meta.resolve) ==="
node --input-type=module <<'NODE'
const subpaths = [
  'inertia-ppr',
  'inertia-ppr/react',
  'inertia-ppr/vue',
  'inertia-ppr/svelte',
  'inertia-ppr/fixtures',
  'inertia-ppr/fixtures/extract-shell.json',
  'inertia-ppr/fixtures/compose-shell.json',
  'inertia-ppr/fixtures/cache-key.json',
];

let failed = false;
for (const sp of subpaths) {
  try {
    import.meta.resolve(sp);
    console.log(`  ✓ ${sp}`);
  } catch (e) {
    console.error(`  ✗ ${sp} → ${e.message}`);
    failed = true;
  }
}
if (failed) process.exit(1);
NODE

echo "=== runtime import: root ==="
node --input-type=module <<'NODE'
const m = await import('inertia-ppr');
const names = Object.keys(m).sort();
console.log(`  root exports (${names.length}):`, names.join(', '));
if (names.length < 10) {
  console.error('  expected at least 10 root exports');
  process.exit(1);
}
for (const fn of [
  'extractShell',
  'composeShell',
  'buildPprCacheKey',
  'escapePprCacheKeyValue',
  'hasCompleteVariation',
  'definePprConfig',
  'validatePprConfig',
]) {
  if (typeof m[fn] !== 'function') {
    console.error(`  missing function: ${fn}`);
    process.exit(1);
  }
}
console.log('  ✓ required functions present');
NODE

echo "=== runtime import: fixtures ==="
node --input-type=module <<'NODE'
const m = await import('inertia-ppr/fixtures');
console.log('  fixtures:', Object.keys(m).sort().join(', '));
for (const k of ['composeShell', 'extractShell', 'cacheKey']) {
  if (!m[k] || !Array.isArray(m[k].cases)) {
    console.error(`  missing fixture bundle: ${k}`);
    process.exit(1);
  }
}
console.log('  ✓ fixtures loaded');
NODE

echo "=== pack-smoke OK ==="
