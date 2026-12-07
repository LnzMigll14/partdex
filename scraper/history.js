// Daily price history: one file per product in data/history/<productId>.json,
// each a list of { date, shopId, price, inStock } (CLAUDE.md, Data model).
//
// One entry per shop per day. Running twice on the same day replaces that
// day's entries instead of adding duplicates, so re-runs and --match-only are safe.
// Files are written one entry per line, so a day's change is a small, readable git diff.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/** @typedef {import('./types.js').Listing} Listing */
/** @typedef {{ date: string, shopId: string, price: number, inStock: boolean }} HistoryEntry */

/**
 * The calendar date in Manila: "2026-12-04". A 6 AM Manila run is still the
 * previous day in UTC, so UTC dates would be off by one.
 * @param {string} iso
 */
export function manilaDate(iso) {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date(iso));
}

/**
 * @param {string} path
 * @returns {Promise<HistoryEntry[]>}
 */
async function readEntries(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return []; // first day for this product
    throw err;
  }
}

/** @param {HistoryEntry[]} entries */
const format = (entries) => `[\n${entries.map((e) => '  ' + JSON.stringify(e)).join(',\n')}\n]\n`;

/**
 * Add today's price at each shop to every matched product's history file.
 * @param {string} dir         data/history
 * @param {Listing[]} listings matched listings (productId set)
 * @param {string} scrapedAt   ISO time of the run
 * @returns {Promise<number>}  files written
 */
export async function writeHistory(dir, listings, scrapedAt) {
  const date = manilaDate(scrapedAt);
  await mkdir(dir, { recursive: true });

  // Today's entry per product and shop: the cheapest listing if a shop has two.
  /** @type {Map<string, Map<string, HistoryEntry>>} */
  const today = new Map();
  for (const l of listings) {
    if (!l.productId) continue;
    if (!today.has(l.productId)) today.set(l.productId, new Map());
    const perShop = today.get(l.productId);
    const current = perShop.get(l.shopId);
    if (!current || l.price < current.price) {
      perShop.set(l.shopId, { date, shopId: l.shopId, price: l.price, inStock: l.inStock });
    }
  }

  for (const [productId, perShop] of today) {
    const path = join(dir, `${productId}.json`);
    const kept = (await readEntries(path)).filter((e) => !(e.date === date && perShop.has(e.shopId)));
    const entries = [...kept, ...perShop.values()].sort(
      (a, b) => a.date.localeCompare(b.date) || a.shopId.localeCompare(b.shopId),
    );
    await writeFile(path, format(entries));
  }
  return today.size;
}
