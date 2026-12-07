import { useOutletContext } from 'react-router-dom';
import ShopLogo from '../components/ShopLogo.jsx';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Label from '../components/ui/Label.jsx';
import Num from '../components/ui/Num.jsx';
import Spec from '../components/ui/Spec.jsx';
import Button from '../components/ui/Button.jsx';
import HazardBand from '../components/ui/HazardBand.jsx';
import { stripes } from '../components/ui/styles.js';
import { CheckIcon, ExternalIcon } from '../components/icons.jsx';
import { cn } from '../lib/cn.js';
import { formatShortDateTime, hostOf } from '../lib/format.js';
import { countOf } from '../lib/api.js';
import { usePageTitle } from '../lib/usePageTitle.js';

// How each shop is read. Kept here because it's copy about the shop, not data.
const METHOD = {
  datablitz:
    "Datablitz runs on Shopify, so Partdex reads its public product feed for its SSD, RAM and graphics card collections. Every size of a part is its own listing with its own price and stock.",
  villman:
    "Villman's SSD, RAM and GPU pages are read directly: name and price from the category list, and the photo from each product page, opened once and remembered. Villman doesn't show stock, so its prices say \"Stock not listed\". Its pages also say prices exclude VAT, but its own online store sells at the same prices.",
};

const SHOPS_REVIEWED = 13;

export default function Shops() {
  /** @type {import('../lib/api.js').Catalog} */
  const catalog = useOutletContext();
  usePageTitle('Shops');

  const shared = catalog.parts.filter((p) => p.shopCount > 1);
  const onBoard = catalog.shops.length;

  return (
    <>
      <Wrap as="section" className="pt-14 pb-12" aria-labelledby="shops-t">
        <Display as="h1" id="shops-t" quoted className="text-[clamp(64px,8vw,96px)]">
          Shops
        </Display>
        <p className="mt-5 mb-0 max-w-[60ch] text-[19px] leading-[29px]">
          {onBoard === 2 ? 'Two' : onBoard} shops are on the board. Each one is checked once a day, and only because its
          robots.txt and terms allow automated checks.
        </p>
      </Wrap>

      <HazardBand />

      <Wrap as="section" className="pt-14" aria-label="Tracked shops">
        <ul className="m-0 flex list-none flex-col gap-6 p-0">
          {catalog.shops.map((shop) => {
            const listed = catalog.parts.filter((p) => p.offers.some((o) => o.shop.id === shop.id));
            const out = listed.filter((p) => p.offers.find((o) => o.shop.id === shop.id)?.stock === 'out').length;
            const lowestOnShared = shared.filter((p) => p.lowest?.shop.id === shop.id).length;
            return (
              <Plate as="li" key={shop.id} className="flex flex-wrap gap-x-10 gap-y-7 px-8 pt-8 pb-[30px]">
                <div className="flex flex-none flex-col items-start gap-4">
                  <ShopLogo shop={shop} height={72} />
                </div>
                <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-[22px]">
                  <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    <Display quoted className="text-[56px]">
                      {shop.name}
                    </Display>
                    <Button as="a" variant="plate" href={shop.baseUrl} target="_blank" rel="noopener noreferrer">
                      {hostOf(shop.baseUrl)}
                      <ExternalIcon />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </Button>
                  </div>
                  <dl className="m-0 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-7 gap-y-5 border-t-2 border-dashed border-ink pt-5">
                    <Stat
                      label="Parts listed"
                      value={listed.length}
                      note={catalog.categories
                        .map((c) => countOf(listed.filter((p) => p.category === c.id).length, c.id))
                        .join(' · ')}
                    />
                    <Stat label="Out of stock today" value={shop.tracksStock ? out : 'Not shown'} />
                    <Stat label="Lowest on shared parts" value={`${lowestOnShared} of ${shared.length}`} />
                    <div>
                      <Label as="dt" className="text-ink-muted">
                        Last check
                      </Label>
                      <dd className="m-0 mt-1.5 flex items-center gap-2">
                        {shop.ok && <CheckIcon size={16} />}
                        {formatShortDateTime(catalog.checkedAt)}, {shop.ok ? 'OK' : 'failed'}
                      </dd>
                    </div>
                  </dl>
                  <p className="m-0 max-w-[62ch]">
                    <strong className="font-[650]">How it's checked:</strong> {METHOD[shop.id] ?? ''}
                  </p>
                </div>
              </Plate>
            );
          })}
        </ul>
      </Wrap>

      <Wrap as="section" className="flex flex-wrap gap-x-14 gap-y-8 pt-[88px]" aria-labelledby="skip-t">
        <div className="flex-[1_1_300px]">
          <Display id="skip-t" quoted className="text-[clamp(44px,5vw,60px)]">
            Why only {onBoard === 2 ? 'two' : onBoard}
          </Display>
        </div>
        <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-5">
          <p className="m-0 max-w-[64ch] text-lg leading-7">
            A lot of Philippine PC shops run on store platforms whose standard terms say no to automated scraping.
            Partdex takes that at its word and leaves those shops off the board until a shop says yes in writing.
          </p>
          <Plate className="flex overflow-hidden">
            <div aria-hidden="true" className={cn('relative w-[72px] flex-none border-r-2 border-ink', stripes)} />
            <dl className="m-0 grid flex-1 grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-7 gap-y-5 px-[26px] py-[22px]">
              <Stat label="Shops reviewed" value={SHOPS_REVIEWED} />
              <Stat label="On the board" value={onBoard} />
              <Stat label="Left off the board" value={SHOPS_REVIEWED - onBoard} />
            </dl>
          </Plate>
          <p className="m-0 max-w-[64ch] text-ink-muted">
            Run a shop and want it on Partdex? Partdex checks once a day, waits between requests, and names itself in
            every request it makes.
          </p>
        </div>
      </Wrap>

      <Wrap as="section" className="flex flex-wrap gap-x-14 gap-y-8 pt-[88px] pb-24" aria-labelledby="logos-t">
        <div className="flex-[1_1_300px]">
          <Display id="logos-t" quoted className="text-[clamp(44px,5vw,60px)]">
            About the logos
          </Display>
        </div>
        <div className="flex min-w-0 flex-[2_1_560px] flex-wrap items-center gap-x-8 gap-y-6">
          <div className="flex flex-wrap gap-3" aria-hidden="true">
            {catalog.shops.map((s) => (
              <ShopLogo key={s.id} shop={s} height={44} decorative />
            ))}
          </div>
          <p className="m-0 max-w-[56ch] flex-[1_1_340px]">
            Each shop appears with its own logo so you can spot it fast. The logos belong to the shops. Partdex isn't
            affiliated with them, and they don't endorse it.
          </p>
        </div>
      </Wrap>
    </>
  );
}

/** @param {{ label: string, value: string|number, note?: string }} props */
function Stat({ label, value, note }) {
  return (
    <div>
      <Label as="dt" className="text-ink-muted">
        {label}
      </Label>
      <Num as="dd" className="m-0 mt-1.5 text-2xl leading-[30px]">
        {value}
      </Num>
      {note && (
        <Spec as="dd" className="m-0">
          {note}
        </Spec>
      )}
    </div>
  );
}
