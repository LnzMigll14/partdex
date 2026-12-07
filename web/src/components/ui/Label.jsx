import { cn } from '../../lib/cn.js';

/**
 * Mono label: table headers, toggles, small facts. 11px uppercase Martian Mono.
 * @param {{ as?: React.ElementType, className?: string } & Record<string, any>} props
 */
export default function Label({ as: Tag = 'span', className, ...props }) {
  return (
    <Tag
      className={cn(
        'font-mono text-[11px] leading-4 font-medium tracking-[0.06em] uppercase font-stretch-[87.5%]',
        className,
      )}
      {...props}
    />
  );
}
