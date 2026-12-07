import { cn } from '../../lib/cn.js';

/**
 * A price board: a real <table> in a bordered box that scrolls sideways on
 * small screens. Body rows are separated by 1px ink rules.
 * @param {{ labelledBy: string, tableClassName?: string, children: React.ReactNode }} props
 *   labelledBy: id of the heading that names the table (the scroll box is a labelled region)
 */
export default function Board({ labelledBy, tableClassName, children }) {
  return (
    <div
      // relative: keeps absolutely positioned bits (sr-only labels) inside the
      // scroll box; otherwise they escape it and widen the whole page on phones.
      className="relative overflow-x-auto rounded-md border-2 border-ink bg-plate"
      role="region"
      aria-labelledby={labelledBy}
      tabIndex={0}
    >
      <table className={cn('w-full border-collapse [&_tbody_tr>*]:border-t [&_tbody_tr>*]:border-ink', tableClassName)}>
        {children}
      </table>
    </div>
  );
}
