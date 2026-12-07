// Villman isn't on Shopify, so we read its HTML with Cheerio.
//
// Two steps:
// 1. Each category's pages (50 items each) give name, price, description and link.
// 2. Each product's own page gives the photo, which the list doesn't show.
//    A photo found on an earlier day is reused, so a product page is only
//    opened once, not every day: far fewer requests to Villman's site.
//
// Villman shows no stock status anywhere: everything it lists has an
// "add to cart" button, even items its online store (shop.villman.com) has
// sold out. So inStock is always true here and the shop says tracksStock:
// false, which lets the site show "Stock not listed" instead of "In stock".

import * as cheerio from 'cheerio';
import { getText, sleep, REQUEST_DELAY_MS } from '../utils/http.js';
import { loadRobots } from '../utils/robots.js';
import { extractModelNumber } from '../utils/model.js';
import { CATEGORIES } from '../categories/index.js';
import { isGpu, isPortable } from './filters.js';

const BASE_URL = 'https://villman.com';
const PAGE_SIZE = 50; // Villman's paging step: /Category/…/50 is page 2

// Which category page holds each part type, and which items to keep.
const SECTIONS = [
  // The SSD page mixes in portable drives.
  { category: 'ssd', path: '/Category/Solid-State-Drive-for-Notebook-Desktop', keep: (title) => !isPortable(title) },
  { category: 'ram', path: '/Category/Desktop-RAM', keep: () => true },
  { category: 'ram', path: '/Category/Notebook-RAM', keep: () => true },
  // The GPU page mixes in riser cables.
  { category: 'gpu', path: '/Category/GPU', keep: isGpu },
];

/** @typedef {import('../types.js').Listing} Listing */

/**
 * "2,499 " → 2499
 * @param {string} text
 */
const parsePrice = (text) => Number(text.replace(/[^\d.]/g, ''));

/**
 * Villman often writes the model only in the description:
 * "Part Number: SA400S37/120G" or "Model #: WDS240G2G0A".
 * @param {string} description
 * @returns {string|null}
 */
function modelFromDescription(description) {
  const labelled = description.match(/(?:part\s*(?:number|no\.?)|model\s*(?:#|no\.?|number)?)\s*:\s*([^\s/|,]+(?:\/[^\s|,]+)?)/i);
  return labelled ? extractModelNumber(labelled[1]) : null;
}

/**
 * Read one category page.
 * @param {string} html
 * @returns {{ title: string, description: string, path: string, price: number }[]}
 */
function parseCategoryPage(html) {
  const $ = cheerio.load(html);
  return $('.prod_contain')
    .map((_, el) => {
      const link = $(el).find('.prod_name a.prod_link');
      return {
        title: link.text().replace(/\s+/g, ' ').trim(),
        description: $(el).find('.prod_desc').text().replace(/\s+/g, ' ').trim(),
        path: link.attr('href') ?? '',
        price: parsePrice($(el).find('.prod_price').text()),
      };
    })
    .get()
    .filter((item) => item.title && item.path && item.price > 0);
}

/**
 * Total item count from "Total items: 94".
 * @param {string} html
 */
function parseTotal(html) {
  const $ = cheerio.load(html);
  return Number($('.paging_summ b').first().text()) || 0;
}

/**
 * The product photo on a detail page, as an absolute URL.
 * @param {string} html
 * @returns {string|null}
 */
function parsePhoto(html) {
  const $ = cheerio.load(html);
  const src = $('.prod2_img img').attr('src');
  return src ? new URL(src, BASE_URL).href : null;
}

export default {
  id: 'villman',
  name: 'Villman',
  baseUrl: BASE_URL,
  tracksStock: false, // see the note at the top of this file

  /**
   * @param {{ knownImages?: Map<string, string> }} [context]
   *   knownImages: listing URL → photo URL from earlier runs
   * @returns {Promise<Listing[]>}
   */
  async scrape({ knownImages = new Map() } = {}) {
    const isAllowed = await loadRobots(BASE_URL);
    const scrapedAt = new Date().toISOString();

    // Step 1: every page of every category.
    const items = [];
    for (const section of SECTIONS) {
      if (!isAllowed(section.path)) throw new Error(`robots.txt disallows ${section.path}`);
      const before = items.length;
      for (let offset = 0; ; offset += PAGE_SIZE) {
        await sleep(REQUEST_DELAY_MS);
        const html = await getText(`${BASE_URL}${section.path}${offset ? `/${offset}` : ''}`);
        const found = parseCategoryPage(html);
        for (const item of found) {
          if (section.keep(item.title)) items.push({ ...item, category: section.category });
        }
        if (found.length === 0 || offset + found.length >= parseTotal(html)) break;
      }
      console.log(`  Villman ${section.path}: ${items.length - before} items`);
    }

    // Step 2: a product page for each photo we don't have yet.
    const listings = [];
    let opened = 0;
    for (const item of items) {
      const url = new URL(item.path, BASE_URL).href;
      if (!isAllowed(new URL(url).pathname)) continue;

      let image = knownImages.get(url) ?? null;
      if (!image) {
        try {
          await sleep(REQUEST_DELAY_MS);
          opened++;
          image = parsePhoto(await getText(url));
        } catch (err) {
          // A missing photo isn't worth losing the price over.
          console.warn(`  Villman: no photo for ${item.title} (${err.message})`);
        }
      }

      listings.push({
        productId: null,
        category: item.category,
        shopId: 'villman',
        title: item.title,
        modelNumber: extractModelNumber(item.title) ?? modelFromDescription(item.description),
        capacity: CATEGORIES[item.category].capacityOf(item.title),
        url,
        image,
        price: item.price,
        inStock: true, // see the note at the top of this file
        scrapedAt,
      });
    }

    console.log(`  Villman: opened ${opened} product pages for new photos`);
    return listings;
  },
};
