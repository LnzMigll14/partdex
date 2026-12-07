import Quoted from './Quoted.jsx';
import { cn } from '../../lib/cn.js';

/**
 * A row of joined toggle buttons, one pressed at a time: "ON" / "OFF",
 * "BEST MATCH" / "PRICE" / "NAME". Each button reports aria-pressed.
 * @template {string} T
 * @param {{ options: { value: T, label: string }[], value: T, onChange: (value: T) => void, buttonClassName?: string }} props
 *   buttonClassName: extra classes for each button, e.g. narrower buttons in the phone header
 */
export default function SegmentedControl({ options, value, onChange, buttonClassName }) {
  return (
    <span className="inline-flex flex-wrap overflow-hidden rounded-md border-2 border-ink bg-plate">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-11 min-w-[60px] cursor-pointer border-0 border-ink bg-transparent px-3 font-mono text-xs font-semibold tracking-[0.06em] text-ink uppercase transition-colors duration-160 ease-out font-stretch-[87.5%] not-first:border-l-2 hover:bg-rack aria-pressed:bg-ink aria-pressed:text-paper',
            buttonClassName,
          )}
        >
          <Quoted>{option.label}</Quoted>
        </button>
      ))}
    </span>
  );
}
