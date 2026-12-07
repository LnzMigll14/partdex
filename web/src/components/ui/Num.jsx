import { cn } from '../../lib/cn.js';

/**
 * Prices and counts: mono with tabular numbers, so digits line up in columns.
 * The caller sets the size.
 * @param {{ as?: React.ElementType, className?: string } & Record<string, any>} props
 */
export default function Num({ as: Tag = 'span', className, ...props }) {
  return <Tag className={cn('font-mono font-semibold tabular-nums font-stretch-[87.5%]', className)} {...props} />;
}
