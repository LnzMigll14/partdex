import { cn } from '../../lib/cn.js';

const SIZES = {
  md: 'text-[17px] leading-6',
  lg: 'text-[19px] leading-[26px]',
  xl: 'text-xl',
};

/**
 * A part's (or shop's) name in a list. Underlines on hover, and when its row
 * is hovered (group-hover/row, see rowHover in styles.js).
 * @param {{ as?: React.ElementType, size?: 'md'|'lg'|'xl', className?: string } & Record<string, any>} props
 */
export default function PartName({ as: Tag = 'span', size = 'md', className, ...props }) {
  return (
    <Tag
      className={cn('block font-[650] no-underline hover:underline group-hover/row:underline', SIZES[size], className)}
      {...props}
    />
  );
}
