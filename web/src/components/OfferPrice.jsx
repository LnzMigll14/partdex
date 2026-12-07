import PriceTag from './PriceTag.jsx';
import Label from './ui/Label.jsx';
import Num from './ui/Num.jsx';
import { formatPrice } from '../lib/format.js';

/**
 * One shop's price in a table cell or offer slot:
 * the tag if it's the lowest, struck through if out of stock, plain otherwise,
 * or "Not listed" when the shop doesn't carry the part.
 * @param {{ offer?: import('../lib/api.js').Offer, delay?: number, size?: number }} props
 */
export default function OfferPrice({ offer, delay = 0, size = 16 }) {
  if (!offer) {
    return <Label className="inline-flex h-[30px] items-center text-ink-muted">Not listed</Label>;
  }
  if (offer.lowest) {
    return <PriceTag price={offer.price} delay={delay} />;
  }
  if (offer.stock === 'out') {
    // A small plate over the cell's stripes so the struck price stays readable.
    return (
      <span className="inline-flex flex-col items-end gap-0.5 rounded-[2px] bg-plate px-2 py-1">
        <Num as="s" className="text-ink-muted" style={{ fontSize: size - 1 }}>
          {formatPrice(offer.price)}
        </Num>
        <Label>Out of stock</Label>
      </span>
    );
  }
  return (
    <Num className="inline-flex h-[30px] items-center" style={{ fontSize: size }}>
      {formatPrice(offer.price)}
    </Num>
  );
}
