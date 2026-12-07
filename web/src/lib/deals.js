// Shapes data/changes.json for the Deals page and the Home teaser: joins each
// change to its part, filters by part type, and says in words why it moved.

/** @typedef {import('./api.js').Catalog} Catalog */
/** @typedef {import('./api.js').Change} Change */
/** @typedef {import('./api.js').Part} Part */

/**
 * @typedef {Change & { part: Part, shopName: string, wasShopName: string }} Move
 */

/**
 * @param {Change[]} changes
 * @param {Catalog} catalog
 * @param {string} [category]  'ssd' | 'ram' | 'gpu'; all types when empty
 * @returns {Move[]}
 */
export function movesFor(changes, catalog, category) {
  const name = (id) => catalog.shops.find((s) => s.id === id)?.name ?? id;
  return changes
    .map((c) => ({
      ...c,
      part: catalog.byId.get(c.productId),
      shopName: name(c.shopId),
      wasShopName: name(c.wasShopId),
    }))
    .filter((m) => m.part && (!category || m.part.category === category));
}

/**
 * Why a lowest price moved, in plain words.
 * @param {Move} move
 */
export function reasonText(move) {
  switch (move.reason) {
    case 'raised':
      return `${move.wasShopName} raised its price`;
    case 'sold-out':
      return `${move.wasShopName} sold out`;
    case 'gone':
      return `${move.wasShopName} stopped listing it`;
    default:
      return move.shopId === move.wasShopId ? `${move.shopName} cut its price` : `Now lowest at ${move.shopName}`;
  }
}

/** Percent change, for sizing the drop bars. */
export const pctOf = (move) => Math.abs(move.now - move.was) / move.was;
