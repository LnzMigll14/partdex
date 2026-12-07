// Copies the scraper's output into public/data/ so the site can fetch it like
// an API response:
//   data/latest.json      → GET /data/latest.json         (today's prices)
//   data/changes.json      → GET /data/changes.json        (price drops and rises, for Deals)
//   data/history/<id>.json → GET /data/history/<id>.json  (one part's daily prices)
// Runs automatically before `npm run dev` and `npm run build`.
// public/data/ is git-ignored; data/ at the repo root is the source of truth.

import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, '..', '..', 'data');
const to = join(here, '..', 'public', 'data');

await mkdir(to, { recursive: true });
await copyFile(join(from, 'latest.json'), join(to, 'latest.json'));
console.log('Copied data/latest.json → web/public/data/latest.json');

if (existsSync(join(from, 'changes.json'))) {
  await copyFile(join(from, 'changes.json'), join(to, 'changes.json'));
  console.log('Copied data/changes.json → web/public/data/changes.json');
}

// Start the history folder fresh so a part that was renamed doesn't leave a stale file behind.
await rm(join(to, 'history'), { recursive: true, force: true });
if (existsSync(join(from, 'history'))) {
  await cp(join(from, 'history'), join(to, 'history'), { recursive: true });
  console.log('Copied data/history/ → web/public/data/history/');
}
