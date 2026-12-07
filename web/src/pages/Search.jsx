import { useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import PartRow from '../components/PartRow.jsx';
import ShopLogo from '../components/ShopLogo.jsx';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Label from '../components/ui/Label.jsx';
import Button from '../components/ui/Button.jsx';
import Checkbox from '../components/ui/Checkbox.jsx';
import HazardPanel from '../components/ui/HazardPanel.jsx';
import SegmentedControl from '../components/ui/SegmentedControl.jsx';
import { stripes } from '../components/ui/styles.js';
import { ChevronIcon } from '../components/icons.jsx';
import { searchParts } from '../lib/search.js';
import { SUBFILTERS, countOf } from '../lib/api.js';
import { cn } from '../lib/cn.js';
import { plural } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Name' },
];
const PAGE = 24;

export default function Search() {
  /** @type {import('../lib/api.js').Catalog} */
  const catalog = useOutletContext();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  // The part type lives in the URL too, so Home can link to /search?type=ram.
  const category = catalog.categories.find((c) => c.id === params.get('type')) ?? null;
  const [sort, setSort] = useState('match');
  const [off, setOff] = useState(() => new Set()); // switched-off sub-filter options, e.g. "SATA"
  const [shown, setShown] = useState(PAGE);
  const heading = query.trim() || (category ? category.name : 'All parts');
  usePageTitle(query ? `"${query}"` : heading);

  /** @param {{ q?: string, type?: string|null }} next */
  const update = (next) => {
    const q = next.q ?? query;
    const type = next.type !== undefined ? next.type : category?.id;
    setParams({ ...(q ? { q } : {}), ...(type ? { type } : {}) }, { replace: true });
    setShown(PAGE);
  };
  const setQuery = (q) => update({ q });
  const setType = (type) => {
    update({ type });
    setOff(new Set());
  };
  const toggle = (option) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(option)) next.delete(option);
      else next.add(option);
      return next;
    });

  const results = useMemo(() => {
    const sub = category && SUBFILTERS[category.id];
    let list = searchParts(catalog.parts, query).filter(
      (p) => (!category || p.category === category.id) && (!sub || !off.has(sub.of(p))),
    );
    if (sort === 'price') {
      list = [...list].sort((a, b) => (a.lowest?.price ?? Infinity) - (b.lowest?.price ?? Infinity));
    } else if (sort === 'name' || (sort === 'match' && !query)) {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [catalog.parts, query, category, sort, off]);

  const reset = () => {
    setParams({}, { replace: true });
    setOff(new Set());
    setShown(PAGE);
  };
  const sub = category && SUBFILTERS[category.id];

  return (
    <Wrap className="pt-10 pb-24">
      <div className="max-w-[900px]">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      <div className="mt-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <Display as="h1" quoted className="text-[clamp(56px,7vw,88px)] [overflow-wrap:anywhere]">
            {heading}
          </Display>
          <p aria-live="polite" className="mt-3.5 mb-0 text-ink-muted">
            {results.length === 0
              ? 'Nothing matches.'
              : `${countOf(results.length, category?.id)}${query.trim() ? ' match' : ''}, across ${plural(catalog.shops.length, 'shop')}.`}
          </p>
        </div>
        <div role="group" aria-label="Sort results" className="flex flex-wrap items-center gap-2.5">
          <Label aria-hidden="true">Sort</Label>
          <SegmentedControl options={SORTS} value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-start gap-8">
        <Plate
          as="aside"
          className="flex-[1_1_240px] px-6 pt-6 pb-5 max-[720px]:px-5 max-[720px]:py-2"
          aria-labelledby="filter-t"
        >
          <Display id="filter-t" quoted className="mb-[18px] text-[32px] max-[720px]:hidden">
            Filter
          </Display>
          {/* Phones: the filter folds into one row above the results. */}
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="filter-body"
            onClick={() => setFiltersOpen((open) => !open)}
            className="hidden min-h-12 w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent p-0 text-ink max-[720px]:flex"
          >
            <Display as="span" quoted className="text-[28px]">
              Filter
            </Display>
            <span className="flex items-center gap-2">
              <Label className="text-ink-muted">{category ? category.name : 'All parts'}</Label>
              <ChevronIcon
                className={cn(
                  'transition-transform duration-160 ease-out motion-reduce:transition-none',
                  filtersOpen && 'rotate-90',
                )}
              />
            </span>
          </button>
          <div id="filter-body" className={cn(!filtersOpen && 'max-[720px]:hidden', 'max-[720px]:pb-3')}>
            <fieldset className="m-0 border-0 border-b-2 border-dashed border-ink p-0 pb-4">
              <Label as="legend" className="mb-1 p-0 text-ink-muted">
                Part type
              </Label>
              <Checkbox type="radio" name="part-type" checked={!category} onChange={() => setType(null)}>
                All parts
              </Checkbox>
              {catalog.categories.map((c) => (
                <Checkbox
                  key={c.id}
                  type="radio"
                  name="part-type"
                  checked={category?.id === c.id}
                  onChange={() => setType(c.id)}
                >
                  {c.name}
                </Checkbox>
              ))}
              <div
                className={cn(
                  'flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-sm px-2.5 py-2 text-ink-muted',
                  stripes,
                )}
              >
                <span className="bg-plate px-1 whitespace-nowrap">CPU, motherboard</span>
                <Label className="bg-plate px-1 whitespace-nowrap">Not tracked yet</Label>
              </div>
            </fieldset>
            {sub && (
              <fieldset className="m-0 border-0 border-b-2 border-dashed border-ink p-0 py-4">
                <Label as="legend" className="mb-1 p-0 pt-4 text-ink-muted">
                  {sub.legend}
                </Label>
                {sub.options.map((option) => (
                  <Checkbox key={option} checked={!off.has(option)} onChange={() => toggle(option)}>
                    {option}
                  </Checkbox>
                ))}
              </fieldset>
            )}
            <div className="flex flex-col gap-2.5 pt-4">
              <Label className="text-ink-muted">Shops checked</Label>
              {catalog.shops.map((s) => (
                <span key={s.id} className="flex items-center gap-3">
                  <ShopLogo shop={s} height={26} decorative />
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        </Plate>

        <div className="min-w-0 flex-[999_1_640px]">
          {results.length > 0 ? (
            <>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {results.slice(0, shown).map((part, i) => (
                  <PartRow key={part.id} part={part} shops={catalog.shops} index={i} />
                ))}
              </ul>
              {results.length > shown && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button type="button" variant="plate" onClick={() => setShown((n) => n + PAGE)}>
                    Show {Math.min(PAGE, results.length - shown)} more
                  </Button>
                  <Label className="text-ink-muted">
                    Showing {shown} of {results.length}
                  </Label>
                </div>
              )}
            </>
          ) : (
            <Plate className="flex min-h-[260px] overflow-hidden">
              <div className="flex flex-1 flex-col gap-3.5 px-8 py-9">
                <Display quoted className="text-5xl">
                  Nothing on the shelf
                </Display>
                <p className="m-0 max-w-[46ch]">
                  Wala pa. No tracked part matches that search. Check the model number, try a shorter name like "990",
                  "RTX 5060" or "DDR5", or switch the filters back on.
                </p>
                <Button type="button" variant="plate" className="mt-2 self-start" onClick={reset}>
                  Clear search
                </Button>
              </div>
              <HazardPanel />
            </Plate>
          )}
        </div>
      </div>
    </Wrap>
  );
}
