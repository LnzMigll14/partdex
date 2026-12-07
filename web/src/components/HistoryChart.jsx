import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import Plate from './ui/Plate.jsx';
import Label from './ui/Label.jsx';
import Num from './ui/Num.jsx';
import SegmentedControl from './ui/SegmentedControl.jsx';
import { cn } from '../lib/cn.js';
import { formatDate, formatDay, formatPrice } from '../lib/format.js';

// A hand-drawn SVG chart, ported from a motion line chart into the Stockroom
// look: ink step lines told apart by line style, a plate tooltip, no color.
//
// How it moves (all of it skipped under prefers-reduced-motion):
// - the lines draw in left to right the first time the chart scrolls into view
// - "7 DAYS" / "30 DAYS" zooms the day axis and refits the price axis, so the
//   lines slide into place instead of redrawing
// - the crosshair glides from day to day, and the tooltip follows on a spring
//
// React renders the structure once; a single `paint` function writes every
// moving SVG attribute straight to the DOM, so animation frames never re-render.

/** @typedef {import('../lib/history.js').HistoryView} HistoryView */
/** @typedef {import('../lib/history.js').Series} Series */
/** @typedef {import('../lib/history.js').Row} Row */

const HEIGHT = 280;
// Room above the top gridline, and the gap between the crosshair and the tooltip.
const TOP = 12;
const GAP = 14;
const GUTTER = 'w-[78px] max-sm:w-[66px]';

// Critically damped springs: they settle without overshooting (no bounce).
const SETTLE = { type: 'spring', stiffness: 170, damping: 26, restDelta: 0.001 };
const GLIDE = { type: 'spring', stiffness: 420, damping: 41, restDelta: 0.001 };
const FOLLOW = { stiffness: 420, damping: 41, restDelta: 0.01 };
const DRAW = { duration: 0.85, ease: [0.65, 0, 0.35, 1] };
const FADE = { duration: 0.24, ease: [0.22, 1, 0.36, 1] };

const RANGES = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
];

/** A calendar date as a whole day number, so gaps between checks keep their width. */
const dayNumber = (iso) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/**
 * A price axis in even steps people read easily (₱100, ₱500, ₱1,000…), with a
 * little room above and below. Null when there's no price to fit.
 * @param {number[]} prices
 */
function axisBounds(prices) {
  if (prices.length === 0) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = Math.max(max - min, max * 0.04);
  const step = [50, 100, 250, 500, 1000, 2500, 5000].find((s) => span / s <= 5) ?? 10000;
  const lo = Math.max(0, Math.floor((min - span * 0.1) / step) * step);
  const hi = Math.ceil((max + span * 0.1) / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  return { lo, hi, ticks };
}

/**
 * Day labels that fit: at most one per 76px, counted back from the latest so
 * today always shows.
 * @param {number[]} indexes  the rows on screen
 * @param {number} width
 */
function axisPicks(indexes, width) {
  if (!width || indexes.length === 0) return [];
  const room = Math.max(2, Math.floor(width / 76));
  const stride = Math.ceil(indexes.length / room);
  return [...indexes].reverse().filter((_, rank) => rank % stride === 0);
}

/** "₱5,195", "out of stock" or "not listed" for one shop on one day. */
function priceText(row, shopId) {
  const price = row.prices[shopId];
  if (price != null) return formatPrice(price);
  return row.out[shopId] ? 'out of stock' : 'not listed';
}

/** One price row inside the scale: its y in pixels, following the animated price axis. */
function useRowY(value, lo, hi) {
  return useTransform(() => {
    const span = hi.get() - lo.get() || 1;
    return Math.round(TOP + (1 - (value - lo.get()) / span) * (HEIGHT - TOP)) + 0.5;
  });
}

/** A dashed hair gridline that rides the price axis and fades in or out as the axis changes. */
function Gridline({ value, lo, hi }) {
  const y = useRowY(value, lo, hi);
  return (
    <motion.line
      className="stroke-hair"
      strokeDasharray="4 4"
      x1={0}
      x2="100%"
      y1={y}
      y2={y}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={FADE}
    />
  );
}

/** A price label in the left gutter, on the same row as its gridline. */
function TickLabel({ value, lo, hi }) {
  const y = useRowY(value, lo, hi);
  return (
    <motion.span
      className="absolute top-0 right-3 -translate-y-1/2 font-mono text-xs leading-4 text-ink-muted tabular-nums font-stretch-[87.5%]"
      style={{ y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={FADE}
    >
      {formatPrice(value)}
    </motion.span>
  );
}

/**
 * A line sample for the legend, drawn the same way as the chart line.
 * @param {{ width: number, dash?: string, className?: string }} props
 */
function LineSample({ width, dash, className }) {
  return (
    <svg
      width="34"
      height="10"
      viewBox="0 0 34 10"
      aria-hidden="true"
      focusable="false"
      className={cn('flex-none', className)}
    >
      <path d="M1 5h32" stroke="currentColor" strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
    </svg>
  );
}

/**
 * The tooltip's content: a plate with the day and each shop's price that day.
 * @param {{ row: Row, series: Series[] }} props
 */
function DayTip({ row, series }) {
  const buyable = series.map((s) => row.prices[s.shopId]).filter((p) => p != null);
  const lowest = buyable.length > 1 ? Math.min(...buyable) : null;
  return (
    <Plate className="flex w-60 flex-col gap-1.5 px-4 py-3.5">
      <Label>{formatDate(row.date)}</Label>
      {series.map((s) => {
        const price = row.prices[s.shopId];
        return (
          <span key={s.shopId} className="flex items-center gap-2.5 text-sm">
            <LineSample width={s.width} dash={s.dash} className="w-6" />
            <span className="flex-1">{s.name}</span>
            {price != null ? (
              <Num className="text-sm">
                {formatPrice(price)}
                {price === lowest && ' · lowest'}
              </Num>
            ) : (
              <Label className="text-ink-muted">{row.out[s.shopId] ? 'Out of stock' : 'Not listed'}</Label>
            )}
          </span>
        );
      })}
    </Plate>
  );
}

/**
 * Each shop's daily price as ink step lines, with legend toggles, a 7 / 30 day
 * switch, and a crosshair you can drag, hover or move with the arrow keys.
 * Lazy-loaded by PriceHistory, so only Part pages download `motion`.
 * @param {{ view: HistoryView, label: string }} props
 *   label: the spoken summary of the whole chart
 */
export default function HistoryChart({ view, label }) {
  const { rows, series } = view;
  const reduced = useReducedMotion();
  const figure = useRef(null);
  const plot = useRef(null);
  const tip = useRef(null);
  const clip = useRef(null);
  const crosshair = useRef(null);
  const lines = useRef(new Map());
  const dots = useRef(new Map());
  const dayLabels = useRef(new Map());
  const inView = useInView(figure, { once: true, amount: 0.3 });
  const clipId = `hist-clip-${view.lastDate}`;

  const days = rows.map((r) => dayNumber(r.date));
  const lastDay = days.at(-1);
  const last = rows.length - 1;
  // A 7-day view only makes sense once there are more than 7 days.
  const canZoom = lastDay - days[0] >= 7;

  const [range, setRange] = useState('30');
  const [hidden, setHidden] = useState(/** @type {string[]} */ ([]));
  const [active, setActive] = useState(/** @type {number|null} */ (null));
  const [plotWidth, setPlotWidth] = useState(0);

  const fromDay = range === '7' && canZoom ? lastDay - 6 : days[0];
  const shownIndexes = rows.map((_, i) => i).filter((i) => days[i] >= fromDay);
  const firstShown = shownIndexes[0];
  const visible = series.filter((s) => !hidden.includes(s.shopId));
  const allHidden = visible.length === 0;

  // The price axis fits only the days and shops on screen. When there's nothing
  // to fit (every line hidden), it keeps the last one.
  const fitted = axisBounds(
    shownIndexes.flatMap((i) => visible.map((s) => rows[i].prices[s.shopId])).filter((p) => p != null),
  );
  const [scale, setScale] = useState(() => fitted ?? { lo: 0, hi: 1, ticks: [] });
  if (fitted && (fitted.lo !== scale.lo || fitted.hi !== scale.hi)) setScale(fitted);

  const index = active === null ? null : clamp(active, firstShown, last);
  const scrubbing = index !== null;
  const row = rows[index ?? last];

  // Animated values the painter reads. They start at their targets, so the
  // first paint is already in place.
  const xFrom = useMotionValue(fromDay);
  const yLo = useMotionValue(scale.lo);
  const yHi = useMotionValue(scale.hi);
  const drawn = useMotionValue(0);
  const cursor = useMotionValue(lastDay);
  const tipTargetX = useMotionValue(0);
  const tipTargetY = useMotionValue(0);
  const tipSpringX = useSpring(tipTargetX, FOLLOW);
  const tipSpringY = useSpring(tipTargetY, FOLLOW);
  const width = useRef(0);
  const tipSize = useRef({ w: 0, h: 0 });

  // The painter runs outside React's render, so it reads the latest props from here.
  const live = useRef({ rows, series, days, hidden });
  useLayoutEffect(() => {
    live.current = { rows, series, days, hidden };
  });

  // The one writer for every moving attribute: lines, the draw-in clip, the
  // crosshair, the dots, the day labels and the tooltip's target position.
  const paint = useCallback(() => {
    const w = width.current;
    if (!w) return;
    const { rows: rs, series: ss, days: ds, hidden: hs } = live.current;
    const end = ds.at(-1);
    const start = xFrom.get();
    const span = end - start || 1;
    const lo = yLo.get();
    const yspan = yHi.get() - lo || 1;
    const X = (day) => ((day - start) / span) * w;
    const Y = (price) => TOP + (1 - (price - lo) / yspan) * (HEIGHT - TOP);

    // Step lines: a price holds from its check until the next one, then jumps.
    // Out-of-stock days break the line.
    for (const s of ss) {
      let d = '';
      let open = false;
      rs.forEach((r, i) => {
        const price = r.prices[s.shopId];
        if (price == null) {
          open = false;
          return;
        }
        const y = Y(price).toFixed(1);
        d += open ? `V${y}` : `M${X(ds[i]).toFixed(1)},${y}`;
        d += `H${X(ds[i + 1] ?? ds[i]).toFixed(1)}`;
        open = i < rs.length - 1 && rs[i + 1].prices[s.shopId] != null;
      });
      lines.current.get(s.shopId)?.setAttribute('d', d);
    }
    clip.current?.setAttribute('width', String(drawn.get() * (w + 8)));

    // Crosshair and dots at the cursor's day. A dot sits on its step, so it
    // jumps when the glide passes a check, the same as the line.
    const at = cursor.get();
    const cx = Math.round(X(at)) + 0.5;
    crosshair.current?.setAttribute('x1', String(cx));
    crosshair.current?.setAttribute('x2', String(cx));
    let dayIndex = 0;
    while (dayIndex < ds.length - 1 && ds[dayIndex + 1] <= at + 1e-6) dayIndex++;
    const dotYs = [];
    for (const s of ss) {
      const dot = dots.current.get(s.shopId);
      if (!dot) continue;
      const price = rs[dayIndex].prices[s.shopId];
      const show = price != null && !hs.includes(s.shopId);
      dot.style.visibility = show ? 'visible' : 'hidden';
      if (!show) continue;
      dot.setAttribute('cx', cx.toFixed(1));
      dot.setAttribute('cy', Y(price).toFixed(1));
      dotYs.push(Y(price));
    }

    // Day labels slide with the zoom; the first and last lean inward so they never leave the plot.
    for (const [i, node] of dayLabels.current) {
      const x = clamp(X(ds[i]), 0, w);
      node.style.left = `${x}px`;
      node.style.translate = `${-(x / w) * 100}% 0`;
    }

    // The tooltip sits beside the crosshair, flips sides before it would leave
    // the plot, and centres on the dots it describes.
    const { w: tw, h: th } = tipSize.current;
    let tx = cx + GAP;
    if (tx + tw > w) tx = cx - GAP - tw;
    tipTargetX.set(clamp(tx, 0, Math.max(0, w - tw)));
    const middle = dotYs.length ? dotYs.reduce((a, b) => a + b, 0) / dotYs.length : HEIGHT / 2;
    tipTargetY.set(clamp(middle - th / 2, 0, Math.max(0, HEIGHT - th)));
  }, [cursor, drawn, tipTargetX, tipTargetY, xFrom, yHi, yLo]);

  useMotionValueEvent(xFrom, 'change', paint);
  useMotionValueEvent(yLo, 'change', paint);
  useMotionValueEvent(yHi, 'change', paint);
  useMotionValueEvent(drawn, 'change', paint);
  useMotionValueEvent(cursor, 'change', paint);
  useLayoutEffect(paint);

  // The plot draws in its own pixels: measure it, follow resizes, and size the tooltip for its flip.
  useLayoutEffect(() => {
    const node = plot.current;
    const bubble = tip.current;
    if (!node) return undefined;
    const read = () => {
      width.current = node.clientWidth;
      setPlotWidth(node.clientWidth);
      if (bubble) tipSize.current = { w: bubble.offsetWidth, h: bubble.offsetHeight };
      paint();
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    if (bubble) observer.observe(bubble);
    return () => observer.disconnect();
  }, [paint]);

  // Zoom the day axis and refit the price axis together.
  useEffect(() => {
    if (reduced) {
      xFrom.jump(fromDay);
      yLo.jump(scale.lo);
      yHi.jump(scale.hi);
      paint();
      return undefined;
    }
    const controls = [animate(xFrom, fromDay, SETTLE), animate(yLo, scale.lo, SETTLE), animate(yHi, scale.hi, SETTLE)];
    return () => controls.forEach((c) => c.stop());
  }, [fromDay, paint, reduced, scale.hi, scale.lo, xFrom, yHi, yLo]);

  // The lines draw in left to right the first time the chart is seen.
  useEffect(() => {
    if (reduced) {
      drawn.jump(1);
      return undefined;
    }
    if (!inView || drawn.get() >= 1) return undefined;
    const controls = animate(drawn, 1, DRAW);
    return () => controls.stop();
  }, [drawn, inView, reduced]);

  // The crosshair appears on the first day you point at and glides between the ones after it.
  const wasScrubbing = useRef(false);
  useEffect(() => {
    if (index === null) {
      wasScrubbing.current = false;
      return undefined;
    }
    const to = days[index];
    if (reduced || !wasScrubbing.current) {
      cursor.jump(to);
      paint();
      tipSpringX.jump(tipTargetX.get());
      tipSpringY.jump(tipTargetY.get());
    }
    wasScrubbing.current = true;
    if (reduced) return undefined;
    const controls = animate(cursor, to, GLIDE);
    return () => controls.stop();
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  /** The row nearest a pointer position, among the days on screen. */
  const rowAt = (clientX) => {
    const rect = plot.current?.getBoundingClientRect();
    if (!rect?.width) return last;
    const day = xFrom.get() + ((clientX - rect.left) / rect.width) * (lastDay - xFrom.get());
    return shownIndexes.reduce((best, i) => (Math.abs(days[i] - day) < Math.abs(days[best] - day) ? i : best), last);
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && scrubbing) {
      event.preventDefault();
      setActive(null);
      return;
    }
    const from = index ?? last + 1;
    const page = Math.max(1, Math.round(shownIndexes.length / 6));
    const next = {
      ArrowLeft: from - 1,
      ArrowDown: from - 1,
      ArrowRight: index === null ? last : from + 1,
      ArrowUp: index === null ? last : from + 1,
      PageDown: from - page,
      PageUp: from + page,
      Home: firstShown,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(clamp(next, firstShown, last));
  };

  const toggle = (shopId) =>
    setHidden((h) => (h.includes(shopId) ? h.filter((id) => id !== shopId) : [...h, shopId]));

  const valueText = `${formatDate(row.date)}: ${
    allHidden ? 'no shops shown' : visible.map((s) => `${s.name} ${priceText(row, s.shopId)}`).join(', ')
  }`;
  const picks = axisPicks(shownIndexes, plotWidth);

  return (
    <figure ref={figure} className="m-0">
      <figcaption className="sr-only">{label}</figcaption>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Shops on the chart" className="flex flex-wrap gap-2">
          {series.map((s) => {
            const on = !hidden.includes(s.shopId);
            const soldOut = rows.every((r) => r.prices[s.shopId] == null);
            return (
              <button
                key={s.shopId}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.shopId)}
                className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-sm border-2 border-ink bg-plate px-3 text-[15px] text-ink transition-colors duration-160 ease-out hover:bg-rack active:translate-y-px"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-4 flex-none place-items-center rounded-[2px] border-2 border-ink',
                    on && 'bg-ink text-plate',
                  )}
                >
                  {on && (
                    <svg width="10" height="10" viewBox="0 0 10 10" focusable="false">
                      <path d="M1.5 5.2 4 7.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                    </svg>
                  )}
                </span>
                <LineSample width={s.width} dash={s.dash} className={cn(!on && 'opacity-35')} />
                <span className={cn(!on && 'text-ink-muted')}>{s.name}</span>
                {soldOut && <Label className="text-ink-muted">Out of stock</Label>}
              </button>
            );
          })}
        </div>
        {canZoom && (
          <div role="group" aria-label="Days shown" className="flex items-center gap-2.5">
            <Label aria-hidden="true">Show</Label>
            <SegmentedControl
              options={RANGES}
              value={range}
              onChange={(v) => {
                setRange(v);
                setActive(null);
              }}
            />
          </div>
        )}
      </div>

      <div className="group/chart" data-scrubbing={scrubbing || undefined}>
        <div className="flex">
          <div aria-hidden="true" className={cn('relative flex-none', GUTTER)} style={{ height: HEIGHT }}>
            <AnimatePresence initial={false}>
              {scale.ticks.map((value) => (
                <TickLabel key={value} value={value} lo={yLo} hi={yHi} />
              ))}
            </AnimatePresence>
          </div>

          <div
            ref={plot}
            role="slider"
            tabIndex={0}
            aria-label="Price by day. Use the arrow keys to move through the days"
            aria-orientation="horizontal"
            aria-valuemin={1}
            aria-valuemax={shownIndexes.length}
            aria-valuenow={(index ?? last) - firstShown + 1}
            aria-valuetext={valueText}
            className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
            style={{ height: HEIGHT }}
            onPointerDown={(event) => {
              if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture?.(event.pointerId);
              setActive(rowAt(event.clientX));
            }}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse' || event.buttons) setActive(rowAt(event.clientX));
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') setActive(null);
            }}
            onPointerCancel={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onFocus={(event) => {
              if (event.currentTarget.matches(':focus-visible')) setActive((current) => current ?? last);
            }}
          >
            <svg width="100%" height={HEIGHT} aria-hidden="true" focusable="false" className="block overflow-visible text-ink">
              <defs>
                <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                  <rect ref={clip} x={-4} y={-8} width={0} height={HEIGHT + 16} />
                </clipPath>
              </defs>
              <AnimatePresence initial={false}>
                {scale.ticks.slice(1).map((value) => (
                  <Gridline key={value} value={value} lo={yLo} hi={yHi} />
                ))}
              </AnimatePresence>
              <line x1={0} x2="100%" y1={HEIGHT - 1} y2={HEIGHT - 1} stroke="currentColor" strokeWidth={2} />
              <line
                ref={crosshair}
                y1={TOP - 4}
                y2={HEIGHT}
                stroke="currentColor"
                strokeWidth={2}
                className="opacity-0 transition-opacity duration-160 ease-out group-data-scrubbing/chart:opacity-100"
              />
              <g clipPath={`url(#${clipId})`}>
                {series.map((s) => (
                  <path
                    key={s.shopId}
                    ref={(node) => (node ? lines.current.set(s.shopId, node) : lines.current.delete(s.shopId))}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={s.width}
                    strokeDasharray={s.dash}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn(
                      'transition-opacity duration-180 ease-out motion-reduce:transition-none',
                      hidden.includes(s.shopId) && 'opacity-0',
                    )}
                  />
                ))}
              </g>
              {series.map((s) => (
                <circle
                  key={s.shopId}
                  ref={(node) => (node ? dots.current.set(s.shopId, node) : dots.current.delete(s.shopId))}
                  r={5}
                  fill="currentColor"
                  strokeWidth={2}
                  className="stroke-plate opacity-0 transition-opacity duration-160 ease-out group-data-scrubbing/chart:opacity-100"
                />
              ))}
            </svg>

            <motion.div
              ref={tip}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-160 ease-out group-data-scrubbing/chart:opacity-100"
              style={{ x: reduced ? tipTargetX : tipSpringX, y: reduced ? tipTargetY : tipSpringY }}
            >
              <DayTip row={row} series={visible} />
            </motion.div>

            {allHidden && (
              <p className="absolute inset-0 m-0 grid place-items-center text-ink-muted">Pick a shop to show its line.</p>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="flex">
          <div className={cn('flex-none', GUTTER)} />
          <div className="relative mt-2.5 h-4 min-w-0 flex-1">
            <AnimatePresence initial={false}>
              {picks.map((i) => (
                <motion.span
                  key={rows[i].date}
                  ref={(node) => (node ? dayLabels.current.set(i, node) : dayLabels.current.delete(i))}
                  className="absolute top-0 font-mono text-xs leading-4 whitespace-nowrap text-ink-muted font-stretch-[87.5%]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={FADE}
                >
                  {formatDay(rows[i].date)}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </figure>
  );
}
