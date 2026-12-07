import { cn } from '../lib/cn.js';
import { formatChange, spokenChange } from '../lib/format.js';

// Drawn shapes, never text glyphs (CLAUDE.md, Icons): down, up, and a bar for no change.
const SHAPES = {
  down: 'M3 6h18l-9 13z',
  up: 'M3 18h18L12 5z',
  same: 'M3 10h18v4H3z',
};

/**
 * A price change in ink: triangle (or bar) + amount + signed percent.
 * "▼ ₱300 (−5.5%)", read aloud as "Price down 300 pesos, 5.5 percent".
 * Never green or red; the shape and sign carry the direction.
 * @param {{ was: number, now: number, className?: string }} props
 */
export default function PriceDelta({ was, now, className }) {
  const dir = now < was ? 'down' : now > was ? 'up' : 'same';
  return (
    <span
      role="img"
      aria-label={spokenChange(was, now)}
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[15px] font-semibold whitespace-nowrap tabular-nums font-stretch-[87.5%]',
        className,
      )}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        className="flex-none fill-current"
      >
        <path d={SHAPES[dir]} />
      </svg>
      {dir === 'same' ? 'No change' : formatChange(was, now)}
    </span>
  );
}
