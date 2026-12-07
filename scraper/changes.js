// Price changes for the Deals page: each part's lowest buyable price today,
// compared with 7 and 30 days ago. Written to data/changes.json so the site
// doesn't have to download every part's history file to build one page.
//
// "Buyable" means in stock. Shops that never show stock (Villman) are saved as
// in stock, the same rule the site uses for the orange tag.
//
// A range is only filled in once the history goes back far enough: with four
// days of checks there is no "7 days ago", and the page says so instead of
// comparing with something else.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/** @typedef {import('./history.js').HistoryEntry} HistoryEntry */

/**
 * @typedef {object} Change
 * @property {string} productId
 * @property {number} was        lowest buyable price on the earlier day
 * @property {number} now        lowest buyable price today
 * @property {string} shopId     the shop with today's lowest price
 * @property {string} wasShopId  the shop that had the lowest price then
 * @property {'cut'|'raised'|'sold-out'|'gone'} reason
 *   cut: a shop lowered its price. raised: the cheapest shop raised its price.
 *   sold-out: the cheapest shop then is out of stock now. gone: it stopped listing the part.
 */

/**
 * @typedef {object} Range
 * @property {string} since   the day compared with, "2026-11-27"
 * @property {Change[]} down  biggest drop (percent) first
 * @property {Change[]} up    biggest rise (percent) first
 * @property {number} same    parts whose lowest price didn't move
 */

export const RANGES = [7, 30];

/** "2026-12-04" minus 7 days → "2026-11-27" (plain calendar math, no time zones). */
function daysBefore(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - days)).toISOString().slice(0, 10);
}

/**
 * Lowest in-stock price among one day's entries.
 * @param {HistoryEntry[]} entries
 * @returns {HistoryEntry|null}
 */
function lowestOf(entries) {
  const buyable = entries.filter((e) => e.inStock);
  if (buyable.length === 0) return null;
  return buyable.reduce((best, e) => (e.price < best.price ? e : best));
}

/**
 * Why did the lowest price go up? Look at what the cheapest shop then is doing today.
 * @param {HistoryEntry} then
 * @param {HistoryEntry[]} todayEntries
 */
function reasonForRise(then, todayEntries) {
  const sameShop = todayEntries.find((e) => e.shopId === then.shopId);
  if (!sameShop) return 'gone';
  if (!sameShop.inStock) return 'sold-out';
  return 'raised';
}

/**
 * @param {string} historyDir  data/history
 * @param {string[]} productIds products on the site today
 * @param {string} today       Manila date of this run
 */
export async function buildChanges(historyDir, productIds, today) {
  const wanted = new Set(productIds);
  const files = (await readdir(historyDir)).filter((f) => f.endsWith('.json') && wanted.has(f.slice(0, -5)));

  /** @type {Map<string, HistoryEntry[]>} */
  const histories = new Map();
  let firstDate = today;
  for (const file of files) {
    /** @type {HistoryEntry[]} */
    const entries = JSON.parse(await readFile(join(historyDir, file), 'utf8'));
    histories.set(file.slice(0, -5), entries);
    if (entries[0] && entries[0].date < firstDate) firstDate = entries[0].date;
  }

  /** @type {Record<string, Range|null>} */
  const ranges = {};
  for (const days of RANGES) {
    const since = daysBefore(today, days);
    if (firstDate > since) {
      ranges[days] = null; // not tracked that long yet
      continue;
    }
    const down = [];
    const up = [];
    let same = 0;

    for (const [productId, entries] of histories) {
      const todayEntries = entries.filter((e) => e.date === today);
      // The last day on or before `since` that this part was checked
      // (a shop can miss a day when its scrape fails).
      const thenDate = entries.filter((e) => e.date <= since).at(-1)?.date;
      if (!thenDate) continue; // the part is newer than the range
      const then = lowestOf(entries.filter((e) => e.date === thenDate));
      const now = lowestOf(todayEntries);
      if (!then || !now) continue; // can't buy it on one of the two days

      if (now.price === then.price) {
        same++;
        continue;
      }
      const change = { productId, was: then.price, now: now.price, shopId: now.shopId, wasShopId: then.shopId };
      if (now.price < then.price) down.push({ ...change, reason: 'cut' });
      else up.push({ ...change, reason: reasonForRise(then, todayEntries) });
    }

    const pct = (c) => Math.abs(c.now - c.was) / c.was;
    down.sort((a, b) => pct(b) - pct(a));
    up.sort((a, b) => pct(b) - pct(a));
    ranges[days] = { since, down, up, same };
  }

  return { date: today, firstDate, ranges };
}

/**
 * Build and write data/changes.json.
 * @param {string} dataDir
 * @param {string[]} productIds
 * @param {string} today
 */
export async function writeChanges(dataDir, productIds, today) {
  const changes = await buildChanges(join(dataDir, 'history'), productIds, today);
  await writeFile(join(dataDir, 'changes.json'), JSON.stringify(changes, null, 2) + '\n');
  return changes;
}
