// Groups listings from different shops into Partdex products.
//
// Two listings are the same product when they're the same part type, have the
// same capacity and the same model number, compared without punctuation
// ("MZ-V9S1T0BW" = "MZV9S1T0BW").
// A model that is the same model plus a "-" or "/" suffix ("WDS200T3X0G-00CHY0"
// vs "WDS200T3X0G") also counts, as long as the shorter one is 8+ characters.
// A suffix glued on without a separator is a different model: Plextor's
// "PX-256M8PeGN" (no heatsink) is not "PX-256M8PeG" (heatsink).
//
// Capacity is part of the key because shops often write only a series code
// that covers several sizes (Villman's "SA400M8" is both 120GB and 240GB).
// What "capacity" means depends on the part type: see scraper/categories/.
//
// GPUs also need the same chip: PowerColor writes "16G-L/OC" for both its
// RX 9060 XT and RX 9070 XT.
//
// Anything without a model number or capacity can't be matched confidently,
// so it goes to the unmatched report for a manual fix in data/matches.json.
// RAM and GPU listings without a model number are common (most of Datablitz's
// GPUs), so those are still listed, each as its own part under its own title,
// just not compared across shops until a model is added by hand.

import { normalizeModel } from './utils/model.js';
import { CATEGORIES } from './categories/index.js';

/** @typedef {import('./types.js').Listing} Listing */
/** @typedef {import('./categories/index.js').CategoryId} CategoryId */

/**
 * @typedef {object} Product
 * @property {string} id           stable URL id, e.g. "mz-v9s1t0bw-1tb"
 * @property {string} name         e.g. "Samsung 990 Evo Plus NVMe M.2 SSD 1TB"
 * @property {string} brand
 * @property {CategoryId} category "ssd", "ram" or "gpu"
 * @property {string|null} group   GPUs: the chip ("RTX 5060"); null for other parts
 * @property {string} capacity     SSD size, RAM kit size or GPU memory: "1TB", "32GB", "8GB"
 * @property {string|null} modelNumber  null when no shop writes one (listed on its own)
 * @property {string[]} specs      e.g. ["1TB", "NVMe", "M.2 2280", "PCIe 4.0"]
 * @property {string|null} image   a product photo from one of its listings
 */

/**
 * Manual fixes, kept by hand in data/matches.json.
 * @typedef {object} Overrides
 * @property {Record<string, { modelNumber?: string, capacity?: string }>} [listings]
 *   keyed by listing URL: set or correct the model number / capacity
 * @property {string[]} [ignore]
 *   listing URLs to leave out (not the right kind of part, a bundle, etc.)
 * @property {Record<string, { name?: string, brand?: string }>} [products]
 *   keyed by product id: a cleaner name or brand than the one derived from titles
 */

const MIN_PREFIX_LENGTH = 8;

// Part types whose model-less listings are still shown, each on its own.
const LIST_ALONE = new Set(['ram', 'gpu']);

// First word of a title → display brand. Unknown brands keep their own spelling.
const BRANDS = {
  adata: 'ADATA', xpg: 'ADATA', crucial: 'Crucial', dahua: 'Dahua', hiksemi: 'Hiksemi',
  intel: 'Intel', kingston: 'Kingston', lexar: 'Lexar', msi: 'MSI', netac: 'Netac',
  patriot: 'Patriot', plextor: 'Plextor', pny: 'PNY', samsung: 'Samsung', sandisk: 'SanDisk',
  seagate: 'Seagate', team: 'Team Group', teamgroup: 'Team Group', transcend: 'Transcend',
  wd: 'Western Digital', western: 'Western Digital', acer: 'Acer', predator: 'Acer',
  // RAM and GPU makers
  agi: 'AGI', asrock: 'ASRock', asus: 'ASUS', biwin: 'Biwin', colorful: 'Colorful', corsair: 'Corsair',
  darkflash: 'darkFlash', fanxiang: 'Fanxiang', galax: 'GALAX', gigabyte: 'Gigabyte', 'g.skill': 'G.Skill',
  gskill: 'G.Skill', inno3d: 'Inno3D', manli: 'Manli', palit: 'Palit', powercolor: 'PowerColor',
  sapphire: 'Sapphire', xfx: 'XFX', zotac: 'ZOTAC', 'g.skill®': 'G.Skill',
};

// Shop order for picking the product's name and photo: the cleanest titles first.
const SOURCE_PREFERENCE = ['datablitz', 'villman'];

/**
 * @param {Listing} listing
 * @param {Overrides} overrides
 * @returns {Listing}
 */
function applyListingOverride(listing, overrides) {
  const fix = overrides.listings?.[listing.url];
  return fix ? { ...listing, ...fix } : listing;
}

/**
 * Are these two model numbers the same product?
 * @param {string} a
 * @param {string} b
 */
function sameModel(a, b) {
  if (normalizeModel(a) === normalizeModel(b)) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  const base = short.toUpperCase();
  return (
    normalizeModel(short).length >= MIN_PREFIX_LENGTH &&
    long.toUpperCase().startsWith(base) &&
    /[-/]/.test(long[base.length] ?? '') &&
    // "16G-L/OC/WHITE" is the white version: a different card to buy.
    !COLOR_SUFFIX.test(long.slice(base.length))
  );
}

const COLOR_SUFFIX = /^[-/](WHITE|WH|BLACK|BK|PINK|SILVER|GREY|GRAY|BLUE|RED)\b/i;

/** "Gigabyte Radeon RX 6600 Eagle 8GB" → "gigabyte-radeon-rx-6600-eagle-8gb" */
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** @param {string} model @param {string} capacity */
const productId = (model, capacity) => `${slug(model)}-${capacity.toLowerCase()}`;

/** @param {string} title */
function brandOf(title) {
  const first = title.trim().split(/\s+/)[0] ?? '';
  return BRANDS[first.toLowerCase()] ?? first;
}

/**
 * @param {Listing[]} rawListings
 * @param {Overrides} overrides
 * @returns {{ products: Product[], listings: Listing[], unmatched: object }}
 */
export function matchListings(rawListings, overrides = {}) {
  const ignored = new Set(overrides.ignore ?? []);
  const listings = rawListings
    .filter((l) => !ignored.has(l.url))
    // Scrapes from before Phase 5 had only SSDs and no category field.
    .map((l) => applyListingOverride({ category: 'ssd', ...l, productId: null }, overrides));

  /**
   * @type {{ category: CategoryId, capacity: string, chip: string|null, alone: string|null, members: Listing[] }[]}
   *   alone: the title key of a model-less listing listed on its own
   */
  const groups = [];
  const noModel = [];

  for (const listing of listings) {
    const category = CATEGORIES[listing.category];
    const chip = category.groupOf(listing.title);

    if (!listing.modelNumber || !listing.capacity) {
      const alone = listing.capacity && LIST_ALONE.has(listing.category);
      noModel.push({
        category: listing.category,
        shopId: listing.shopId,
        title: listing.title,
        url: listing.url,
        reason: !listing.modelNumber ? 'no model number in title' : 'no capacity in title',
        listedAlone: Boolean(alone),
      });
      if (alone) {
        // The same title twice at one shop is the same listing filed twice.
        const key = slug(listing.title);
        const twin = groups.find((g) => g.alone === key && g.category === listing.category);
        if (twin) twin.members.push(listing);
        else groups.push({ category: listing.category, capacity: listing.capacity, chip, alone: key, members: [listing] });
      }
      continue;
    }

    const group = groups.find(
      (g) =>
        !g.alone &&
        g.category === listing.category &&
        g.capacity === listing.capacity &&
        g.chip === chip &&
        g.members.some((m) => sameModel(m.modelNumber, listing.modelNumber)),
    );
    if (group) group.members.push(listing);
    else groups.push({ category: listing.category, capacity: listing.capacity, chip, alone: null, members: [listing] });
  }

  const usedIds = new Set();
  /**
   * Two different parts must never share an id (it names their history file).
   * On a clash, add the chip or the part type, then a number.
   * @param {string} base @param {string|null} chip @param {string} category
   */
  const uniqueId = (base, chip, category) => {
    let id = base;
    if (usedIds.has(id)) id = `${base}-${slug(chip ?? category)}`;
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
    usedIds.add(id);
    return id;
  };

  const products = groups.map((group) => {
    const category = CATEGORIES[group.category];
    const byPreference = [...group.members].sort(
      (a, b) => SOURCE_PREFERENCE.indexOf(a.shopId) - SOURCE_PREFERENCE.indexOf(b.shopId),
    );
    const source = byPreference[0];
    const allTitles = group.members.map((l) => l.title).join(' ');
    // The shortest model written by a shop is the base model.
    const model = group.alone
      ? null
      : group.members
          .map((l) => l.modelNumber)
          .reduce((a, b) => (normalizeModel(b).length < normalizeModel(a).length ? b : a));
    // Model-less parts are named by their title, capped so URLs stay readable.
    const id = uniqueId(
      model ? productId(model, group.capacity) : slug(group.alone).slice(0, 90).replace(/-$/, ''),
      group.chip,
      group.category,
    );
    const fix = overrides.products?.[id] ?? {};

    for (const l of group.members) l.productId = id;

    return {
      id,
      name: fix.name ?? category.nameOf(source.title, group.capacity, source.modelNumber ?? ''),
      brand: fix.brand ?? brandOf(source.title),
      category: category.id,
      group: category.groupOf(allTitles),
      capacity: group.capacity,
      modelNumber: model,
      specs: category.specsOf(allTitles, group.capacity),
      image: byPreference.find((l) => l.image)?.image ?? null,
    };
  });

  // Same shop listing the same product twice usually means a bad match; flag it.
  const duplicates = groups
    .filter((g) => new Set(g.members.map((l) => l.shopId)).size < g.members.length)
    .map((g) => ({ productId: g.members[0].productId, titles: g.members.map((l) => `${l.shopId}: ${l.title}`) }));

  const onlyOneShop = groups
    .filter((g) => new Set(g.members.map((l) => l.shopId)).size === 1)
    .map((g) => ({ productId: g.members[0].productId, shopId: g.members[0].shopId, title: g.members[0].title }));

  products.sort((a, b) => a.name.localeCompare(b.name));

  return {
    products,
    listings,
    unmatched: { noModel, duplicates, onlyOneShop },
  };
}
