import ShopLogo from './ShopLogo.jsx';
import StockLabel from './StockLabel.jsx';
import PriceTag from './PriceTag.jsx';
import Board from './ui/Board.jsx';
import Label from './ui/Label.jsx';
import Num from './ui/Num.jsx';
import Spec from './ui/Spec.jsx';
import { rowHover, stripes } from './ui/styles.js';
import { ExternalIcon } from './icons.jsx';
import { cn } from '../lib/cn.js';
import { formatPrice, formatShortDateTime } from '../lib/format.js';

const COLUMNS = ['Shop', 'Stock', 'Price', 'Updated'];

/**
 * The price for one shop: the tag on the lowest, struck through when out of
 * stock, otherwise the price and how much more it is than the lowest.
 * @param {{ offer: import('../lib/api.js').Offer, lowest: number|undefined }} props
 */
function OfferCell({ offer: o, lowest }) {
  if (o.lowest) {
    return (
      <span className="inline-flex items-center gap-3">
        {/* The tag already says "lowest price" to screen readers; phones lack the room for this key. */}
        <Label aria-hidden="true" className="max-sm:hidden">
          Lowest
        </Label>
        <PriceTag price={o.price} delay={400} />
      </span>
    );
  }
  if (o.stock === 'out') {
    return (
      <span className="inline-flex rounded-[2px] bg-plate px-2 py-1">
        <Num as="s" className="text-base text-ink-muted">
          {formatPrice(o.price)}
        </Num>
      </span>
    );
  }
  return (
    <>
      <Num className="text-[17px]">{formatPrice(o.price)}</Num>
      {lowest != null && <Spec>{formatPrice(o.price - lowest)} more</Spec>}
    </>
  );
}

/**
 * "OPEN SHOP" link to the listing, in a new tab.
 * @param {{ offer: import('../lib/api.js').Offer }} props
 */
function OpenShop({ offer: o }) {
  return (
    <Label
      as="a"
      className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap"
      href={o.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      Open shop
      <ExternalIcon size={14} />
      <span className="sr-only"> {o.shop.name}, new tab</span>
    </Label>
  );
}

/**
 * One row per shop for a part: SHOP / STOCK / PRICE / UPDATED.
 * The lowest price comes first with the tag; out-of-stock rows sink to the
 * bottom on hair stripes.
 * @param {{ part: import('../lib/api.js').Part, labelledBy: string }} props
 */
export default function PriceTable({ part, labelledBy }) {
  const rank = (o) => (o.lowest ? 0 : o.stock === 'out' ? 2 : 1);
  const offers = [...part.offers].sort((a, b) => rank(a) - rank(b) || a.price - b.price);
  const lowest = part.lowest?.price;

  return (
    <>
      {/* Phones: one block per shop, price on the first line, so nothing hides off to the side. */}
      <ul aria-labelledby={labelledBy} className="m-0 list-none rounded-md border-2 border-ink bg-plate p-0 sm:hidden">
        {offers.map((o, i) => (
          <li
            key={o.shop.id}
            className={cn(
              'flex flex-col gap-2 px-4 py-3.5',
              i > 0 && 'border-t border-ink',
              o.stock === 'out' && stripes,
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex min-w-0 items-center gap-2.5 bg-plate pr-1 text-[17px] font-[650]">
                <ShopLogo shop={o.shop} height={30} decorative />
                {o.shop.name}
              </span>
              <span className="text-right whitespace-nowrap">
                <OfferCell offer={o} lowest={lowest} />
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <span className="flex flex-col gap-0.5 bg-plate pr-1">
                <StockLabel stock={o.stock} />
                <Spec className="mt-0!">Checked {formatShortDateTime(o.checkedAt)}</Spec>
              </span>
              <span className="bg-plate pl-1">
                <OpenShop offer={o} />
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="max-sm:hidden">
        <Board labelledBy={labelledBy} tableClassName="min-w-[720px]">
          <thead>
            <tr className="bg-rack">
              {COLUMNS.map((h, i) => (
                <Label
                  as="th"
                  key={h}
                  scope="col"
                  className={cn('border-b-2 border-ink px-5 py-3', i < 2 ? 'text-left' : 'text-right')}
                >
                  {h}
                </Label>
              ))}
              <th scope="col" className="border-b-2 border-ink px-5 py-3">
                <span className="sr-only">Link</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {offers.map((o) => {
              // Text on the hair stripes gets a plate backing so it keeps 4.5:1 contrast.
              const backed = o.stock === 'out' && 'bg-plate px-1';
              return (
                <tr key={o.shop.id} className={cn(rowHover, o.stock === 'out' && stripes)}>
                  <th scope="row" className="h-[76px] px-5 py-2.5 text-left text-lg font-[650]">
                    <span className={cn('inline-flex w-max items-center gap-3.5', backed)}>
                      <ShopLogo shop={o.shop} height={36} decorative />
                      {o.shop.name}
                    </span>
                  </th>
                  <td className="px-5">
                    <StockLabel stock={o.stock} />
                  </td>
                  <td className="px-5 text-right whitespace-nowrap">
                    <OfferCell offer={o} lowest={lowest} />
                  </td>
                  <td className="px-5 text-right">
                    <Spec className={cn('mt-0! inline-block', backed)}>{formatShortDateTime(o.checkedAt)}</Spec>
                  </td>
                  <td className="px-5 text-right">
                    <span className={cn('inline-block', backed)}>
                      <OpenShop offer={o} />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Board>
      </div>
    </>
  );
}
