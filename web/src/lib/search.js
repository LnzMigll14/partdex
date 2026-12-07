// Search: exact on model numbers, fuzzy on names (CLAUDE.md, Stack).
// Typing "MZ-V9S1T0BW" or "mzv9s1t0bw" finds that drive first; typing
// "990 evo" finds it by name even with small typos.

import Fuse from 'fuse.js';

/** @typedef {import('./api.js').Part} Part */

const normalize = (s) => (s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/** @type {WeakMap<Part[], Fuse<Part>>} one index per catalog */
const indexes = new WeakMap();

/** @param {Part[]} parts */
function indexFor(parts) {
  if (!indexes.has(parts)) {
    indexes.set(
      parts,
      new Fuse(parts, {
        keys: [
          { name: 'name', weight: 3 },
          { name: 'brand', weight: 1 },
          { name: 'specs', weight: 0.5 },
        ],
        threshold: 0.32,
        ignoreLocation: true,
      }),
    );
  }
  return indexes.get(parts);
}

/**
 * @param {Part[]} parts
 * @param {string} query
 * @returns {Part[]} best matches first; every part when the query is empty
 */
export function searchParts(parts, query) {
  const q = query.trim();
  if (!q) return parts;

  // Model number hits first (exact, then partial), punctuation ignored.
  const nq = normalize(q);
  const byModel =
    nq.length >= 4
      ? parts
          .filter((p) => normalize(p.modelNumber).includes(nq))
          .sort((a, b) => Number(normalize(b.modelNumber) === nq) - Number(normalize(a.modelNumber) === nq))
      : [];

  const seen = new Set(byModel.map((p) => p.id));
  const byName = indexFor(parts)
    .search(q)
    .map((r) => r.item)
    .filter((p) => !seen.has(p.id));

  return [...byModel, ...byName];
}
