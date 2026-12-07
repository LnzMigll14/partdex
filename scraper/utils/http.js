// Polite HTTP helpers shared by every shop module.
// Every request carries the Partdex User-Agent, and requests to the same
// shop are spaced out by REQUEST_DELAY_MS (CLAUDE.md: 1–2 seconds).

// The contact URL lets shop owners see who is visiting. The GitHub Action sets
// PARTDEX_CONTACT_URL to the repo's URL; local runs without it say what the bot is.
const CONTACT = process.env.PARTDEX_CONTACT_URL;
export const USER_AGENT = CONTACT
  ? `PartdexBot/1.0 (+${CONTACT}; once-daily PC part price tracker)`
  : 'PartdexBot/1.0 (personal PC part price tracker; once-daily)';

export const REQUEST_DELAY_MS = 1500;

/** @param {number} ms */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * GET a URL as text. Throws on a non-2xx status so the caller can log it.
 * @param {string} url
 * @returns {Promise<string>}
 */
export async function getText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`GET ${url} → HTTP ${res.status}`);
  return res.text();
}

/**
 * GET a URL as JSON.
 * @param {string} url
 */
export async function getJson(url) {
  return JSON.parse(await getText(url));
}
