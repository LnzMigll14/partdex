import { useEffect, useRef } from 'react';
import { ArrowRightIcon, SearchIcon } from './icons.jsx';
import Plate from './ui/Plate.jsx';
import Label from './ui/Label.jsx';
import Num from './ui/Num.jsx';
import Button from './ui/Button.jsx';
import { cn } from '../lib/cn.js';

const PLACEHOLDER = '990 EVO Plus, SN7100, MZ-V9S1T0BW';

/**
 * Search plate with a mono input. "/" anywhere focuses it; Esc clears it.
 * Controlled: the page owns the query.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {(value: string) => void} [props.onSubmit]  shows the "SEARCH" button when given
 * @param {'hero'|'page'} [props.size]
 * @param {string} [props.id]
 */
export default function SearchBar({ value, onChange, onSubmit, size = 'page', id = 'q' }) {
  const input = useRef(/** @type {HTMLInputElement|null} */ (null));

  // "/" focuses the search, unless you're already typing somewhere.
  useEffect(() => {
    /** @param {KeyboardEvent} e */
    function onKey(e) {
      const target = /** @type {HTMLElement} */ (e.target);
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const hero = size === 'hero';

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
    >
      <Label as="label" htmlFor={id} className="mb-2 block text-ink-muted">
        Search by part name or model number
      </Label>
      {/* The plate takes the focus ring while you type in it (focus-within). */}
      <Plate
        className={cn(
          'flex items-stretch gap-3.5 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ink',
          hero ? 'h-[70px] py-[7px] pr-[7px] pl-6 max-sm:h-16 max-sm:gap-2.5 max-sm:pl-4' : 'h-16 px-5 pl-6 max-sm:gap-2.5 max-sm:pl-4',
        )}
      >
        <span className="flex flex-none items-center">
          <SearchIcon />
        </span>
        <input
          ref={input}
          id={id}
          type="search"
          autoComplete="off"
          spellCheck="false"
          placeholder={PLACEHOLDER}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onChange('');
          }}
          className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[17px] text-ink outline-none [font-stretch:87.5%]"
        />
        {onSubmit && (
          <Button type="submit" className="h-auto! max-sm:pr-8 max-sm:pl-4">
            Search
            <span className="contents max-sm:hidden">
              <ArrowRightIcon />
            </span>
          </Button>
        )}
      </Plate>
      {/* Keyboard shortcuts mean nothing on a touch screen. */}
      <p className="mt-2 mb-0 text-sm text-ink-muted pointer-coarse:hidden">
        Press <Num as="kbd" className="rounded-sm border border-ink px-1 text-xs">
          /
        </Num> to search from anywhere,{' '}
        <Num as="kbd" className="rounded-sm border border-ink px-1 text-xs">
          Esc
        </Num> to clear.
      </p>
    </form>
  );
}
