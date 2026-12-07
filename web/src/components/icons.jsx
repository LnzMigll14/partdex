// Lucide-style inline icons: 2–2.5px stroke, square caps (CLAUDE.md, Icons).
// Decorative only: every icon sits next to text that says the same thing.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'square',
  'aria-hidden': true,
  focusable: 'false',
};

export function SearchIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...stroke}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-5-5" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...stroke}>
      <path d="M4 12h15m-6-7 7 7-7 7" />
    </svg>
  );
}

export function ExternalIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...stroke}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
    </svg>
  );
}

export function CheckIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="3" {...stroke}>
      <path d="M4 12.5 9.5 18 20 6" />
    </svg>
  );
}

export function QuestionIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...stroke}>
      <path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 1.7V15" />
      <path d="M12 19h.01" strokeWidth="3" />
    </svg>
  );
}

export function ChevronIcon({ size = 16, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.5" {...stroke}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}
