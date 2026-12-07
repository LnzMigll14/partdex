// SSDs: capacity is the drive size ("1TB"), specs are interface and form factor.

/** @typedef {import('./index.js').Category} Category */

/**
 * Capacity as a display string, rounded the way drives are sold:
 * "1024GB" → "1TB", "2000GB" → "2TB", "960GB" stays "960GB".
 * Returns the first capacity in the text, or null.
 * @param {string} text
 * @returns {string|null}
 */
export function extractCapacity(text) {
  const match = text.match(/\b(\d+(?:\.\d+)?)\s*(GB|TB)\b(?!\/s|ps)/i); // not "6Gb/s"
  if (!match) return null;
  const gb = Number(match[1]) * (match[2].toUpperCase() === 'TB' ? 1000 : 1);
  if (gb >= 1000) {
    const tb = Math.round(gb / 1000 / 0.5) * 0.5; // 1024GB → 1TB, 1.5TB stays
    if (Math.abs(gb - tb * 1000) <= 48) return `${tb}TB`; // 1024 and 2048 count as 1TB/2TB
  }
  return `${Math.round(gb)}GB`;
}

/** @type {Category} */
export default {
  id: 'ssd',
  name: 'SSD',
  capacityOf: extractCapacity,

  specsOf(text, capacity) {
    const specs = [capacity];
    if (/nvme|pcie/i.test(text)) specs.push('NVMe');
    else if (/sata/i.test(text)) specs.push('SATA');
    const m2 = text.match(/\b(2230|2242|2280)\b/);
    if (/m\.?2/i.test(text)) specs.push(m2 ? `M.2 ${m2[1]}` : 'M.2');
    else if (/2\.5/.test(text)) specs.push('2.5"');
    const gen = text.match(/pcie\s*-?\s*(?:gen\s*)?(\d)(?:\.0)?|gen\s*(\d)\s*x\s*4/i);
    if (gen) specs.push(`PCIe ${gen[1] ?? gen[2]}.0`);
    return specs;
  },

  /**
   * Drop the parenthesised size and model lists, the variant suffix and stray
   * capacities, then add the capacity once.
   * "Samsung 990 Evo Plus ... SSD (1TB, 2TB, 4TB) - 1TB (MZ-V9S1T0BW)" → "Samsung 990 Evo Plus ... SSD 1TB"
   */
  nameOf(title, capacity, model) {
    const name = title
      .replace(/\s+-\s+\d+(\.\d+)?\s*(GB|TB)\b.*$/i, '') // Datablitz variant suffix " - 1TB (MODEL)"
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b\d+(\.\d+)?\s*(GB|TB)\b(?!\/s|ps)/gi, ' ') // sizes, but not "6Gb/s"
      .replace(/\b\d+\s*MB\/?s\b(\s*(read|write)(\s*speed)?)?\s*[&/]?/gi, ' ') // "7000MB/s Read &"
      .replace(new RegExp(escapeRegex(model), 'gi'), ' ')
      .replace(/\s+,|,\s*$/g, '') // commas left behind
      .replace(/\s+/g, ' ')
      .replace(/\b(\w+)( \1\b)+/gi, '$1') // "SSD SSD" → "SSD"
      .trim();
    return `${name} ${capacity}`;
  },

  groupOf: () => null,
};

/** @param {string} text */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
