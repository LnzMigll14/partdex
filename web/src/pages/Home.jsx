import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import SectionHead from '../components/SectionHead.jsx';
import DropsTeaser from '../components/DropsTeaser.jsx';
import PartRow from '../components/PartRow.jsx';
import PartImage from '../components/PartImage.jsx';
import ShopLogo from '../components/ShopLogo.jsx';
import OfferPrice from '../components/OfferPrice.jsx';
import PriceTag from '../components/PriceTag.jsx';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Label from '../components/ui/Label.jsx';
import Button from '../components/ui/Button.jsx';
import Chip from '../components/ui/Chip.jsx';
import Board from '../components/ui/Board.jsx';
import Manifest from '../components/ui/Manifest.jsx';
import PartName from '../components/ui/PartName.jsx';
import Spec from '../components/ui/Spec.jsx';
import HazardBand from '../components/ui/HazardBand.jsx';
import SegmentedControl from '../components/ui/SegmentedControl.jsx';
import { rowHover, stripes } from '../components/ui/styles.js';
import { ArrowRightIcon } from '../components/icons.jsx';
import { countOf, featuredParts } from '../lib/api.js';
import { cn } from '../lib/cn.js';
import { formatDate, formatShortDateTime, plural, specLine } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const TRIES = ['990 EVO Plus', 'SN7100', 'NV3', '9100 PRO'];

const HOW_IT_WORKS = [
  {
    title: 'Checked once a day',
    body: 'Every shop is checked once a day. Prices can change at the shop after that, so every price shows when it was checked.',
  },
  {
    title: 'Only shops that allow it',
    body: 'A shop is added only if its robots.txt and terms allow automated checks. No logins, no workarounds.',
  },
  {
    title: 'Same model number',
    body: (
      <>
        Listings are matched by model number and capacity, like{' '}
        <span className="font-mono text-sm whitespace-nowrap font-stretch-[87.5%]">MZ-V9S1T0BW</span>, so you compare
        the exact same drive. Unclear matches get checked by hand.
      </>
    ),
  },
];

export default function Home() {
  /** @type {import('../lib/api.js').Catalog} */
  const catalog = useOutletContext();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { shops, parts, categories } = catalog;
  // Which part type the price board shows.
  const [boardType, setBoardType] = useState(categories[0]?.id ?? 'ssd');
  usePageTitle('');

  const search = (q) => navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search');
  const board = categories.find((c) => c.id === boardType) ?? categories[0];
  const rows = featuredParts(catalog, board.id, 8);
  const boardTotal = parts.filter((p) => p.category === board.id).length;

  return (
    <>
      <Wrap as="section" className="flex flex-wrap items-end gap-x-14 gap-y-10 pt-16 pb-14" aria-labelledby="hero-t">
        <div className="min-w-0 flex-[999_1_620px]">
          <Display as="h1" id="hero-t" quoted className="text-[clamp(64px,8vw,96px)]">
            Every part.
            <br />
            Every price.
          </Display>
          <p className="mt-6 mb-0 max-w-[54ch] text-[19px] leading-[29px]">
            Partdex checks Philippine PC shops once a day and puts their SSD, RAM and GPU prices side by side: the parts
            AI data centers are buying up too. The orange tag marks the lowest price you can buy today.
          </p>
          <div className="mt-9 max-w-[780px]">
            <SearchBar size="hero" value={query} onChange={setQuery} onSubmit={search} />
          </div>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <Label className="mr-1 text-ink-muted">Try</Label>
            {TRIES.map((t) => (
              <Chip key={t} as={Link} to={`/search?q=${encodeURIComponent(t)}`}>
                {t}
              </Chip>
            ))}
          </div>
        </div>

        <Plate
          as="aside"
          className="flex flex-[1_1_300px] flex-col gap-[18px] px-7 py-[26px]"
          aria-label="What Partdex is tracking"
        >
          <Manifest
            className="gap-x-4 gap-y-2 text-[13px] leading-5"
            items={[
              ['Object', categories.map((c) => c.name).join(', ')],
              ['Shops', shops.map((s) => s.name).join(', ')],
              ['Parts', parts.length],
              ['Checked', formatShortDateTime(catalog.checkedAt)],
            ]}
          />
          <div className="grid gap-3 border-t-2 border-dashed border-ink pt-[18px]">
            <div className="flex items-center gap-3.5">
              <PriceTag swing={false} className="flex-none">
                Lowest
              </PriceTag>
              <span className="text-[15px] leading-[21px]">Lowest price that isn't out of stock</span>
            </div>
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className={cn('h-[30px] w-[82px] flex-none rounded-sm border-2 border-ink', stripes)}
              />
              <span className="text-[15px] leading-[21px]">Out of stock, not counted</span>
            </div>
          </div>
        </Plate>
      </Wrap>

      <HazardBand />

      <Wrap as="section" className="pt-14" aria-labelledby="prices-t">
        <SectionHead
          id="prices-t"
          title={`${board.name} prices`}
          action={
            <Button as={Link} variant="plate" to={`/search?type=${board.id}`}>
              All {countOf(boardTotal, board.id)}
              <ArrowRightIcon />
            </Button>
          }
        >
          Checked {formatDate(catalog.checkedAt)}. Parts sold at both shops come first. Each part's lowest price carries
          the tag.
        </SectionHead>
        <div role="group" aria-label="Part type on the board" className="mb-4 flex flex-wrap items-center gap-2.5">
          <Label aria-hidden="true">Show</Label>
          <SegmentedControl
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            value={board.id}
            onChange={setBoardType}
          />
        </div>
        {/* Phones: the same parts as search-style rows, each shop's price in view. */}
        <ul className="m-0 flex list-none flex-col gap-4 p-0 sm:hidden">
          {rows.map((part, i) => (
            <PartRow key={`${board.id}-${part.id}`} part={part} shops={shops} index={i} />
          ))}
        </ul>
        <div className="max-sm:hidden">
          <Board labelledBy="prices-t" tableClassName="min-w-[760px]">
            <thead>
              <tr className="bg-rack">
                <Label as="th" scope="col" className="w-[52%] border-b-2 border-ink px-5 py-3 text-left">
                  Part
                </Label>
                {shops.map((s) => (
                  <Label
                    as="th"
                    key={s.id}
                    scope="col"
                    className="border-b-2 border-ink px-5 py-3 text-right whitespace-nowrap"
                  >
                    <span className="inline-flex w-max items-center gap-2.5">
                      <ShopLogo shop={s} height={26} decorative />
                      {s.name}
                    </span>
                  </Label>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((part, i) => (
                <tr key={`${board.id}-${part.id}`} className={rowHover}>
                  <th scope="row" className="h-[72px] px-5 py-2.5 text-left font-normal">
                    <span className="flex items-center gap-4">
                      <PartImage src={part.image} alt="" size={52} />
                      <span className="min-w-0">
                        <PartName as={Link} to={`/part/${part.id}`}>
                          {part.name}
                        </PartName>
                        <Spec>{specLine(part.modelNumber, ...part.specs.slice(1))}</Spec>
                      </span>
                    </span>
                  </th>
                  {shops.map((s) => {
                    const offer = part.offers.find((o) => o.shop.id === s.id);
                    return (
                      <td
                        key={s.id}
                        className={cn('px-5 text-right whitespace-nowrap', offer?.stock === 'out' && stripes)}
                      >
                        <OfferPrice offer={offer} delay={i * 80} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </Board>
        </div>
      </Wrap>

      <Wrap className="pt-[88px]">
        <DropsTeaser catalog={catalog} />
      </Wrap>

      <Wrap as="section" className="pt-[88px]" aria-labelledby="shops-t">
        <SectionHead
          id="shops-t"
          title="Shops"
          action={
            <Button as={Link} variant="plate" to="/shops">
              How shops are checked
              <ArrowRightIcon />
            </Button>
          }
        />
        <ul className="m-0 flex list-none flex-wrap rounded-md border-2 border-ink bg-plate p-0">
          {shops.map((s, i) => (
            <li
              key={s.id}
              className={cn(
                'flex flex-[1_1_320px] items-center gap-[18px] px-6 py-[22px]',
                i > 0 && 'border-l-2 border-ink max-[720px]:border-t-2 max-[720px]:border-l-0',
              )}
            >
              <ShopLogo shop={s} height={48} />
              <span>
                <PartName as={Link} size="xl" to="/shops">
                  {s.name}
                </PartName>
                <Spec>
                  {plural(s.count, 'listing')} · Checked {formatShortDateTime(catalog.checkedAt)}
                </Spec>
              </span>
            </li>
          ))}
        </ul>
      </Wrap>

      <section aria-labelledby="how-t" className="mt-24 bg-nylon text-on-nylon">
        {/* The hazard band, recolored for the dark nylon panel. */}
        <div
          aria-hidden="true"
          className="h-[22px] bg-[repeating-linear-gradient(135deg,var(--color-on-nylon)_0_11px,var(--color-nylon)_11px_22px)]"
        />
        <Wrap className="pt-16 pb-[72px]">
          <Display id="how-t" quoted className="mb-10 text-[clamp(44px,5vw,60px)]">
            How it works
          </Display>
          <dl className="m-0 flex flex-wrap gap-x-14 gap-y-9">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.title} className="flex-[1_1_280px]">
                <Display as="dt" quoted className="text-[30px] leading-none!">
                  {item.title}
                </Display>
                <dd className="m-0 mt-3.5 max-w-[40ch]">{item.body}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
      </section>
    </>
  );
}
