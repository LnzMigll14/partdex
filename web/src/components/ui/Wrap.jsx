import { cn } from '../../lib/cn.js';

/**
 * The page column: content up to 1280px wide, margins that grow from 16 to 48px.
 * @param {{ as?: React.ElementType, className?: string } & Record<string, any>} props
 */
export default function Wrap({ as: Tag = 'div', className, ...props }) {
  return <Tag className={cn('mx-auto box-content max-w-[1280px] px-[clamp(16px,4vw,48px)]', className)} {...props} />;
}
