import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const buildId = resolve(process.cwd(), process.env.NEXT_DIST_DIR || '.next', 'BUILD_ID');

if (!existsSync(buildId)) {
  console.log('Production build missing. Building Next.js before startup.');
  const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
    cwd: process.cwd(),
    stdio: 'inherit'
  });
  if (result.error) console.error(result.error);
  if (result.status !== 0 || !existsSync(buildId)) {
    console.error('Next.js production build failed.');
    process.exit(result.status || 1);
  }
}
