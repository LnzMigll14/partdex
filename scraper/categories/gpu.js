// GPUs: capacity is the video memory ("8GB"). Every brand builds its own
// card around the same chip (ASUS, MSI and Gigabyte all sell an RTX 5060),
// and each card is its own part. groupOf() names the chip, so the site can
// show every RTX 5060 together.

import { tidy } from './ram.js';

/** @typedef {import('./index.js').Category} Category */

/**
 * The GPU chip, normalized: "RTX 5060 Ti", "RX 9060 XT", "GT 1030", "Arc B580".
 * @param {string} text
 * @returns {string|null}
 */
export function chipOf(text) {
  const t = text.replace(/[™®]/g, ' ');
  const suffix = (s) => (s ? ` ${s.replace(/\s+/g, ' ').replace(/^ti/i, 'Ti').replace(/super/i, 'SUPER')}` : '');

  const nvidia = t.match(/\b(RTX|GTX)\s*-?\s*(\d{3,4})\s*(Ti\s*SUPER|Ti|SUPER)?\b/i);
  if (nvidia) return `${nvidia[1].toUpperCase()} ${nvidia[2]}${suffix(nvidia[3])}`;
  // "GeForce 4060 Ti" without the RTX: 20-series and up are RTX, 16-series GTX.
  const geforce = t.match(/\bGeForce\s+(\d{4})\s*(Ti\s*SUPER|Ti|SUPER)?\b/i);
  if (geforce) return `${Number(geforce[1]) >= 2000 ? 'RTX' : 'GTX'} ${geforce[1]}${suffix(geforce[2])}`;
  const gt = t.match(/\bGT\s*-?\s*(\d{3,4})\b/i);
  if (gt) return `GT ${gt[1]}`;

  const amd = t.match(/\bRX\s*-?\s*(\d{3,4})\s*(XTX|XT|GRE)?(?![A-Z0-9])/i);
  if (amd) return `RX ${amd[1]}${amd[2] ? ` ${amd[2].toUpperCase()}` : ''}`;

  const arc = t.match(/\bArc\s*(Pro\s*)?([AB]\d{2,3})\b/i);
  if (arc) return `Arc ${arc[1] ? 'Pro ' : ''}${arc[2].toUpperCase()}`;
  return null;
}

/** "RTX 5060" → "NVIDIA", "RX 9060 XT" → "AMD", "Arc B580" → "Intel" */
const makerOf = (chip) => (/^(RTX|GTX|GT) /.test(chip) ? 'NVIDIA' : /^RX /.test(chip) ? 'AMD' : 'Intel');

/** @type {Category} */
export default {
  id: 'gpu',
  name: 'GPU',

  /** Video memory: the first "8GB" in the title. */
  capacityOf(text) {
    const m = text.match(/\b(\d+)\s*GB\b/i);
    return m ? `${Number(m[1])}GB` : null;
  },

  specsOf(text, capacity) {
    const chip = chipOf(text);
    const specs = chip ? [chip, capacity] : [capacity];
    const mem = text.match(/\bG?DDR\s?(\d)(X)?\b/i);
    if (mem) specs.push(`GDDR${mem[1]}${mem[2] ? 'X' : ''}`);
    if (chip) specs.push(makerOf(chip));
    return specs;
  },

  nameOf(title, capacity, model) {
    return tidy(title, model);
  },

  groupOf: chipOf,
};
