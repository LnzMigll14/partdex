import { lazy, Suspense } from 'react';
import SectionHead from './SectionHead.jsx';
import Plate from './ui/Plate.jsx';
import Label from './ui/Label.jsx';
import Num from './ui/Num.jsx';
import Button from './ui/Button.jsx';
import { stripes } from './ui/styles.js';
import { ChevronIcon } from './icons.jsx';
import { cn } from '../lib/cn.js';
import { getHistory } from '../lib/api.js';
import { historyView, WINDOW_DAYS } from '../lib/history.js';
import { formatDate, formatDay, formatPrice, spokenPrice } from '../lib/format.js';
import { useLoad } from '../lib/useLoad.js';

// The chart and its animation library (motion) only load on Part pages.
const HistoryChart = lazy(() => import('./HistoryChart.jsx'));

/** @typedef {import('../lib/history.js').HistoryView} HistoryView */

/**
 * What a screen reader hears instead of the chart: each shop's first and last
 * buyable price in the window.
 * @param {HistoryView} view
 */
function describe(view) {
  const parts = view.series.map((s) => {
    const prices = view.rows.map((r) => r.prices[s.shopId]).filter((p) => p != null);
    if (prices.length === 0) return `${s.name} (${s.styleName} line) was out of stock the whole time`;
    const [first, last] = [prices[0], prices.at(-1)];
    return first === last
      ? `${s.name} (${s.styleName} line) stayed at ${spokenPrice(last)}`
      : `${s.name} (${s.styleName} line) went from ${spokenPrice(first)} to ${spokenPrice(last)}`;
  });
  return `Price history, ${formatDate(view.firstDate)} to ${formatDate(view.lastDate)}. ${parts.join('. ')}.`;
}

/** "today", "Nov 27" */
const when = (date, view) => (date === view.lastDate ? 'today' : formatDay(date));

/**
 * A plate with the hair stripe down its left side: the "nothing to chart yet" look.
 * @param {{ children: React.ReactNode }} props
 */
function EmptyPlate({ children }) {
  return (
    <Plate className="flex min-h-[180px] overflow-hidden">
      <div aria-hidden="true" className={cn('relative w-[72px] flex-none border-r-2 border-ink max-sm:w-6', stripes)} />
      <div className="flex flex-1 flex-col justify-center gap-3 px-7 py-7 max-sm:px-5">{children}</div>
    </Plate>
  );
}

/**
 * The Part page's "PRICE HISTORY" section: each shop's daily price over the
 * last 7 or 30 days as step lines, a low/high strip, and the changes as a table.
 * @param {{ part: import('../lib/api.js').Part, shops: import('../lib/api.js').Shop[] }} props
 */
export default function PriceHistory({ part, shops }) {
  const { data, error, loading, retry } = useLoad(() => getHistory(part.id), part.id);
  const view = data ? historyView(data, shops) : null;
  // Every shop out of stock every day: nothing to draw, but the stock changes still matter.
  const nothingToDraw = view && view.rows.every((r) => Object.values(r.prices).every((p) => p == null));
  const shopName = (id) => shops.find((s) => s.id === id)?.name ?? id;

  let intro = null;
  if (view && view.days > 1) {
    intro =
      view.trackedSince === view.firstDate && view.days < WINDOW_DAYS
        ? `Daily price at each shop since tracking started on ${formatDate(view.firstDate)}. That's all there is so far.`
        : `Daily price at each shop, ${formatDate(view.firstDate)} to ${formatDate(view.lastDate)}.`;
  }

  return (
    <section className="pt-[88px]" aria-labelledby="hist-t">
      <SectionHead
        id="hist-t"
        title="Price history"
      >
        {intro}
      </SectionHead>

      {loading && (
        <Plate className="flex min-h-[180px] items-center px-7" aria-busy="true">
          <Label className="text-ink-muted">Loading price history…</Label>
        </Plate>
      )}

      {error && (
        <EmptyPlate>
          <p className="m-0 text-lg leading-7">
            Couldn't load this part's price history. Today's prices above are fine.
          </p>
          <Button type="button" variant="plate" className="self-start" onClick={retry}>
            Try again
          </Button>
        </EmptyPlate>
      )}

      {!loading && !error && (!view || view.days < 2) && (
        <EmptyPlate>
          <p className="m-0 max-w-[62ch] text-lg leading-7">
            {view
              ? `Partdex started checking this part on ${formatDate(view.firstDate)}. After the next daily check, this shows each shop's price over time.`
              : "This part hasn't been through a daily check yet. Its price history starts with the next one."}
          </p>
          <Label as="p" className="m-0 text-ink-muted">
            Today: {part.offers.map((o) => `${o.shop.name} ${formatPrice(o.price)}`).join(' · ')}
          </Label>
        </EmptyPlate>
      )}

      {view && view.days > 1 && (
        <>
          {nothingToDraw ? (
            <EmptyPlate>
              <p className="m-0 max-w-[62ch] text-lg leading-7">
                Out of stock at every shop since {formatDate(view.firstDate)}, so there's no price line to draw.
              </p>
            </EmptyPlate>
          ) : (
            <Plate className="px-7 pt-7 pb-5 max-sm:px-3 max-sm:pt-5">
              <Suspense
                fallback={
                  <div className="flex h-[370px] items-center">
                    <Label className="text-ink-muted">Loading chart…</Label>
                  </div>
                }
              >
                <HistoryChart view={view} label={describe(view)} />
              </Suspense>
              <dl className="mx-0 mt-5 mb-0 flex flex-wrap gap-x-12 gap-y-3 border-t-2 border-dashed border-ink pt-[18px] font-mono text-[13px] leading-5 uppercase font-stretch-[87.5%] max-sm:mx-2">
                {view.low && (
                  <div className="flex gap-2.5">
                    <dt>{view.days >= WINDOW_DAYS ? '30-day low:' : 'Lowest:'}</dt>
                    <dd className="m-0">
                      <Num className="text-[13px]">{formatPrice(view.low.price)}</Num>, {shopName(view.low.shopId)},{' '}
                      {when(view.low.date, view)}
                    </dd>
                  </div>
                )}
                {view.high && view.high.price !== view.low?.price && (
                  <div className="flex gap-2.5">
                    <dt>{view.days >= WINDOW_DAYS ? '30-day high:' : 'Highest:'}</dt>
                    <dd className="m-0">
                      <Num className="text-[13px]">{formatPrice(view.high.price)}</Num>, {shopName(view.high.shopId)},{' '}
                      {when(view.high.date, view)}
                    </dd>
                  </div>
                )}
                {view.weekAgo && (
                  <div className="flex gap-2.5">
                    <dt>Lowest 7 days ago:</dt>
                    <dd className="m-0">
                      <Num className="text-[13px]">{formatPrice(view.weekAgo.price)}</Num>,{' '}
                      {formatDay(view.weekAgo.date)}
                    </dd>
                  </div>
                )}
              </dl>
            </Plate>
          )}

          <details className="group/table mt-4 rounded-md border-2 border-ink bg-plate">
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-2.5 px-[22px] font-[650] [&::-webkit-details-marker]:hidden">
              <ChevronIcon className="transition-transform duration-160 ease-out group-open/table:rotate-90 motion-reduce:transition-none" />
              Show price changes as a table
            </summary>
            <div className="relative overflow-x-auto border-t-2 border-ink">
              {view.steps.length === 0 ? (
                <p className="m-0 px-[22px] py-4">
                  No changes since {formatDate(view.firstDate)}. Every shop kept the same price.
                </p>
              ) : (
                <table className="w-full min-w-[520px] border-collapse text-[15px] [&_tbody_tr>*]:border-t [&_tbody_tr>*]:border-ink">
                  <caption className="sr-only">Price changes by day and shop, newest first</caption>
                  <thead className="bg-rack">
                    <tr>
                      <Label as="th" scope="col" className="px-[22px] py-2.5 text-left">
                        Date
                      </Label>
                      <Label as="th" scope="col" className="px-[22px] py-2.5 text-left">
                        Shop
                      </Label>
                      <Label as="th" scope="col" className="px-[22px] py-2.5 text-right">
                        Old price
                      </Label>
                      <Label as="th" scope="col" className="px-[22px] py-2.5 text-right">
                        New price
                      </Label>
                    </tr>
                  </thead>
                  <tbody>
                    {view.steps.map((step) => (
                      <tr key={`${step.date}-${step.shopId}`}>
                        <td className="px-[22px] py-2.5">{formatDate(step.date)}</td>
                        <td className="px-[22px] py-2.5">{shopName(step.shopId)}</td>
                        {[step.from, step.to].map((price, i) => (
                          <td key={i} className="px-[22px] py-2.5 text-right">
                            {price != null ? (
                              <Num className="text-[15px]">{formatPrice(price)}</Num>
                            ) : (
                              <Label className="text-ink-muted">Out of stock</Label>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </details>
        </>
      )}
    </section>
  );
}
