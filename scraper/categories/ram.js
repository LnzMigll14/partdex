// RAM: capacity is the whole kit ("32GB" for 2x16GB), specs are DDR
// generation, sticks, speed and desktop (DIMM) or laptop (SO-DIMM).

import { escapeRegex } from './ssd.js';

/** @typedef {import('./index.js').Category} Category */

/**
 * Sticks in a kit: "16GBx2", "16GB x 2", "2x16GB", "2 x 16GB" → { sticks: 2, each: 16 }.
 * @param {string} text
 */
function kitOf(text) {
  const each = text.match(/\b(\d+)\s*GB\s*[x×*]\s*(\d)\b/i);
  if (each) return { sticks: Number(each[2]), each: Number(each[1]) };
  const count = text.match(/\b(\d)\s*[x×*]\s*(\d+)\s*GB\b/i);
  if (count) return { sticks: Number(count[1]), each: Number(count[2]) };
  return null;
}

/**
 * Total kit size: "32GB (16GBx2)" → "32GB", "2x16GB" → "32GB", "8GB" → "8GB".
 * @param {string} text
 * @returns {string|null}
 */
function capacityOf(text) {
  const kit = kitOf(text);
  if (kit) return `${kit.sticks * kit.each}GB`;
  const single = text.match(/\b(\d+)\s*GB\b/i);
  return single ? `${Number(single[1])}GB` : null;
}

/** @type {Category} */
export default {
  id: 'ram',
  name: 'RAM',
  capacityOf,

  specsOf(text, capacity) {
    const specs = [capacity];
    const kit = kitOf(text);
    if (kit && kit.sticks > 1) specs.push(`${kit.sticks}×${kit.each}GB`);
    const ddr = text.match(/\bL?P?DDR(\d)/i);
    if (ddr) specs.push(`DDR${ddr[1]}`);
    // "6000MHz", "6000 MT/s", "DDR5-6000", "DDR4 3200"
    const speed = text.match(/\b(\d{4})\s*(?:mhz|mt\/?s)\b/i) ?? text.match(/\bDDR\d[\s-](\d{4})\b/i);
    if (speed) specs.push(`${speed[1]} MT/s`);
    specs.push(/so-?dimm|notebook|laptop/i.test(text) ? 'SO-DIMM' : 'DIMM');
    return specs;
  },

  /** RAM titles are already readable; just drop the model number and tidy up. */
  nameOf(title, capacity, model) {
    return tidy(title, model);
  },

  groupOf: () => null,
};

/**
 * Remove the model number (and its brackets) and collapse spaces.
 * Shared by RAM and GPUs, whose shop titles read fine as names.
 * @param {string} title
 * @param {string} model
 */
export function tidy(title, model) {
  // Datablitz names a variant "Product (8GB, 16GB) - 16GB": the list of every
  // option is noise once the variant after " - " says which one this is.
  const named = title.replace(/\s*\([^()]*,[^()]*\)(?=.*\s-\s)/g, '');
  if (!model) return named.replace(/\s+/g, ' ').trim();
  const m = escapeRegex(model);
  return named
    .replace(new RegExp(`\\(\\s*${m}\\s*\\)`, 'gi'), ' ')
    .replace(new RegExp(m, 'gi'), ' ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,)])/g, '$1')
    .trim();
}
