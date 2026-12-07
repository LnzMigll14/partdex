import { cn } from '../lib/cn.js';
import { formatPrice } from '../lib/format.js';

// The tag's shape at each size: height, padding, text size, the clipped
// point (clip-path), the punched hole (mask) and the hole it swings from (origin).
const SIZES = {
  s: 'h-[30px] pr-2.5 pl-[22px] text-[15px] origin-[13px_50%] [clip-path:polygon(9px_0,100%_0,100%_100%,9px_100%,0_50%)] [mask:radial-gradient(circle_3px_at_13px_50%,transparent_96%,black)]',
  l: 'h-[42px] pr-3.5 pl-[30px] text-[22px] origin-[18px_50%] [clip-path:polygon(12px_0,100%_0,100%_100%,12px_100%,0_50%)] [mask:radial-gradient(circle_4px_at_18px_50%,transparent_96%,black)]',
  xl: 'h-16 pr-5 pl-[42px] text-[38px] origin-[26px_50%] [clip-path:polygon(18px_0,100%_0,100%_100%,18px_100%,0_50%)] [mask:radial-gradient(circle_6px_at_26px_50%,transparent_96%,black)]',
};

/**
 * The orange zip tie holding the lowest in-stock price. One per part.
 * It swings once from its hole when it appears, and again when its row is
 * hovered (group-hover/row). Nothing moves under prefers-reduced-motion
 * (motion-safe:). The animations are defined in styles/index.css (@theme).
 *
 * @param {{ price?: number, children?: React.ReactNode, size?: 's'|'l'|'xl', delay?: number, swing?: boolean, className?: string }} props
 *   children: text instead of a price, for the "Lowest" key on Home
 *   delay: ms before the tag swings in, to stagger it down a list
 */
export default function PriceTag({ price, children, size = 's', delay = 0, swing = true, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center bg-tag font-mono font-bold whitespace-nowrap text-on-tag tabular-nums font-stretch-[87.5%]',
        SIZES[size],
        swing && 'motion-safe:animate-swing',
        'motion-safe:group-hover/row:animate-swing-again',
        className,
      )}
      style={swing ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children ?? (
        <>
          {formatPrice(price)}
          <span className="sr-only">, lowest price</span>
        </>
      )}
    </span>
  );
}
