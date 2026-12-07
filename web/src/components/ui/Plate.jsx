import { cn } from '../../lib/cn.js';
import ScrewDots from './ScrewDots.jsx';

/**
 * A label plate: the Stockroom's container. 2px ink border, 4px radius,
 * white plate background and a screw dot in each corner. No shadows.
 * @param {{ as?: React.ElementType, className?: string, children?: React.ReactNode } & Record<string, any>} props
 */
export default function Plate({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('relative rounded-md border-2 border-ink bg-plate', className)} {...props}>
      <ScrewDots className="bg-ink" />
      {children}
    </Tag>
  );
}
