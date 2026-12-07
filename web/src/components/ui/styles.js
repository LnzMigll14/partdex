// Tailwind class strings for looks that several components share but that
// aren't an element of their own: a striped "unavailable" cell, a row that
// tints on hover. (Tailwind finds classes by scanning source files, so every
// class is written out in full; never build one with ${...}.)

/** Light hair stripes: anything unavailable (out of stock, not tracked yet). */
export const stripes = 'bg-[repeating-linear-gradient(135deg,var(--color-hair)_0_2px,transparent_2px_9px)]';

/** Heavy 135° hazard stripes in 11px bands. */
export const hazardStripes =
  'bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_11px,var(--color-paper)_11px_22px)]';

/**
 * A row that tints to rack on hover. It's also a named group ("row"), so the
 * part name underlines and the price tag swings when the row is hovered:
 * see PartName and PriceTag (group-hover/row:...).
 */
export const rowHover = 'group/row transition-colors duration-160 ease-out hover:bg-rack';
