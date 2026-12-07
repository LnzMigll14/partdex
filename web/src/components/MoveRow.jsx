import { Link } from 'react-router-dom';
import PriceDelta from './PriceDelta.jsx';
import PriceTag from './PriceTag.jsx';
import PartName from './ui/PartName.jsx';
import Spec from './ui/Spec.jsx';
import { rowHover } from './ui/styles.js';
import { cn } from '../lib/cn.js';
import { reasonText } from '../lib/deals.js';
import { specLine } from '../lib/format.js';

/**
 * One price move as a linked row: part name, model and why it moved, the
 * change, and today's lowest price on its tag. Used on Home, and on Deals for
 * rises (and drops on phones).
 * @param {{ move: import('../lib/deals.js').Move, as?: React.ElementType }} props
 *   as: 'li' when the rows sit in a list
 */
export default function MoveRow({ move: m, as: Tag = 'div' }) {
  return (
    <Tag className="border-b border-ink">
      <Link
        to={`/part/${m.part.id}`}
        className={cn(
          rowHover,
          'grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-6 gap-y-2 px-2 py-[18px] no-underline max-sm:grid-cols-[minmax(0,1fr)_auto]',
        )}
      >
        <span className="min-w-0 max-sm:col-span-2">
          <PartName>{m.part.name}</PartName>
          <Spec>{specLine(m.part.modelNumber, reasonText(m))}</Spec>
        </span>
        <PriceDelta was={m.was} now={m.now} />
        <PriceTag price={m.now} swing={false} />
      </Link>
    </Tag>
  );
}
