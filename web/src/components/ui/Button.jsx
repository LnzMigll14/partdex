import { cn } from '../../lib/cn.js';
import ScrewDots from './ScrewDots.jsx';

const VARIANTS = {
  ink: { button: 'bg-ink text-paper', dots: 'bg-paper' },
  plate: { button: 'bg-plate text-ink', dots: 'bg-ink' },
};

/**
 * A button or link that looks like a small plate. On hover a hazard stripe
 * slides in from the right edge (the ::after element); on press it nudges 1px down.
 * Pass `as={Link}` or `as="a"` for links: <Button as={Link} to="/search">.
 * @param {{ as?: React.ElementType, variant?: 'ink'|'plate', className?: string, children: React.ReactNode } & Record<string, any>} props
 */
export default function Button({ as: Tag = 'button', variant = 'ink', className, children, ...props }) {
  const look = VARIANTS[variant];
  return (
    <Tag
      className={cn(
        'relative inline-flex h-[52px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-md border-2 border-ink pr-10 pl-[22px] whitespace-nowrap no-underline',
        'font-display text-[18px] font-extrabold tracking-[0.05em] uppercase font-stretch-[75%]',
        'transition-transform duration-160 ease-out active:translate-y-px',
        // The sliding hazard stripe. No slide for people who turn off motion.
        'after:absolute after:inset-y-0 after:right-0 after:w-0 after:bg-[repeating-linear-gradient(135deg,currentColor_0_4px,transparent_4px_10px)] after:transition-[width] after:duration-180 after:ease-out hover:after:w-[26px] motion-reduce:after:transition-none',
        look.button,
        className,
      )}
      {...props}
    >
      <ScrewDots className={look.dots} />
      {children}
    </Tag>
  );
}
