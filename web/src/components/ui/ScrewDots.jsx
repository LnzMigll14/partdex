import { cn } from '../../lib/cn.js';

const CORNERS = ['top-1.5 left-1.5', 'top-1.5 right-1.5', 'bottom-1.5 left-1.5', 'bottom-1.5 right-1.5'];

/**
 * The four screw dots in a label plate's corners. The parent must be
 * `relative`, and should render these first so later positioned content
 * (a hazard panel, a button) can sit on top of them.
 * @param {{ className: string }} props  the dot color, e.g. "bg-ink"
 */
export default function ScrewDots({ className }) {
  return CORNERS.map((corner) => (
    <span key={corner} aria-hidden="true" className={cn('pointer-events-none absolute size-1 rounded-full', corner, className)} />
  ));
}
