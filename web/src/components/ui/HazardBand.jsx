import { cn } from '../../lib/cn.js';
import { hazardStripes } from './styles.js';

/** The 22px hazard band that separates zones of a page, with ink rules above and below. */
export default function HazardBand() {
  return <div aria-hidden="true" className={cn('h-[22px] border-y-2 border-ink', hazardStripes)} />;
}
