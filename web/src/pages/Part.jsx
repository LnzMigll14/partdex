import { Link, useOutletContext, useParams } from 'react-router-dom';
import PartImage from '../components/PartImage.jsx';
import PriceTable from '../components/PriceTable.jsx';
import PriceTag from '../components/PriceTag.jsx';
import ShopLogo from '../components/ShopLogo.jsx';
import SectionHead from '../components/SectionHead.jsx';
import PriceHistory from '../components/PriceHistory.jsx';
import NotFound from './NotFound.jsx';
import Wrap from '../components/ui/Wrap.jsx';
import Plate from '../components/ui/Plate.jsx';
import Display from '../components/ui/Display.jsx';
import Label from '../components/ui/Label.jsx';
import Button from '../components/ui/Button.jsx';
import Manifest from '../components/ui/Manifest.jsx';
import PartName from '../components/ui/PartName.jsx';
import Spec from '../components/ui/Spec.jsx';
import HazardBand from '../components/ui/HazardBand.jsx';
import { rowHover } from '../components/ui/styles.js';
import { cn } from '../lib/cn.js';
import { ExternalIcon } from '../components/icons.jsx';
import { relatedParts } from '../lib/api.js';
import { formatDateTime, specLine } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

/** Breadcrumb links underline only on hover. */
const crumb = 'no-underline hover:underline';

/**
 * The spec rows for the manifest plate, per part type.
 * @param {import('../lib/api.js').Part} part
 * @returns {[string, string][]}
 */
function specRows(part) {
  const find = (test) => part.specs.find(test);
  if (part.category === 'ram') {
    return [
      ['Capacity', part.capacity],
      ['Kit', find((s) => s.includes('×')) ?? '1 stick'],
      ['Memory', find((s) => /^DDR\d$/.test(s))],
      ['Speed', find((s) => s.endsWith('MT/s'))],
      ['Form', find((s) => s.includes('DIMM'))],
    ];
  }
  if (part.category === 'gpu') {
    return [
      ['Chip', part.group],
      ['Maker', find((s) => ['NVIDIA', 'AMD', 'Intel'].includes(s))],
      ['Memory', [part.capacity, find((s) => s.startsWith('GDDR'))].filter(Boolean).join(' ')],
    ];
  }
  const gen = find((s) => s.startsWith('PCIe'));
  const iface = find((s) => s === 'NVMe' || s === 'SATA');
  return [
    ['Form', find((s) => s.startsWith('M.2') || s.startsWith('2.5'))],
    ['Interface', iface && [gen, iface].filter(Boolean).join(' ')],
    ['Capacity', part.capacity],
  ];
}

/** Long Datablitz-style names get a smaller headline so they don't run ten lines. */
const headlineSize = (name) =>
  name.length > 48 ? 'text-[clamp(40px,4.4vw,60px)]' : name.length > 28 ? 'text-[clamp(52px,6vw,80px)]' : 'text-[clamp(64px,7.5vw,96px)]';

export default function Part() {
  /** @type {import('../lib/api.js').Catalog} */
  const catalog = useOutletContext();
  const { id } = useParams();
  const part = catalog.byId.get(id ?? '');
  usePageTitle(part?.name ?? 'Part not found');

  if (!part) return <NotFound what="part" />;

  const { lowest } = part;
  const category = catalog.categories.find((c) => c.id === part.category) ?? { id: part.category, name: 'Part' };
  const related = relatedParts(catalog, part);
  const single = part.shopCount === 1;

  return (
    <>
      <Wrap className="pt-8">
        <Label as="nav" aria-label="Breadcrumb">
          <Link className={crumb} to="/search">
            Search
          </Link>{' '}
          /{' '}
          <Link className={crumb} to={`/search?type=${category.id}`}>
            {category.name}
          </Link>{' '}
          /{' '}
          <Link className={crumb} to={`/search?q=${encodeURIComponent(part.brand)}`}>
            {part.brand}
          </Link>{' '}
          /{' '}
          <span aria-current="page" className="text-ink-muted">
            {part.modelNumber ?? part.capacity}
          </span>
        </Label>
      </Wrap>

      <Wrap as="section" className="flex flex-wrap items-stretch gap-x-12 gap-y-8 pt-7 pb-14" aria-labelledby="part-t">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
          <Display as="h1" id="part-t" quoted className={headlineSize(part.name)}>
            {part.name}
          </Display>
          <div className="flex flex-wrap items-start gap-6">
            <PartImage src={part.image} alt={`${part.name}, photo from the shop's listing`} size={200} />
            <Plate className="px-7 py-[22px]">
              <Manifest
                className="gap-x-5 gap-y-2 text-sm leading-[21px]"
                items={[
                  ['Model', part.modelNumber ?? 'Not written by the shop'],
                  ['Brand', part.brand],
                  ['Type', category.name],
                  ...specRows(part).filter(([, value]) => value),
                ]}
              />
            </Plate>
          </div>
          <p className="m-0 max-w-[58ch] text-ink-muted">
            {!part.modelNumber
              ? `${part.offers[0]?.shop.name ?? 'The shop'} doesn't write a model number for this one, so Partdex can't line it up with other shops yet.`
              : single
                ? `Only ${part.offers[0]?.shop.name ?? 'one shop'} lists this exact model number right now.`
                : 'Matched across shops by its model number and capacity. Every shop below lists this exact part.'}
          </p>
        </div>

        <Plate as="aside" className="flex flex-[1_1_360px] flex-col gap-[18px] px-[30px] pt-[30px] pb-7" aria-labelledby="low-t">
          {lowest ? (
            <>
              <Label as="h2" id="low-t" className="m-0 text-xs! text-ink-muted">
                {single ? 'Price' : 'Lowest price'}
              </Label>
              <PriceTag price={lowest.price} size="xl" delay={250} className="self-start" />
              <div className="flex items-center gap-3">
                <ShopLogo shop={lowest.shop} height={40} decorative />
                <span>
                  <span className="block text-lg font-[650]">at {lowest.shop.name}</span>
                  <Spec>Checked {formatDateTime(lowest.checkedAt)}</Spec>
                </span>
              </div>
              {lowest.stock === 'unknown' && (
                <p className="m-0 text-[15px] leading-[22px]">
                  {lowest.shop.name} doesn't show stock on its site, so check that it's available before you go.
                </p>
              )}
              <Button as="a" className="mt-auto" href={lowest.url} target="_blank" rel="noopener noreferrer">
                Go to {lowest.shop.name}
                <ExternalIcon />
                <span className="sr-only"> (opens the shop in a new tab)</span>
              </Button>
            </>
          ) : (
            <>
              <Display id="low-t" quoted className="text-4xl">
                Out of stock everywhere
              </Display>
              <p className="m-0">Every shop that lists this drive has it marked out of stock today.</p>
            </>
          )}
          <p className="m-0 text-[13px] leading-[19px] text-ink-muted">
            Partdex doesn't sell anything. Confirm the price at the shop before you buy.
          </p>
        </Plate>
      </Wrap>

      <HazardBand />

      <Wrap as="section" className="pt-14" aria-labelledby="prices-t">
        <SectionHead id="prices-t" title="Prices" />
        <PriceTable part={part} labelledBy="prices-t" />
      </Wrap>

      <Wrap>
        <PriceHistory part={part} shops={catalog.shops} />
      </Wrap>

      {related.parts.length > 0 && (
        <Wrap as="section" className="pt-[88px]" aria-labelledby="sim-t">
          <SectionHead id="sim-t" title={related.title} />
          <div className="border-t-2 border-ink">
            {related.parts.slice(0, 12).map((p) => (
              <Link
                key={p.id}
                to={`/part/${p.id}`}
                className={cn(
                  rowHover,
                  'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-b border-ink px-2 py-4 no-underline',
                )}
              >
                <PartImage src={p.image} alt="" size={48} />
                <span className="min-w-0">
                  {/* Other sizes of one drive differ only by size; other cards differ by name. */}
                  <PartName>{part.category === 'ssd' ? p.capacity : p.name}</PartName>
                  <Spec>
                    {specLine(p.modelNumber, p.lowest ? `Lowest at ${p.lowest.shop.name}` : 'Out of stock')}
                  </Spec>
                </span>
                {p.lowest ? (
                  <PriceTag price={p.lowest.price} swing={false} />
                ) : (
                  <Label className="text-ink-muted">Out of stock</Label>
                )}
              </Link>
            ))}
          </div>
        </Wrap>
      )}
      <div className="pb-24" />
    </>
  );
}
