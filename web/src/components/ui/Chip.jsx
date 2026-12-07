import { cn } from '../../lib/cn.js';

/**
 * A small plate-colored link, like the "Try 990 EVO Plus" suggestions.
 * @param {{ as?: React.ElementType, className?: string } & Record<string, any>} props
 */
export default function Chip({ as: Tag = 'a', className, ...props }) {
  return (
    <Tag
      className={cn(
        'inline-flex h-8 items-center rounded-sm border-2 border-ink bg-plate px-2.5 font-mono text-xs font-semibold no-underline transition-colors duration-160 ease-out font-stretch-[87.5%] hover:bg-rack',
        className,
      )}
      {...props}
    />
  );
}
