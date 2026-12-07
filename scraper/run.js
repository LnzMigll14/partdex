// Runs every shop module (SSDs, RAM and GPUs), matches listings across shops and writes:
//   data/latest.json     products + listings + how each shop's run went
//   data/unmatched.json  listings that need a manual fix in data/matches.json
//   data/history/*.json  today's price at each shop, one file per product
//   data/changes.json    each part's lowest price today vs 7 and 30 days ago (Deals page)
// One shop failing is logged and skipped; it never stops the run (CLAUDE.md).
// A failed shop keeps its previous listings (with their old check times) so it
// doesn't vanish from the site for a day, but gets no history entry for today.
//
// Usage:
//   node scraper/run.js               scrape every shop, then match
//   node scraper/run.js --match-only  re-match the last scrape (after editing matches.json)

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import datablitz from './shops/datablitz.js';
import villman from './shops/villman.js';
import { matchListings } from './match.js';
import { manilaDate, writeHistory } from './history.js';
import { writeChanges } from './changes.js';
import { CATEGORIES } from './categories/index.js';

/** @typedef {import('./types.js').Shop} Shop */
/** @typedef {import('./types.js').ShopRun} ShopRun */
/** @typedef {import('./types.js').Listing} Listing */

/** @type {Shop[]} */
const SHOPS = [datablitz, villman];

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(HERE, '..', 'data');
// The raw scrape is kept out of git so --match-only can re-run matching without fetching again.
const RAW_FILE = join(HERE, '.tmp', 'raw.json');

/** @param {string} path */
const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

/** @param {string} path @param {unknown} value */
async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(value, null, 2) + '\n');
}

/** @param {Shop} shop */
const shopInfo = (shop) => ({ id: shop.id, name: shop.name, baseUrl: shop.baseUrl, tracksStock: shop.tracksStock });

/**
 * Listings from the last committed run, for shops that fail today.
 * @returns {Promise<Listing[]>}
 */
async function previousListings() {
  try {
    const last = await readJson(join(DATA_DIR, 'latest.json'));
    return last.listings.map((l) => ({ ...l, productId: null }));
  } catch {
    return [];
  }
}

async function scrapeAll() {
  const previous = await previousListings();
  // Photos already found on earlier days, so shops don't have to be asked again.
  const knownImages = new Map(previous.filter((l) => l.image).map((l) => [l.url, l.image]));
  const scrapedAt = new Date().toISOString();
  /** @type {ShopRun[]} */
  const shops = [];
  /** @type {Listing[]} */
  const listings = [];

  for (const shop of SHOPS) {
    const t0 = Date.now();
    try {
      const found = await shop.scrape({ knownImages });
      listings.push(...found);
      shops.push({ ...shopInfo(shop), ok: true, count: found.length, error: null, ms: Date.now() - t0 });
      console.log(`✓ ${shop.name}: ${found.length} listings`);
    } catch (err) {
      const kept = previous.filter((l) => l.shopId === shop.id);
      listings.push(...kept);
      shops.push({ ...shopInfo(shop), ok: false, count: kept.length, error: String(err.message ?? err), ms: Date.now() - t0 });
      console.error(`✗ ${shop.name} failed: ${err.message ?? err} (kept ${kept.length} listings from the last run)`);
    }
  }
  return { scrapedAt, shops, listings };
}

async function main() {
  const matchOnly = process.argv.includes('--match-only');
  const raw = matchOnly ? await readJson(RAW_FILE) : await scrapeAll();
  if (!matchOnly) await writeJson(RAW_FILE, raw);

  const overrides = await readJson(join(DATA_DIR, 'matches.json')).catch(() => ({}));
  const { products, listings, unmatched } = matchListings(raw.listings, overrides);

  await writeJson(join(DATA_DIR, 'latest.json'), {
    scrapedAt: raw.scrapedAt,
    categories: Object.values(CATEGORIES).map((c) => ({ id: c.id, name: c.name })),
    shops: raw.shops,
    products,
    listings,
  });
  await writeJson(join(DATA_DIR, 'unmatched.json'), { scrapedAt: raw.scrapedAt, ...unmatched });

  // History only records what was actually checked today.
  const okShops = new Set(raw.shops.filter((s) => s.ok).map((s) => s.id));
  const historyFiles = await writeHistory(
    join(DATA_DIR, 'history'),
    listings.filter((l) => okShops.has(l.shopId)),
    raw.scrapedAt,
  );

  const multiShop = products.length - unmatched.onlyOneShop.length;
  const okCount = raw.shops.filter((s) => s.ok).length;
  console.log(
    `Wrote data/latest.json: ${listings.length} listings from ${okCount}/${raw.shops.length} shops → ` +
      `${products.length} products (${multiShop} at 2+ shops).`,
  );
  for (const c of Object.values(CATEGORIES)) {
    const mine = products.filter((p) => p.category === c.id);
    const shared = mine.filter((p) => !unmatched.onlyOneShop.some((o) => o.productId === p.id)).length;
    const unmatchedHere = unmatched.noModel.filter((n) => n.category === c.id).length;
    console.log(`  ${c.name}: ${mine.length} products (${shared} at 2+ shops), ${unmatchedHere} unmatched`);
  }
  console.log(
    `Wrote data/unmatched.json: ${unmatched.noModel.length} without a model or capacity, ` +
      `${unmatched.duplicates.length} possible bad matches.`,
  );
  console.log(`Wrote data/history/: ${historyFiles} products updated for today.`);

  // Deals page: lowest prices today vs 7 and 30 days ago.
  const changes = await writeChanges(DATA_DIR, products.map((p) => p.id), manilaDate(raw.scrapedAt));
  const ranges = Object.entries(changes.ranges)
    .map(([days, r]) => (r ? `${days} days: ${r.down.length} down, ${r.up.length} up` : `${days} days: not enough history yet`))
    .join('; ');
  console.log(`Wrote data/changes.json: ${ranges}.`);

  // Exit non-zero only if every shop failed, so a scheduled run can flag it.
  if (okCount === 0) process.exitCode = 1;
}

main();
