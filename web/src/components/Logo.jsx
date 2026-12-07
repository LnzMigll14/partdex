import { Link } from 'react-router-dom';
import Plate from './ui/Plate.jsx';
import Display from './ui/Display.jsx';

/**
 * The "PARTDEX" lockup: live text on a label plate, with the small orange
 * zip tie hanging off its top-right corner on a thin ink string.
 */
export default function Logo() {
  return (
    <Link to="/" aria-label="Partdex home" className="inline-flex items-center no-underline">
      <Plate as="span" className="inline-flex h-[46px] items-center px-[18px] max-sm:h-10 max-sm:px-3">
        <Display as="span" quoted className="text-[30px] leading-none! max-sm:text-[25px]">
          PARTDEX
        </Display>
      </Plate>
      <svg width="26" height="38" viewBox="0 0 26 38" aria-hidden="true" className="-mt-4 -ml-1.5 flex-none max-sm:-ml-2.5">
        <path d="M1 4c6-2 10 0 13 5" fill="none" strokeWidth="1.5" className="stroke-ink" />
        <path
          transform="rotate(-14 14 6)"
          fillRule="evenodd"
          d="M8 11 14 6l6 5v23H8zM14 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6z"
          className="fill-tag"
        />
      </svg>
    </Link>
  );
}
