import Display from './ui/Display.jsx';

/**
 * A section's quoted name, an optional line under it, and an optional action on the right.
 * @param {{ id: string, title: string, children?: React.ReactNode, action?: React.ReactNode }} props
 */
export default function SectionHead({ id, title, children, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <Display id={id} quoted className="text-[clamp(44px,5vw,60px)]">
          {title}
        </Display>
        {children && <p className="mt-3 mb-0 max-w-[62ch] text-ink-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
