import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Button from '../components/ui/Button.jsx';
import Label from '../components/ui/Label.jsx';
import Num from '../components/ui/Num.jsx';
import Board from '../components/ui/Board.jsx';
import PartName from '../components/ui/PartName.jsx';
import Spec from '../components/ui/Spec.jsx';
import HazardBand from '../components/ui/HazardBand.jsx';
import HazardPanel from '../components/ui/HazardPanel.jsx';
import SegmentedControl from '../components/ui/SegmentedControl.jsx';
import { rowHover } from '../components/ui/styles.js';
import PriceDelta from '../components/PriceDelta.jsx';
import MoveRow from '../components/MoveRow.jsx';
import PriceTag from '../components/PriceTag.jsx';
import ShopLogo from '../components/ShopLogo.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { ArrowRightIcon } from '../components/icons.jsx';
import { getChanges, pluralNoun } from '../lib/api.js';
import { movesFor, pctOf } from '../lib/deals.js';
import { formatDate, formatPrice, plural, specLine } from '../lib/format.js';
import { daysBefore } from '../lib/history.js';
import { useLoad } from '../lib/useLoad.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const RANGES = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
];

// Long tables get cut here, with a button for the rest.
const FIRST_ROWS = 25;

/**
 * A plate for "nothing to show here", with the hazard panel on its right.
 * @param {{ title: string, children: React.ReactNode }} props
 */
function NoticePlate({ title, children }) {
  return (
    <Plate className="flex min-h-[220px] overflow-hidden">
      <div className="flex flex-1 flex-col justify-center gap-3.5 px-8 py-9 max-sm:px-5">
        <Display as="h2" quoted className="text-[clamp(36px,5vw,56px)]">
          {title}
        </Display>
        {children}
      </div>
      <HazardPanel className="max-sm:w-8" />
    </Plate>
  );
}

/**
 * "PRICE DROPS": each part's lowest in-stock price today vs 7 or 30 days ago.
 * Drops first, biggest percent first; rises below, with the reason in words.
 */
export default function Deals() {
  /** @type {import('../lib/api.js').Catalog} */
  const catalog = useOutletContext();
  usePageTitle('Price drops');
  const [params, setParams] = useSearchParams();
  const [showAll, setShowAll] = useState(false);
  const [showAllUp, setShowAllUp] = useState(false);
  const { data: changes, error, loading, retry } = useLoad(getChanges, 'changes');

  const range = params.get('since') === '30' ? '30' : '7';
  const type = catalog.categories.some((c) => c.id === params.get('type')) ? params.get('type') : '';
  /** @param {Record<string, string>} next */
  const update = (next) => {
    const merged = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      if (v && !(k === 'since' && v === '7')) merged.set(k, v);
      else merged.delete(k);
    }
    setParams(merged, { replace: true });
    setShowAll(false);
    setShowAllUp(false);
  };

  const data = changes?.ranges[range] ?? null;
  const down = data ? movesFor(data.down, catalog, type) : [];
  const up = data ? movesFor(data.up, catalog, type) : [];
  const shownDown = showAll ? down : down.slice(0, FIRST_ROWS);
  const shownUp = showAllUp ? up : up.slice(0, FIRST_ROWS);
  const maxPct = Math.max(...down.map(pctOf), 0.0001);
  const firstDate = changes?.firstDate ?? catalog.checkedAt.slice(0, 10);
  const what = pluralNoun(type);

  return (
    <>
      <Wrap
        as="section"
        className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pt-14 pb-12"
        aria-labelledby="deals-t"
      >
        <div className="min-w-0 flex-[999_1_560px]">
          <Display as="h1" id="deals-t" quoted className="text-[clamp(56px,8vw,96px)]">
            Price drops
          </Display>
          <p className="mt-5 mb-0 max-w-[58ch] text-[19px] leading-[29px]">
            {data
              ? `Bumaba ang presyo. Each part's lowest in-stock price today, compared with ${formatDate(data.since)}. Price rises are listed too, below.`
              : `Each part's lowest in-stock price today, compared with ${range} days ago. Price rises show up here too.`}
          </p>
        </div>
        <div className="flex flex-col items-start gap-3">
          <div role="group" aria-label="Compare with" className="flex flex-wrap items-center gap-2.5">
            <Label aria-hidden="true" className="w-[108px] whitespace-nowrap">
              Compare with
            </Label>
            <SegmentedControl options={RANGES} value={range} onChange={(v) => update({ since: v })} />
          </div>
          <div role="group" aria-label="Part type" className="flex flex-wrap items-center gap-2.5">
            <Label aria-hidden="true" className="w-[108px] whitespace-nowrap">
              Show
            </Label>
            <SegmentedControl
              options={[
                { value: '', label: 'All' },
                ...catalog.categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
              value={type}
              onChange={(v) => update({ type: v })}
            />
          </div>
        </div>
      </Wrap>

      <HazardBand />

      {loading && (
        <Wrap className="pt-14 pb-24">
          <Plate className="flex min-h-[220px] items-center px-8" aria-busy="true">
            <Label className="text-ink-muted">Loading price changes…</Label>
          </Plate>
        </Wrap>
      )}

      {error && (
        <Wrap className="pt-14 pb-24">
          <NoticePlate title="Couldn't load changes">
            <p className="m-0 max-w-[56ch]">Today's prices still work. Try again, or compare them on Search.</p>
            <Button type="button" variant="plate" className="mt-2 self-start" onClick={retry}>
              Try again
            </Button>
          </NoticePlate>
        </Wrap>
      )}

      {!loading && !error && !data && (
        <Wrap className="pt-14 pb-24">
          <NoticePlate title="Not enough days yet">
            <p className="m-0 max-w-[56ch]">
              Wala pa. Partdex started checking on {formatDate(firstDate)}, so there's no {range}-day-old price to
              compare with. The first {range}-day changes land here on{' '}
              {formatDate(daysBefore(firstDate, -Number(range)))}.
            </p>
            <Button as={Link} variant="plate" className="mt-2 self-start" to="/search">
              Compare today's prices
              <ArrowRightIcon />
            </Button>
          </NoticePlate>
        </Wrap>
      )}

      {data && (
        <>
          <Wrap as="section" className="pt-14" aria-labelledby="down-t">
            <SectionHead
              id="down-t"
              title="Went down"
              action={
                <Label as="p" className="m-0 text-ink-muted">
                  {plural(down.length, 'part')} · biggest drop first
                </Label>
              }
            />
            {down.length === 0 ? (
              <NoticePlate title="Nothing went down">
                <p className="m-0 max-w-[56ch]">
                  No {what} got cheaper since {formatDate(data.since)}.
                </p>
              </NoticePlate>
            ) : (
              <>
                {/* Phones: rows instead of a five-column table. */}
                <div className="border-t-2 border-ink sm:hidden">
                  {shownDown.map((m) => (
                    <MoveRow key={m.productId} move={m} />
                  ))}
                </div>
                <div className="max-sm:hidden">
                  <Board labelledBy="down-t" tableClassName="min-w-[920px]">
                    <thead>
                      <tr className="bg-rack">
                        <Label as="th" scope="col" className="w-[34%] border-b-2 border-ink px-5 py-3 text-left">
                          Part
                        </Label>
                        <Label as="th" scope="col" className="border-b-2 border-ink px-5 py-3 text-left">
                          Drop
                        </Label>
                        <Label as="th" scope="col" className="border-b-2 border-ink px-5 py-3 text-right">
                          Was
                        </Label>
                        <Label as="th" scope="col" className="border-b-2 border-ink px-5 py-3 text-right">
                          Now
                        </Label>
                        <Label as="th" scope="col" className="border-b-2 border-ink px-5 py-3 text-left">
                          Lowest at
                        </Label>
                      </tr>
                    </thead>
                    <tbody>
                      {shownDown.map((m, i) => (
                        <tr key={m.productId} className={rowHover}>
                          <th scope="row" className="h-[76px] px-5 py-2.5 text-left font-normal">
                            <PartName as={Link} to={`/part/${m.part.id}`}>
                              {m.part.name}
                            </PartName>
                            <Spec>{specLine(m.part.modelNumber, m.part.capacity)}</Spec>
                          </th>
                          <td className="min-w-[220px] px-5">
                            <PriceDelta was={m.was} now={m.now} />
                            <span aria-hidden="true" className="mt-2 block h-2 bg-rack">
                              <span
                                className="block h-full origin-left bg-ink motion-safe:animate-grow"
                                style={{
                                  width: `${(pctOf(m) / maxPct) * 100}%`,
                                  animationDelay: `${Math.min(i, 12) * 60}ms`,
                                }}
                              />
                            </span>
                          </td>
                          <td className="px-5 text-right">
                            <s className="text-ink-muted">
                              <Num className="text-[15px]">{formatPrice(m.was)}</Num>
                            </s>
                            <span className="sr-only"> before</span>
                          </td>
                          <td className="px-5 text-right">
                            <PriceTag price={m.now} delay={200 + Math.min(i, 12) * 70} />
                          </td>
                          <td className="px-5">
                            <span className="inline-flex w-max items-center gap-2.5 whitespace-nowrap">
                              <ShopLogo shop={{ id: m.shopId, name: m.shopName }} height={28} decorative />
                              {m.shopName}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Board>
                </div>
                {down.length > FIRST_ROWS && (
                  <Button type="button" variant="plate" className="mt-4" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? `Show the first ${FIRST_ROWS}` : `Show all ${down.length} drops`}
                  </Button>
                )}
              </>
            )}
          </Wrap>

          <Wrap as="section" className="flex flex-wrap gap-x-14 gap-y-8 pt-[88px] pb-24" aria-labelledby="up-t">
            <div className="flex-[1_1_300px] self-start sm:sticky sm:top-6">
              <Display id="up-t" quoted className="text-[clamp(44px,5vw,60px)]">
                Went up
              </Display>
              <p className="mt-4 mb-0 max-w-[40ch] text-ink-muted">
                Same check, other direction. A part can go up when its cheapest shop sells out and the next shop's price
                becomes the lowest.
              </p>
              <Label as="p" className="mt-4 mb-0">
                {plural(up.length, 'part')} went up
                {/* The "didn't move" count covers every part type, so it only shows unfiltered. */}
                {!type && ` · ${plural(data.same, 'part')} didn't move`}
              </Label>
            </div>
            <div className="min-w-0 flex-[2_1_560px] border-t-2 border-ink">
              {up.length === 0 && (
                <p className="m-0 border-b border-ink px-2 py-5">
                  Walang tumaas. No {what} got pricier since {formatDate(data.since)}.
                </p>
              )}
              {shownUp.map((m) => (
                <MoveRow key={m.productId} move={m} />
              ))}
              {up.length > FIRST_ROWS && (
                <Button type="button" variant="plate" className="mt-4" onClick={() => setShowAllUp((v) => !v)}>
                  {showAllUp ? `Show the first ${FIRST_ROWS}` : `Show all ${up.length} rises`}
                </Button>
              )}
            </div>
          </Wrap>
        </>
      )}
    </>
  );
}
