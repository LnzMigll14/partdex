import { cn } from '../../lib/cn.js';

/**
 * The small muted mono line under a name: model number, specs, timestamps.
 * @param {{ as?: React.ElementType, className?: string } & Record<string, any>} props
 */
export default function Spec({ as: Tag = 'span', className, ...props }) {
  return (
    <Tag
      className={cn('mt-0.5 block font-mono text-xs leading-[18px] text-ink-muted font-stretch-[87.5%]', className)}
      {...props}
    />
  );
}
