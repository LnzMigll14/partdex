// Pull a manufacturer model number (e.g. "MZ-V9P4T0BW", "CMK32GX5M2B6000C36",
// "DUAL-RTX5060-O8G") out of a listing title. Matching uses it, together with
// the capacity, to line up the same part across shops. Capacity is read by
// each category's own module (scraper/categories/), since "32GB (2x16GB)"
// means something different for RAM than "1TB" does for an SSD.

// A model number is one token of letters, digits and - / . that contains both
// a letter and a digit and is at least 6 characters long.
const MODEL_TOKEN = /\b(?=[A-Z0-9\-/.]*[A-Z])(?=[A-Z0-9\-/.]*\d)[A-Z0-9][A-Z0-9\-/.]{5,}\b/gi;

// Tokens that look like model numbers but are specs, not models. Each array
// holds regex literals; they're joined into one "is it any of these?" test.
const NOT_A_MODEL_PARTS = [
  // SSDs: sizes, speeds ("7050MBs"), interfaces ("PCIe4", "Gen3x4"), form factors ("2.5-inch")
  /\d+(gb|tb)/, /\d+(mb|gb)(\/?s)/, /\d+(mbps|gbps)/, /pcie\d.*/, /gen\d.*/, /m\.2/, /2280/,
  /nvme\d*/, /usb\d.*/, /sata\d*/, /\d+x\d+(mm)?/, /x\d+/, /[\d.]+-?(inch|in|mm)/,
  // RAM: "DDR5-6000", "PC4-19200", "CL36-36-36-96", "6000MHz", "6000MT/s", "288-Pin", "16GBx2", "2x16GB", "XMP3.0", "1.35V"
  /g?ddr\d+x?(-\d+)?/, /pc\d-\d+/, /cl\d+(-\d+)*/, /\d+mhz/, /\d+mt\/?s/, /\d+-?pins?/,
  /\d+gb?x\d+/, /\d+x\d+gb/, /xmp\d.*/, /\d+(\.\d+)?v/,
  // GPUs: bus width, ports, Colorful's "16GB-V", and bare chip names ("RTX5060", "RX-9060XT")
  /\d+-?bits?/, /hdmi\d.*/, /dp\d.*/, /\d+gb?-v/, /(rtx|gtx|gt|rx)-?\d{3,4}(ti|xtx|xt|gre|super)*/,
];
const NOT_A_MODEL = new RegExp(`^(${NOT_A_MODEL_PARTS.map((r) => r.source).join('|')})$`, 'i');

/**
 * @param {string} text
 * @returns {string[]} candidate model numbers, uppercased, in order of appearance
 */
export function findModelNumbers(text) {
  const found = text.match(MODEL_TOKEN) ?? [];
  return found
    .map((t) => t.toUpperCase())
    .filter((t) => !NOT_A_MODEL.test(t) && !/\d(MB|GB)\/?S$/.test(t)); // "RS/4200MBS" is a speed
}

/**
 * Shops usually put the model in parentheses, e.g. "1TB (MZ-V9S1T0BW)", so a
 * parenthesised model wins. Otherwise take the longest candidate: titles often
 * hold a short series code ("SX8200") next to the full model ("ASX8200PNP-512GT-C").
 * @param {string} text
 * @returns {string|null}
 */
export function extractModelNumber(text) {
  for (const [, inside] of text.matchAll(/\(([^)]+)\)/g)) {
    const [first] = findModelNumbers(inside);
    if (first) {
      // PowerColor writes "(RX9060XT 16G-L/OC)": the chip is part of its model.
      const chip = inside.match(/^\s*((?:RTX|GTX|RX)\d{3,4}[A-Z]*)\s+/i);
      return chip ? `${chip[1].toUpperCase()} ${first}` : first;
    }
  }
  const candidates = findModelNumbers(text);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, t) => (t.length > best.length ? t : best));
}

/**
 * Model numbers compared without punctuation: "MZ-V9S1T0BW" → "MZV9S1T0BW".
 * @param {string} model
 */
export const normalizeModel = (model) => model.toUpperCase().replace(/[^A-Z0-9]/g, '');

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
  let gb = Number(match[1]) * (match[2].toUpperCase() === 'TB' ? 1000 : 1);
  if (gb >= 1000) {
    const tb = Math.round(gb / 1000 / 0.5) * 0.5; // 1024GB → 1TB, 1.5TB stays
    if (Math.abs(gb - tb * 1000) <= 48) return `${tb}TB`; // 1024 and 2048 count as 1TB/2TB
  }
  return `${Math.round(gb)}GB`;
}
