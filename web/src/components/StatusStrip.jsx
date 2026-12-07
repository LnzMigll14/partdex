import Wrap from './ui/Wrap.jsx';
import Label from './ui/Label.jsx';
import { formatDateTime, formatRelative, plural } from '../lib/format.js';
import { countOf } from '../lib/api.js';

/**
 * The thin line under the header: when prices were last checked, and how much is tracked.
 * Honest data: always show when the price was checked (CLAUDE.md, Principles).
 * @param {{ catalog: import('../lib/api.js').Catalog|null }} props
 */
export default function StatusStrip({ catalog }) {
  return (
    <div className="border-b border-ink">
      <Wrap>
        <Label className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5 text-ink-muted">
          {catalog ? (
            <>
              <span>
                Checked {formatDateTime(catalog.checkedAt)} Manila ({formatRelative(catalog.checkedAt)})
              </span>
              <span>
                {plural(catalog.shops.length, 'shop')} · {countOf(catalog.parts.length)}
              </span>
            </>
          ) : (
            <span>Loading prices…</span>
          )}
        </Label>
      </Wrap>
    </div>
  );
}
