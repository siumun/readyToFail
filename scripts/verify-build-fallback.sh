#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
testdir="$(mktemp -d)"
echo "Testing in $testdir"
cp -R "$root/frontend/"{app,pages,lib,scripts,next.config.mjs,package.json,package-lock.json} "$testdir/"
ln -s "$root/frontend/node_modules" "$testdir/node_modules"
cd "$testdir"
node scripts/ensure-build.mjs
test -f .next/BUILD_ID
node scripts/ensure-build.mjs
echo "Fallback build and existing build checks passed."
