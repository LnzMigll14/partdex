import { Fragment } from 'react';
import { cn } from '../../lib/cn.js';

/**
 * A stockroom manifest: "MODEL:" facts in two mono columns.
 * @param {{ items: [string, React.ReactNode][], className?: string }} props
 *   items: [term, value] pairs, e.g. [['Model', 'MZ-V9S1T0BW'], ['Brand', 'Samsung']]
 */
export default function Manifest({ items, className }) {
  return (
    <dl className={cn('m-0 grid grid-cols-[auto_minmax(0,1fr)] font-mono uppercase font-stretch-[87.5%]', className)}>
      {items.map(([term, value]) => (
        <Fragment key={term}>
          <dt className="text-ink-muted">{term}:</dt>
          <dd className="m-0 font-semibold">{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
