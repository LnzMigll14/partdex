// Shared data shapes (see "Data model" in CLAUDE.md). JSDoc only: this file
// exports nothing at runtime, it just lets editors check the shapes.

/**
 * One shop's offer for one product, as scraped.
 * @typedef {object} Listing
 * @property {string|null} productId   Partdex product id; null until match.js fills it in
 * @property {'ssd'|'ram'|'gpu'} category  part type (see scraper/categories/)
 * @property {string} shopId           e.g. "datablitz"
 * @property {string} title            the shop's own title, including the size variant
 * @property {string|null} modelNumber manufacturer model number pulled from the title
 * @property {string|null} capacity    SSD size ("1TB"), RAM kit size ("32GB") or GPU memory ("8GB")
 * @property {string} url              link to the listing on the shop's site
 * @property {string|null} image       product photo URL from the shop's listing
 * @property {number} price            whole pesos, e.g. 5195
 * @property {boolean} inStock
 * @property {string} scrapedAt        ISO 8601
 */

/**
 * Every module in scraper/shops/ default-exports this.
 * @typedef {object} Shop
 * @property {string} id
 * @property {string} name
 * @property {string} baseUrl
 * @property {boolean} tracksStock     false when the shop never shows stock (its inStock is always true)
 * @property {(context?: { knownImages?: Map<string, string> }) => Promise<Listing[]>} scrape
 *   knownImages: listing URL → photo URL from earlier runs, so a shop can skip re-fetching photos
 */

/**
 * How a shop's run went, saved alongside the listings.
 * @typedef {object} ShopRun
 * @property {string} id
 * @property {string} name
 * @property {string} baseUrl
 * @property {boolean} tracksStock
 * @property {boolean} ok
 * @property {number} count   listings collected
 * @property {string|null} error
 * @property {number} ms      how long the shop took
 */

export {};
