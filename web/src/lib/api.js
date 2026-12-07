// The data layer. Pages never read JSON files directly; they call these
// functions. Today they read /data/latest.json (written by the scraper and
// copied in by scripts/copy-data.js). If Partdex later moves to a real API
// (Supabase, serverless), only this file changes.

/**
 * @typedef {'ssd'|'ram'|'gpu'} CategoryId
 * @typedef {{ id: CategoryId, name: string }} Category
 * @typedef {{ id: string, name: string, brand: string, category: CategoryId, group: string|null, capacity: string, modelNumber: string|null, specs: string[], image: string|null }} Product
 * @typedef {{ productId: string|null, shopId: string, title: string, modelNumber: string|null, capacity: string|null, url: string, image: string|null, price: number, inStock: boolean, scrapedAt: string }} Listing
 * @typedef {{ id: string, name: string, baseUrl: string, tracksStock: boolean, ok: boolean, count: number, error: string|null }} Shop
 *
 * One shop's offer for a part, ready for display.
 * @typedef {object} Offer
 * @property {Shop} shop
 * @property {number} price
 * @property {string} url
 * @property {string} checkedAt
 * @property {'in'|'out'|'unknown'} stock  'unknown' when the shop never shows stock (Villman)
 * @property {boolean} lowest            carries the orange tag
 *
 * @typedef {Product & { offers: Offer[], lowest: Offer|null, shopCount: number }} Part
 *
 * @typedef {object} Catalog
 * @property {string} checkedAt
 * @property {Category[]} categories   in display order: SSD, RAM, GPU
 * @property {Shop[]} shops
 * @property {Part[]} parts
 * @property {Map<string, Part>} byId
 */

const DATA_URL = '/data/latest.json';

/** @type {Promise<Catalog>|null} */
let cache = null;

/**
 * Lowest price that isn't marked out of stock. One tag per part (CLAUDE.md).
 * A shop that doesn't show stock still counts, and the site says so.
 * @param {Offer[]} offers
 */
function pickLowest(offers) {
  const buyable = offers.filter((o) => o.stock !== 'out');
  if (buyable.length === 0) return null;
  return buyable.reduce((best, o) => (o.price < best.price ? o : best));
}

/**
 * @param {{ scrapedAt: string, categories?: Category[], shops: Shop[], products: Product[], listings: Listing[] }} raw
 * @returns {Catalog}
 */
function buildCatalog(raw) {
  const shops = raw.shops;
  const shopById = new Map(shops.map((s) => [s.id, s]));

  /** @type {Map<string, Listing[]>} */
  const listingsByProduct = new Map();
  for (const l of raw.listings) {
    if (!l.productId) continue; // unmatched: lives in data/unmatched.json
    if (!listingsByProduct.has(l.productId)) listingsByProduct.set(l.productId, []);
    listingsByProduct.get(l.productId).push(l);
  }

  const parts = raw.products.map((product) => {
    /** @type {Map<string, Offer>} one offer per shop, its cheapest listing */
    const perShop = new Map();
    for (const l of listingsByProduct.get(product.id) ?? []) {
      const shop = shopById.get(l.shopId);
      if (!shop) continue;
      const stock = !shop.tracksStock ? 'unknown' : l.inStock ? 'in' : 'out';
      const current = perShop.get(l.shopId);
      if (!current || l.price < current.price) {
        perShop.set(l.shopId, { shop, price: l.price, url: l.url, checkedAt: l.scrapedAt, stock, lowest: false });
      }
    }
    // Shop order stays fixed (Datablitz, Villman…) so columns line up.
    const offers = shops.map((s) => perShop.get(s.id)).filter(Boolean);
    const lowest = pickLowest(offers);
    if (lowest) lowest.lowest = true;
    // Files from before Phase 5 had SSDs only, without category or capacity.
    return { category: 'ssd', group: null, capacity: product.specs[0], ...product, offers, lowest, shopCount: offers.length };
  });

  // Only list part types that have parts in this file.
  const categories = (raw.categories ?? [{ id: 'ssd', name: 'SSD' }]).filter((c) =>
    parts.some((p) => p.category === c.id),
  );
  return { checkedAt: raw.scrapedAt, categories, shops, parts, byId: new Map(parts.map((p) => [p.id, p])) };
}

/**
 * Load the catalog once per page load.
 * @returns {Promise<Catalog>}
 */
export function getCatalog() {
  if (!cache) {
    cache = fetch(DATA_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Couldn't load prices (HTTP ${res.status}).`);
        return res.json();
      })
      .then(buildCatalog)
      .catch((err) => {
        cache = null; // let a retry fetch again
        throw err;
      });
  }
  return cache;
}

/** How each part type is counted in sentences: "184 SSDs", "1 RAM kit", "62 GPUs". */
const NOUNS = {
  ssd: ['SSD', 'SSDs'],
  ram: ['RAM kit', 'RAM kits'],
  gpu: ['GPU', 'GPUs'],
};

/**
 * "184 SSDs", "1 RAM kit". With no category, "parts".
 * @param {number} n
 * @param {CategoryId} [category]
 */
export function countOf(n, category) {
  const [one, many] = NOUNS[category] ?? ['part', 'parts'];
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
}

/** "SSDs", "RAM kits", "GPUs"; "parts" with no category. */
export const pluralNoun = (category) => (NOUNS[category] ?? ['part', 'parts'])[1];

// The sizes most people shop for, featured on Home before the rest.
const POPULAR = { ssd: ['1TB', '2TB'], ram: ['16GB', '32GB'], gpu: ['8GB', '12GB', '16GB'] };

/**
 * The parts to feature on Home for one part type: ones at both shops first,
 * then popular sizes with confirmed stock, one per brand so the board isn't
 * all Samsung (or all ASUS).
 * @param {Catalog} catalog
 * @param {CategoryId} category
 * @param {number} count
 */
export function featuredParts(catalog, category, count) {
  const mine = catalog.parts.filter((p) => p.category === category);
  const shared = mine.filter((p) => p.shopCount > 1);
  const brands = new Set(shared.map((p) => p.brand));
  const rest = mine
    .filter((p) => p.shopCount === 1 && p.lowest?.stock === 'in' && POPULAR[category].includes(p.capacity))
    .sort((a, b) => a.lowest.price - b.lowest.price)
    .filter((p) => (brands.has(p.brand) ? false : brands.add(p.brand)));
  return [...shared, ...rest].slice(0, count);
}

/**
 * Related parts for the Part page.
 * - GPUs: other cards with the same chip ("Other RTX 5060 cards"), cheapest first.
 * - SSDs: the same drive in other capacities, same brand and the same name
 *   once the capacity is dropped ("Samsung 990 Evo Plus ... 1TB" ~ "... 2TB").
 * - RAM: none; kit names vary too much to group safely.
 * @param {Catalog} catalog
 * @param {Part} part
 * @returns {{ title: string, parts: Part[] }}
 */
export function relatedParts(catalog, part) {
  if (part.category === 'gpu' && part.group) {
    const parts = catalog.parts
      .filter((p) => p.id !== part.id && p.group === part.group)
      .sort((a, b) => (a.lowest?.price ?? Infinity) - (b.lowest?.price ?? Infinity));
    return { title: `Other ${part.group} cards`, parts };
  }
  if (part.category === 'ssd') {
    const stem = (p) => p.name.replace(/\s*\d+(\.\d+)?(GB|TB)$/i, '').toLowerCase();
    const mine = stem(part);
    const parts = catalog.parts
      .filter((p) => p.id !== part.id && p.category === 'ssd' && p.brand === part.brand && stem(p) === mine)
      .sort((a, b) => capacityGb(a) - capacityGb(b));
    return { title: 'Other sizes', parts };
  }
  return { title: '', parts: [] };
}

/** @param {Part} part */
function capacityGb(part) {
  const m = part.capacity.match(/([\d.]+)(GB|TB)/i);
  if (!m) return 0;
  return Number(m[1]) * (m[2].toUpperCase() === 'TB' ? 1000 : 1);
}

/**
 * The Search page's second filter for each part type, and which option a part
 * falls under. Every option starts switched on.
 */
export const SUBFILTERS = {
  ssd: { legend: 'Interface', options: ['NVMe', 'SATA'], of: (p) => (p.specs.includes('SATA') ? 'SATA' : 'NVMe') },
  ram: {
    legend: 'Memory',
    options: ['DDR5', 'DDR4', 'Older'],
    of: (p) => (p.specs.includes('DDR5') ? 'DDR5' : p.specs.includes('DDR4') ? 'DDR4' : 'Older'),
  },
  gpu: {
    legend: 'Chip maker',
    options: ['NVIDIA', 'AMD', 'Intel'],
    of: (p) => (p.specs.includes('AMD') ? 'AMD' : p.specs.includes('Intel') ? 'Intel' : 'NVIDIA'),
  },
};

/**
 * @typedef {{ date: string, shopId: string, price: number, inStock: boolean }} HistoryEntry
 *   one shop's price on one Manila calendar day ("2026-12-04")
 *
 * @typedef {object} Change
 * @property {string} productId
 * @property {number} was
 * @property {number} now
 * @property {string} shopId     lowest today
 * @property {string} wasShopId  lowest then
 * @property {'cut'|'raised'|'sold-out'|'gone'} reason
 *
 * @typedef {{ since: string, down: Change[], up: Change[], same: number }} ChangeRange
 * @typedef {{ date: string, firstDate: string, ranges: Record<string, ChangeRange|null> }} Changes
 */

/**
 * Fetch JSON; a missing file (404) counts as "no data yet", not an error.
 * @param {string} url
 */
async function fetchOptional(url) {
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Couldn't load ${url} (HTTP ${res.status}).`);
  return res.json();
}

/**
 * One part's daily prices, oldest first. Empty before its first daily check.
 * @param {string} partId
 * @returns {Promise<HistoryEntry[]>}
 */
export async function getHistory(partId) {
  return (await fetchOptional(`/data/history/${encodeURIComponent(partId)}.json`)) ?? [];
}

/** @type {Promise<Changes|null>|null} */
let changesCache = null;

/**
 * Price drops and rises vs 7 and 30 days ago (written by scraper/changes.js).
 * @returns {Promise<Changes|null>}
 */
export function getChanges() {
  if (!changesCache) {
    changesCache = fetchOptional('/data/changes.json').catch((err) => {
      changesCache = null;
      throw err;
    });
  }
  return changesCache;
}
