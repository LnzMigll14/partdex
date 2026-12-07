// The part types Partdex tracks. Each one knows how to read its own capacity,
// specs and name from a shop's title; matching and the scraper look them up here.

import ssd from './ssd.js';
import ram from './ram.js';
import gpu from './gpu.js';

/**
 * @typedef {'ssd'|'ram'|'gpu'} CategoryId
 *
 * @typedef {object} Category
 * @property {CategoryId} id
 * @property {string} name                                  "SSD", "RAM", "GPU"
 * @property {(text: string) => string|null} capacityOf     drive size, kit size or video memory
 * @property {(text: string, capacity: string) => string[]} specsOf   display specs, capacity (or chip) first
 * @property {(title: string, capacity: string, model: string) => string} nameOf   a clean product name
 * @property {(text: string) => string|null} groupOf        GPUs: the chip ("RTX 5060"); others: null
 */

/** In the order the site lists them. */
export const CATEGORIES = { ssd, ram, gpu };
