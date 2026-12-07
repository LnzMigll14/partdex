// A small robots.txt check, run before each shop is scraped.
// It reads the "User-agent: *" group (plus any group naming PartdexBot) and
// applies the standard rule: the longest matching Allow/Disallow path wins,
// and Allow wins a tie. `*` matches anything and `$` anchors the end.

import { getText } from './http.js';

/**
 * @param {string} pattern a robots.txt path like "/collections/*sort_by*"
 * @returns {RegExp}
 */
function toRegex(pattern) {
  const anchored = pattern.endsWith('$');
  const body = (anchored ? pattern.slice(0, -1) : pattern)
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp('^' + body + (anchored ? '$' : ''));
}

/**
 * Parse the rules that apply to us.
 * @param {string} text
 * @returns {{ allow: boolean, path: string }[]}
 */
function parseRules(text) {
  const rules = [];
  let agents = [];
  let inRules = false;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const [key, ...rest] = line.split(':');
    const field = key.trim().toLowerCase();
    const value = rest.join(':').trim();
    if (!field) continue;

    if (field === 'user-agent') {
      // A new group starts when a user-agent line follows rule lines.
      if (inRules) { agents = []; inRules = false; }
      agents.push(value.toLowerCase());
    } else if (field === 'allow' || field === 'disallow') {
      inRules = true;
      const appliesToUs = agents.includes('*') || agents.some((a) => a.includes('partdexbot'));
      // An empty Disallow means "allow everything", so it adds no rule.
      if (appliesToUs && value) rules.push({ allow: field === 'allow', path: value });
    }
  }
  return rules;
}

/**
 * Fetch a shop's robots.txt and return a function that says whether a path may be fetched.
 * If robots.txt is missing (404), everything is allowed.
 * @param {string} baseUrl
 * @returns {Promise<(path: string) => boolean>}
 */
export async function loadRobots(baseUrl) {
  let text = '';
  try {
    text = await getText(new URL('/robots.txt', baseUrl).href);
  } catch (err) {
    if (!String(err.message).includes('HTTP 404')) throw err;
  }
  const rules = parseRules(text);

  return (path) => {
    let best = null;
    for (const rule of rules) {
      if (!toRegex(rule.path).test(path)) continue;
      const longer = !best || rule.path.length > best.path.length;
      const tieAllow = best && rule.path.length === best.path.length && rule.allow;
      if (longer || tieAllow) best = rule;
    }
    return best ? best.allow : true;
  };
}
