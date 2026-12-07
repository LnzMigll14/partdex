/**
 * Join class names and skip the empty ones:
 *   cn('px-5', isOut && 'text-ink-muted', className)
 * Components use it to add a caller's className to their own Tailwind classes.
 * @param {...(string|false|null|undefined)} classes
 */
export const cn = (...classes) => classes.filter(Boolean).join(' ');
