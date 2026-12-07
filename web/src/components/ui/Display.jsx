import { cn } from '../../lib/cn.js';
import Quoted from './Quoted.jsx';

/**
 * Display type: Archivo at its narrowest and heaviest, uppercase. Used for page
 * headlines, section titles and plate titles; the caller sets the size.
 * @param {{ as?: React.ElementType, quoted?: boolean, className?: string, children: React.ReactNode } & Record<string, any>} props
 *   quoted: wrap the text in quotes, for names like "SHOPS"
 */
export default function Display({ as: Tag = 'h2', quoted = false, className, children, ...props }) {
  return (
    <Tag
      className={cn(
        'm-0 font-display font-black uppercase leading-[0.88] tracking-[-0.005em] text-balance font-stretch-[62%]',
        className,
      )}
      {...props}
    >
      {quoted ? <Quoted>{children}</Quoted> : children}
    </Tag>
  );
}
