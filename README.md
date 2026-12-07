# Partdex

[![Daily prices](https://github.com/LnzMigll14/partdex/actions/workflows/scrape.yml/badge.svg)](https://github.com/LnzMigll14/partdex/actions/workflows/scrape.yml)

**Every part. Every price.**

Partdex is a price tracker for PC parts in the Philippines. Search for an SSD, a RAM kit or a graphics card and see its price at every local shop side by side. The cheapest shop you can buy from today gets an orange tag, and every price keeps a daily history.

It tracks SSDs, RAM and GPUs on purpose: they're the parts that AI data centers are buying up too, so their prices move the most.

## Screenshots

![Partdex home page: the "Every part. Every price." headline, the search bar, and a plate listing the part types, shops and last check time](docs/screenshots/home.png)

![A part page for the Samsung 990 EVO Plus 1TB: the product photo, a spec plate, and the lowest price, ₱12,999 at Villman, on the orange tag](docs/screenshots/part.png)

<img src="docs/screenshots/home-phone.png" width="300" alt="The home page on a phone">

Screenshots use real prices from the Dec 4, 2026 check. The price history chart and the Deals page need a week of daily checks before they show anything, so they aren't pictured yet.

## How it works

```
Shop websites → scraper (Node, daily) → data/*.json → git commit → host redeploys → React site reads the JSON
```

There is no paid server and no database. One GitHub Actions job does the whole thing for free:

1. **Scrape.** Every morning at 6 AM Manila time, a Node script reads each shop's listings: Shopify's public `products.json` feed for Datablitz, and the HTML category pages (with Cheerio) for Villman.
2. **Match.** The same part has a different title at each shop, so listings are matched by **model number + capacity** (plus the GPU chip, since one model code can cover two cards). Anything that can't be matched confidently goes into `data/unmatched.json` for a manual fix in `data/matches.json`, instead of being guessed.
3. **Record.** Today's price at each shop is appended to `data/history/<part>.json`, and `data/changes.json` compares every part's lowest price with 7 and 30 days ago.
4. **Publish.** The workflow commits `data/`, the host (Vercel, Netlify or Cloudflare Pages) rebuilds, and the site reads the JSON files. The browser never talks to a shop, so there are no CORS issues.

## What's on the site

| Page | What it shows |
|---|---|
| Home | A board of SSD, RAM or GPU prices, the week's biggest drops, and the shops |
| Search | Fuzzy search on names (Fuse.js), exact search on model numbers, filters by part type, interface, memory or chip maker |
| Part | Every shop's price, stock and check time, a 30-day price history chart, and related parts ("Other RTX 4060 cards") |
| Deals | Price drops **and** rises vs 7 or 30 days ago, with the reason ("Datablitz sold out", "Villman raised its price") |
| Shops | How each shop is checked, what it lists, and whether today's check worked |

## Honest data

- **"Lowest price," never "best deal."** The tag goes on the lowest price you can actually buy: out-of-stock prices never get it.
- **Every price says when it was checked.**
- **Rises show up next to drops.**
- **Missing data stays missing.** Villman doesn't show stock, so the site says "Stock not listed" instead of guessing. Parts a shop lists without a model number are shown on their own, not force-matched. Until there's a week of history, the Deals page says so instead of inventing drops.

## Design

The look is a **stockroom**: every part hangs on the rack with its price tag on. Cotton-white paper, black ink, label plates with screw dots, names in quotes (`"PRICE DROPS"`), hazard stripes between sections, and exactly one color: the safety-orange zip tie on the lowest price. Charts, price changes and states are all drawn in ink and told apart by shape and line style, never by color alone. It has a light theme ("LIGHTS ON") and a dark one ("LIGHTS OFF").

The full system is in [DESIGN.md](DESIGN.md).

## Stack

| Part | Tool |
|---|---|
| Site | React 18, Vite, React Router |
| Styling | Tailwind CSS v4, theme tokens in `@theme`, React components only (no hand-written CSS classes) |
| Search | Fuse.js |
| Charts | Hand-drawn SVG step lines animated with `motion` (lazy-loaded, only on part pages with history) |
| Scraper | Node 20+, built-in `fetch`, Cheerio |
| Automation | GitHub Actions cron |

## Run it locally

Node 20 or newer.

```sh
# 1. Scrape the shops (takes a few minutes: it waits between requests)
cd scraper
npm install
npm run scrape

# 2. Run the site
cd ../web
npm install
npm run dev
```

`npm run dev` and `npm run build` first copy `data/` into `web/public/data/`. After editing `data/matches.json`, re-run matching without scraping again:

```sh
node scraper/run.js --match-only
```

## Project layout

```
scraper/
  shops/          one module per shop, all with the same interface
  categories/     rules per part type: ssd.js, ram.js, gpu.js
  match.js        matches the same part across shops
  history.js      daily price history files
  changes.js      drops and rises for the Deals page
  run.js          runs everything and writes data/
data/             latest.json, history/, changes.json, matches.json, unmatched.json
web/src/
  components/ui/  the design system's building blocks (Plate, Button, Display, Board…)
  components/     PriceTag, PriceTable, PartRow, PriceHistory, PriceDelta…
  pages/          Home, Search, Part, Deals, Shops
  lib/            data loading, formatting, search, history math
.github/workflows/scrape.yml
```

## Scraping rules

- Each shop's `robots.txt` and terms are checked before it's added, and shops that disallow scraping are skipped.
- At most one run a day, with 1–2 seconds between requests and a User-Agent that names the project.
- No logins, CAPTCHAs or bot protection are ever bypassed.
- If one shop fails, it's logged and the others carry on. That shop keeps yesterday's prices, marked with their old check time.
- Product photos are shown from the shops' own URLs, never re-hosted. Shop logos belong to their owners, and Partdex isn't affiliated with any shop.

## Limits and next steps

- Two shops so far (Datablitz and Villman). More shops mean more parts matched across shops.
- Many GPU listings have no model number in their title, so they can't be compared across shops until someone adds one in `matches.json`.
- Later: price-drop email alerts (Supabase plus an email service) and a PC build planner.
