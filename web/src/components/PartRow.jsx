import { Link } from 'react-router-dom';
import PartImage from './PartImage.jsx';
import ShopLogo from './ShopLogo.jsx';
import OfferPrice from './OfferPrice.jsx';
import Plate from './ui/Plate.jsx';
import Label from './ui/Label.jsx';
import PartName from './ui/PartName.jsx';
import Spec from './ui/Spec.jsx';
import { rowHover, stripes } from './ui/styles.js';
import { cn } from '../lib/cn.js';
import { specLine } from '../lib/format.js';

/**
 * A search result plate: photo, name, model + specs, and one slot per shop
 * with the tag on the lowest price.
 * @param {{ part: import('../lib/api.js').Part, shops: import('../lib/api.js').Shop[], index: number }} props
 */
export default function PartRow({ part, shops, index }) {
  return (
    <Plate as="li" className={cn(rowHover, 'flex flex-wrap items-center gap-x-7 gap-y-4 px-[26px] py-[22px]')}>
      <div className="flex min-w-0 flex-[1_1_300px] items-center gap-5">
        <PartImage src={part.image} alt="" size={84} />
        <div className="min-w-0">
          <PartName as={Link} size="lg" to={`/part/${part.id}`}>
            {part.name}
          </PartName>
          <Spec>{specLine(part.modelNumber, ...part.specs)}</Spec>
        </div>
      </div>
      <ul aria-label="Prices by shop" className="m-0 grid min-w-0 flex-[1_1_340px] list-none grid-cols-2 p-0">
        {shops.map((shop, i) => {
          const offer = part.offers.find((o) => o.shop.id === shop.id);
          return (
            <li
              key={shop.id}
              className={cn(
                'flex flex-col items-start gap-2 px-3.5 py-1.5',
                i > 0 && 'border-l border-ink',
                offer?.stock === 'out' && stripes,
              )}
            >
              <Label className="inline-flex items-center gap-2 bg-plate pr-1">
                <ShopLogo shop={shop} height={22} decorative />
                {/* Phones: two shops side by side leave room for the logo only. */}
                <span className="max-sm:sr-only">{shop.name}</span>
              </Label>
              <OfferPrice offer={offer} delay={Math.min(index, 8) * 70} />
            </li>
          );
        })}
      </ul>
    </Plate>
  );
}
