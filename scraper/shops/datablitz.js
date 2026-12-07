// Datablitz runs on Shopify, so its public /products.json feed gives us
// prices without parsing any HTML. Each size of a part (1TB, 2TB…) is a
// Shopify "variant" with its own price, stock and usually its own model
// number, so every variant becomes one Listing.

import { getJson, sleep, REQUEST_DELAY_MS } from '../utils/http.js';
import { loadRobots } from '../utils/robots.js';
import { extractModelNumber } from '../utils/model.js';
import { CATEGORIES } from '../categories/index.js';
import { isGpu } from './filters.js';

const BASE_URL = 'https://ecommerce.datablitz.com.ph';
const PAGE_SIZE = 250; // Shopify's maximum

// Which Shopify collection holds each part type, and which of its products to keep.
// Collections mix in other things (gaming PCs in "RAM", card holders in
// "Graphics Cards"), so each has a filter on Shopify's product type and/or title.
export const SECTIONS = [
  {
    // Called "1TB SSD" but holds every SSD size. Some portable USB drives are
    // tagged "Internal SSD" too, so drop those by title. ("External" alone isn't
    // used: a few internal M.2 drives say it by mistake.)
    category: 'ssd',
    path: '/collections/1tb-ssd/products.json',
    keep: (p) => p.product_type === 'Internal SSD' && !/\bportable\b|\busb\b/i.test(p.title),
  },
  {
    category: 'ram',
    path: '/collections/ram/products.json',
    keep: (p) => p.product_type === 'Computer RAM',
  },
  {
    category: 'gpu',
    path: '/collections/graphics-cards/products.json',
    keep: (p) => isGpu(p.title),
  },
];

/** @typedef {import('../types.js').Listing} Listing */
/** @typedef {import('../categories/index.js').CategoryId} CategoryId */

/**
 * Shopify's placeholder title for products that have only one variant.
 * @param {string} title
 */
const isDefaultVariant = (title) => title === 'Default Title';

/**
 * Turn one Shopify product into Listings, one per variant.
 * @param {any} product a product from /products.json
 * @param {CategoryId} category
 * @param {string} scrapedAt ISO timestamp shared by the whole run
 * @returns {Listing[]}
 */
export function toListings(product, category, scrapedAt) {
  const { capacityOf } = CATEGORIES[category];
  const onlyOneVariant = product.variants.length === 1;
  const variantsAreColors = product.variants.every((v) => !/\d\s*(GB|TB)\b/i.test(v.title));

  return product.variants.map((variant) => {
    const variantTitle = isDefaultVariant(variant.title) ? '' : variant.title;
    const title = variantTitle ? `${product.title} - ${variantTitle}` : product.title;

    // Prefer the model in the variant name ("1TB (MZ-V9S1T0BW)"). The product
    // title often lists every size's model, so only trust it when there's
    // just one variant; otherwise leave it for manual matching.
    const modelNumber =
      extractModelNumber(variantTitle) ?? (onlyOneVariant ? extractModelNumber(product.title) : null);

    // Same rule for capacity: the product title can list every size ("1TB, 2TB, 4TB").
    // But when the variants are just colors ("Black", "White"), every variant
    // has the title's one capacity.
    const capacity =
      capacityOf(variantTitle) ?? (onlyOneVariant || variantsAreColors ? capacityOf(product.title) : null);

    return {
      productId: null, // filled in by match.js
      category,
      shopId: 'datablitz',
      title: title.replace(/\s+/g, ' ').trim(),
      modelNumber,
      capacity,
      url: `${BASE_URL}/products/${product.handle}?variant=${variant.id}`,
      image: variant.featured_image?.src ?? product.images[0]?.src ?? null,
      price: Number(variant.price),
      inStock: Boolean(variant.available),
      scrapedAt,
    };
  });
}

export default {
  id: 'datablitz',
  name: 'Datablitz',
  baseUrl: BASE_URL,
  tracksStock: true,

  /** @returns {Promise<Listing[]>} */
  async scrape() {
    const isAllowed = await loadRobots(BASE_URL);
    const scrapedAt = new Date().toISOString();
    const listings = [];
    const seen = new Set(); // a product can sit in two collections

    for (const section of SECTIONS) {
      if (!isAllowed(section.path)) throw new Error(`robots.txt disallows ${section.path}`);

      for (let page = 1; ; page++) {
        await sleep(REQUEST_DELAY_MS);
        const { products } = await getJson(`${BASE_URL}${section.path}?limit=${PAGE_SIZE}&page=${page}`);

        for (const product of products) {
          if (seen.has(product.id) || !section.keep(product)) continue;
          seen.add(product.id);
          listings.push(...toListings(product, section.category, scrapedAt));
        }
        if (products.length < PAGE_SIZE) break; // last page
      }
    }
    return listings;
  },
};
