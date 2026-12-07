import Label from './ui/Label.jsx';
import { CheckIcon, QuestionIcon } from './icons.jsx';

/**
 * In stock / Out of stock / Stock not listed (for shops that never show it).
 * @param {{ stock: 'in'|'out'|'unknown' }} props
 */
export default function StockLabel({ stock }) {
  if (stock === 'in') {
    return (
      <Label className="inline-flex items-center gap-1.5">
        <CheckIcon />
        In stock
      </Label>
    );
  }
  if (stock === 'out') {
    return <Label className="inline-flex items-center bg-plate px-1 text-ink-muted">Out of stock</Label>;
  }
  return (
    <Label className="inline-flex items-center gap-1.5 text-ink-muted">
      <QuestionIcon />
      Stock not listed
    </Label>
  );
}
