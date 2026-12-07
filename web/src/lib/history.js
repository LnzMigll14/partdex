// Turns one part's history file into what the Price history section shows:
// chart rows, a line style per shop, the 30-day low/high, and a list of changes.
// Pure functions, no React, so the numbers are easy to check.

/** @typedef {import('./api.js').HistoryEntry} HistoryEntry */
/** @typedef {import('./api.js').Shop} Shop */

export const WINDOW_DAYS = 30;

// Shops are told apart by line style, never color (CLAUDE.md, PriceHistory):
// solid 3px for today's lowest shop, then dashed, then dotted.
const LINE_STYLES = [
  { width: 3, dash: undefined, name: 'solid' },
  { width: 2, dash: '9 6', name: 'dashed' },
  { width: 2, dash: '1 6', name: 'dotted' },
];

/** "2026-12-04" minus n days, as a calendar date. */
export function daysBefore(date, n) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
}

/**
 * @typedef {object} Series
 * @property {string} shopId
 * @property {string} name
 * @property {number} width
 * @property {string|undefined} dash
 * @property {string} styleName   "solid", "dashed", "dotted" (for screen readers)
 *
 * @typedef {{ date: string, prices: Record<string, number|null>, out: Record<string, boolean> }} Row
 *   prices: null when that shop had it out of stock (or didn't list it), so the line breaks
 *
 * @typedef {{ price: number, shopId: string, date: string }} Point
 *
 * @typedef {{ date: string, shopId: string, from: number|null, to: number|null }} Step
 *   a price or stock change at one shop; null means out of stock
 *
 * @typedef {object} HistoryView
 * @property {string} firstDate   first day in the window
 * @property {string} lastDate    the latest check
 * @property {string} trackedSince  the part's first day ever
 * @property {number} days        days in the window that have checks
 * @property {Series[]} series
 * @property {Row[]} rows
 * @property {Point|null} low     lowest buyable price in the window
 * @property {Point|null} high    highest buyable price in the window
 * @property {Point|null} weekAgo lowest buyable price 7 days before lastDate
 * @property {Step[]} steps       newest first
 */

/**
 * Lowest buyable entry among some entries.
 * @param {HistoryEntry[]} entries
 * @returns {HistoryEntry|null}
 */
function lowestOf(entries) {
  return entries.filter((e) => e.inStock).reduce((best, e) => (!best || e.price < best.price ? e : best), null);
}

/**
 * @param {HistoryEntry[]} entries  the part's whole history, oldest first
 * @param {Shop[]} shops            every shop, for names and display order
 * @returns {HistoryView|null}      null before there's anything to show
 */
export function historyView(entries, shops) {
  if (entries.length === 0) return null;
  const lastDate = entries.reduce((max, e) => (e.date > max ? e.date : max), entries[0].date);
  const start = daysBefore(lastDate, WINDOW_DAYS - 1);
  const inWindow = entries.filter((e) => e.date >= start);
  const dates = [...new Set(inWindow.map((e) => e.date))].sort();

  // Today's lowest shop gets the solid line; the rest keep the site's shop order.
  const today = inWindow.filter((e) => e.date === lastDate);
  const lowestToday = lowestOf(today);
  const shopIds = shops.map((s) => s.id).filter((id) => inWindow.some((e) => e.shopId === id));
  if (lowestToday) shopIds.sort((a, b) => Number(b === lowestToday.shopId) - Number(a === lowestToday.shopId));
  const series = shopIds.slice(0, LINE_STYLES.length).map((shopId, i) => ({
    shopId,
    name: shops.find((s) => s.id === shopId)?.name ?? shopId,
    width: LINE_STYLES[i].width,
    dash: LINE_STYLES[i].dash,
    styleName: LINE_STYLES[i].name,
  }));

  const rows = dates.map((date) => {
    const day = inWindow.filter((e) => e.date === date);
    /** @type {Row} */
    const row = { date, prices: {}, out: {} };
    for (const { shopId } of series) {
      const e = day.find((d) => d.shopId === shopId);
      row.prices[shopId] = e?.inStock ? e.price : null;
      row.out[shopId] = Boolean(e && !e.inStock);
    }
    return row;
  });

  const buyable = inWindow.filter((e) => e.inStock);
  // Ties go to the most recent day: "₱5,195, Villman, today" beats a date three weeks back.
  const pick = (better) =>
    buyable.reduce(
      (best, e) => (!best || better(e.price, best.price) || (e.price === best.price && e.date >= best.date) ? e : best),
      null,
    );
  const low = pick((a, b) => a < b);
  const high = pick((a, b) => a > b);
  const weekAgoEntry = lowestOf(entries.filter((e) => e.date === daysBefore(lastDate, 7)));

  /** @type {Step[]} */
  const steps = [];
  for (const { shopId } of series) {
    const mine = inWindow.filter((e) => e.shopId === shopId);
    for (let i = 1; i < mine.length; i++) {
      const before = mine[i - 1].inStock ? mine[i - 1].price : null;
      const after = mine[i].inStock ? mine[i].price : null;
      if (before !== after) steps.push({ date: mine[i].date, shopId, from: before, to: after });
    }
  }
  steps.sort((a, b) => b.date.localeCompare(a.date) || a.shopId.localeCompare(b.shopId));

  const point = (e) => (e ? { price: e.price, shopId: e.shopId, date: e.date } : null);
  return {
    firstDate: dates[0],
    lastDate,
    trackedSince: entries[0].date,
    days: dates.length,
    series,
    rows,
    low: point(low),
    high: point(high),
    weekAgo: point(weekAgoEntry),
    steps,
  };
}
