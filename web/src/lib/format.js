// Every price and date on the site goes through these helpers (CLAUDE.md:
// never format inline), so the voice stays consistent: ₱5,195, Dec 4, 2026.

const MANILA = 'Asia/Manila';

/**
 * ₱5,195. Whole pesos unless the shop lists centavos.
 * @param {number} pesos
 */
export function formatPrice(pesos) {
  const hasCentavos = !Number.isInteger(pesos);
  return (
    '₱' +
    pesos.toLocaleString('en-US', {
      minimumFractionDigits: hasCentavos ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

/**
 * Spoken price for aria-labels: "5,195 pesos".
 * @param {number} pesos
 */
export const spokenPrice = (pesos) => `${pesos.toLocaleString('en-US')} pesos`;

/**
 * "Dec 4, 2026"
 * @param {string} iso
 */
export function formatDate(iso) {
  return new Intl.DateTimeFormat('en-US', { timeZone: MANILA, month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(iso),
  );
}

/**
 * "Dec 4, 6:00 PM"
 * @param {string} iso
 */
export function formatShortDateTime(iso) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: MANILA,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

/**
 * "Dec 4, 2026, 6:00 PM"
 * @param {string} iso
 */
export function formatDateTime(iso) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: MANILA,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

/**
 * Relative for recent times, a date after a week: "2 hours ago", "yesterday", "Dec 4, 2026".
 * @param {string} iso
 * @param {Date} [now]
 */
export function formatRelative(iso, now = new Date()) {
  const minutes = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

/**
 * "2 shops", "1 shop"
 * @param {number} n
 * @param {string} one
 * @param {string} [many]
 */
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

/**
 * "ecommerce.datablitz.com.ph" from a URL.
 * @param {string} url
 */
export const hostOf = (url) => new URL(url).host;

/**
 * Spec items joined with dots, skipping missing ones:
 * specLine("MZ-V9S1T0BW", "1TB", "NVMe") → "MZ-V9S1T0BW · 1TB · NVMe";
 * a part with no model number just starts at its first spec.
 * @param {...(string|null|undefined|false)} items
 */
export const specLine = (...items) => items.filter(Boolean).join(' · ');

/**
 * "Nov 5" (Manila time). Takes a timestamp or a calendar date like "2026-11-05".
 * @param {string} iso
 */
export function formatDay(iso) {
  return new Intl.DateTimeFormat('en-US', { timeZone: MANILA, month: 'short', day: 'numeric' }).format(new Date(iso));
}

/**
 * A price change as text: "₱300 (−5.5%)", "₱120 (+2.1%)". The amount has no
 * sign; the drawn triangle and the percent carry the direction (CLAUDE.md).
 * @param {number} was
 * @param {number} now
 */
export function formatChange(was, now) {
  const pct = (Math.abs(now - was) / was) * 100;
  const sign = now < was ? '−' : '+';
  return `${formatPrice(Math.abs(now - was))} (${sign}${pct.toFixed(1)}%)`;
}

/**
 * The same change, spoken: "Price down 300 pesos, 5.5 percent".
 * @param {number} was
 * @param {number} now
 */
export function spokenChange(was, now) {
  if (now === was) return 'Price unchanged';
  const pct = (Math.abs(now - was) / was) * 100;
  return `Price ${now < was ? 'down' : 'up'} ${spokenPrice(Math.abs(now - was))}, ${pct.toFixed(1)} percent`;
}
