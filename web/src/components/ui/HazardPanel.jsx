import { cn } from '../../lib/cn.js';
import { hazardStripes } from './styles.js';

/**
 * A striped strip on the right edge of a notice plate ("Nothing on the shelf", "Not on the rack").
 * @param {{ className?: string }} props  e.g. a narrower width on phones
 */
export default function HazardPanel({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative w-[88px] flex-none border-l-2 border-ink', hazardStripes, className)}
    />
  );
}
