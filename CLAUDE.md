# Partdex — CLAUDE.md

> **Every part. Every price.**
> A price tracker for PC parts in the Philippines. Users search for a part and see its price at every local shop side by side. The cheapest shop is highlighted, and each price has a history.

This file is the source of truth for this project. Read it at the start of every session. If something here conflicts with a request, ask before acting.

---

## About me (the developer)

- I'm Lanz, a web developer **learning React, Vite and Tailwind**. This is a portfolio project.
- Explain key decisions briefly as you go, and keep code readable over clever.
- I'm not confident in design, so **use my globally installed skills** for all UI work:
  - **Taste**: visual direction; avoid generic AI-generated UI
  - **Emil Kowalski**: motion and interaction details
  - **Impeccable**: polish pass and audit before anything is called done
- Work **one phase at a time** and stop for review at the end of each phase (see Roadmap).

---

## Architecture (no paid server)

```
[Shop websites] → scraper (Node, daily) → data/*.json → GitHub commit → auto-deploy → React site reads JSON
```

1. **Scraper**: a Node.js script that collects prices from each shop and writes JSON.
2. **Scheduler**: a GitHub Actions cron job runs the scraper daily at **6 AM Manila time** (`cron: "0 22 * * *"`, which is UTC) and commits the new data.
3. **Website**: React + Vite + Tailwind. It reads the JSON files and is hosted on Vercel, Netlify or Cloudflare Pages, redeploying on every commit.

The browser never fetches shop sites directly, because CORS blocks it. All data comes from the scraper.

## Stack

| Part | Tool | Notes |
|---|---|---|
| Frontend | React 18 + Vite | Plain JavaScript; document data shapes with JSDoc |
| Styling | Tailwind CSS v4 | Tokens mapped in `@theme` (see Design system) |
| Routing | React Router | `/`, `/search`, `/part/:id`, `/deals` |
| Search | Fuse.js | Fuzzy on names, exact on model numbers |
| Charts | Recharts | Price history |
| State | React state and hooks | Data is read-only; no Redux needed |
| Scraper | Node 20+, built-in `fetch` | Shopify stores: `/products.json` |
| HTML parsing | Cheerio | Only for shops that don't run on Shopify |
| Scheduler | GitHub Actions | Free daily cron |
| Later | Supabase | Only when price alerts or accounts are added |

## Folder structure

```
partdex/
├── CLAUDE.md
├── PLAN.md                  # phase checklist, kept up to date
├── design/                  # static HTML/CSS screens (design phase)
├── scraper/
│   ├── shops/               # one module per shop, same interface
│   ├── match.js             # matches the same product across shops
│   ├── run.js               # runs all shops, writes data files
│   └── utils/
├── data/
│   ├── latest.json          # current prices
│   ├── history/             # one file per product: [{ date, shopId, price }]
│   ├── matches.json         # manual matching overrides
│   └── unmatched.json       # report of products that couldn't be matched
├── web/                     # Vite app
│   └── src/
│       ├── components/      # SearchBar, PartCard, PriceTable, PriceDelta…
│       ├── pages/           # Home, Search, Part, Deals
│       ├── lib/             # data loading, formatting, search
│       └── styles/          # tokens + Tailwind entry
└── .github/workflows/scrape.yml
```

## Data model

```js
/** @typedef {{ id: string, name: string, brand: string, category: string, modelNumber: string, specs: string[] }} Product */
/** @typedef {{ productId: string, shopId: string, title: string, url: string, price: number, inStock: boolean, scrapedAt: string }} Listing */
/** @typedef {{ date: string, shopId: string, price: number }} HistoryEntry */
```

- `price` is a number in pesos (e.g. `5195`), never a formatted string.
- Dates are ISO 8601. Display them in Manila time.

---

## Scraping rules (required)

- Check each shop's **robots.txt and terms** before adding it. Skip any shop that disallows scraping.
- Run **once a day at most**, with a **1–2 second delay** between requests.
- Use a descriptive User-Agent, such as `PartdexBot/1.0 (+contact URL)`.
- **Never** bypass logins, CAPTCHAs or bot protection.
- If one shop fails, **log it and continue** with the others. Never fail the whole run.
- Every shop module exports the same interface: `{ id, name, baseUrl, scrape(): Promise<Listing[]> }`.

## Product matching

- Extract model numbers from titles with a regex (e.g. `SFYRS/1000G`, `MZ-V9P4T0BW`).
- Normalize titles: lowercase, collapse spaces, strip symbols.
- Anything that can't be matched confidently goes into `data/unmatched.json`. I fix those by hand in `matches.json`.
- Start with **one category (SSDs) and three shops**, then expand.

---

## Design system

The look is a **hardware spec sheet**: dark, precise, on a grid, numbers in monospace. Engineered, not decorative.

### Principles
1. **The number is the hero.** Prices and model numbers get the mono font, tabular figures and the most contrast.
2. **One signal, one meaning.** Signal green ONLY marks the cheapest price. Never use it for buttons, links or decoration.
3. **Lines, not shadows.** 1px hairlines. No shadows, gradients, glows or glassmorphism.
4. **Honest data.** Show when every price was last checked. Say "Lowest price," never "Best deal."
5. **Dense but calm.** Desktop-first, strict 16px grid.

### Colors (dark is the default)

| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#0b0d0c` | `#f3f5f3` | Page background |
| `surface` | `#121513` | `#ffffff` | Panels, cards, tables |
| `surface-raised` | `#1a1e1b` | `#e9ece9` | Table headers, hover, chips |
| `line` | `#252a26` | `#d6dbd7` | Decorative hairlines |
| `line-strong` | `#5f6861` | `#8a938c` | Control borders (3:1) |
| `ink` | `#e8ece9` | `#0b0d0c` | Main text |
| `ink-muted` | `#8a938c` | `#5a625c` | Secondary text, model numbers, timestamps |
| `signal` | `#3dff8a` | `#3dff8a` | Cheapest-price highlight fill, logo |
| `on-signal` | `#06110a` | `#06110a` | Text on signal |
| `drop` | `#3dff8a` | `#0a7a3e` | Price went down |
| `rise` | `#ff9a4d` | `#b4530f` | Price went up |
| `focus` | `#3dff8a` | `#0a7a3e` | Focus ring, 2px with 2px offset |

**Rules**
- Signal is a **highlighter**: a fill behind `on-signal` text. Never use it as text in light mode.
- One signal highlight per card or table: the lowest **in-stock** price.
- Price changes always show an arrow and a sign: `▼ ₱300 (−5.5%)`, `▲ ₱120 (+2.1%)`. Never color alone.
- Out of stock: strikethrough price in `ink-muted` plus an `OUT OF STOCK` label. Never red.

### Tailwind v4 setup (`web/src/styles/index.css`)

```css
@import "tailwindcss";

@theme {
  --color-bg: #0b0d0c;
  --color-surface: #121513;
  --color-surface-raised: #1a1e1b;
  --color-line: #252a26;
  --color-line-strong: #5f6861;
  --color-ink: #e8ece9;
  --color-ink-muted: #8a938c;
  --color-signal: #3dff8a;
  --color-on-signal: #06110a;
  --color-drop: #3dff8a;
  --color-rise: #ff9a4d;
  --color-focus: #3dff8a;

  --font-sans: "IBM Plex Sans", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;

  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 8px;
}

[data-theme="light"] {
  --color-bg: #f3f5f3;
  --color-surface: #ffffff;
  --color-surface-raised: #e9ece9;
  --color-line: #d6dbd7;
  --color-line-strong: #8a938c;
  --color-ink: #0b0d0c;
  --color-ink-muted: #5a625c;
  --color-drop: #0a7a3e;
  --color-rise: #b4530f;
  --color-focus: #0a7a3e;
}
```

Use these as utilities: `bg-surface`, `text-ink-muted`, `border-line`, `bg-signal text-on-signal`, `rounded-md`, `font-mono`. **Don't use raw hex values or default Tailwind colors** (`gray-800`, `green-500`, etc.) in components.

### Typography

Load the fonts in `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
```

| Style | Font | Size / line height / weight | Use |
|---|---|---|---|
| display | Plex Sans | 56 / 58 / 600, −0.02em | Home headline only |
| title | Plex Sans | 28 / 34 / 600 | Page titles |
| heading | Plex Sans | 18 / 24 / 600 | Section and card titles |
| body | Plex Sans | 15 / 22 / 400 | Default text |
| small | Plex Sans | 13 / 18 / 400 | Secondary text |
| label | Plex Mono | 11 / 16 / 500, uppercase, 0.08em | Labels, table headers |
| price-xl | Plex Mono | 32 / 36 / 600 | Lowest price on the product page |
| price | Plex Mono | 15 / 20 / 500 | Prices in tables and cards |
| spec | Plex Mono | 12 / 16 / 400 | Model numbers, specs, timestamps |

All prices use `tabular-nums` and are right-aligned in columns.

### Spacing and shape
- Spacing: 4, 8, 12, 16, 24, 32, 48px. Card padding 16, panel padding 24, sections 32, page margins 48.
- Radius: 2px for badges and highlights, 4px for controls and cards, 8px for large panels. **No pill shapes.**
- Icons: Lucide, 16/20px, 1.5px stroke. **No emoji in the UI.**
- Optional texture: a faint dot grid in `line` at a 24px pitch, only on the home hero and empty states.

### Logo
- **Mark:** a chip (square with 3 pins per side) in signal green, with a near-black downward triangle cut into the center.
- **Wordmark:** live text, `partdex` in lowercase Plex Mono 600 in `ink`, followed by a signal-green block cursor `▌`. Lockup: mark, 8px gap, wordmark.

### Motion (follow the Emil Kowalski skill)
- 150–200ms, ease-out, no bounce. Hover and press feedback on cards, rows and buttons.
- Fade results in when they appear. A short highlight flash when a price changes.
- Always respect `prefers-reduced-motion`.

### Components
- **SearchBar**: 48px tall, mono `>` prompt (signal on dark, drop on light), mono input, a `/` shortcut chip. `/` focuses it, `Esc` clears it.
- **PartCard**: category label, name, model + specs (mono, muted), and a footer with the lowest price on a signal highlight, "Lowest at {shop} · {n} shops", and a PriceDelta.
- **PriceTable**: columns SHOP / STOCK / PRICE / UPDATED. Cheapest in-stock row first, highlighted, with a `LOWEST` tag. Out-of-stock rows at the bottom.
- **PriceDelta**: small mono badge, ▼ drop / ▲ rise / — no change.

---

## Content and voice

- Plain, direct, a little nerdy. Like a helpful friend from a PC group, not a store ad.
- English first. Filipino is fine for small moments (empty states, toasts): "Sulit 'to," "Bumaba ang presyo." Never in prices, labels or errors.
- Prices: `₱5,195`. No space, comma thousands, no decimals unless the shop lists centavos. Never "PHP."
- Time: relative for recent ("Updated 2 hours ago"), dates for history ("Dec 4, 2026").
- No hype: ❌ "🔥 MEGA DEAL!!!" ✅ "Lowest at Datablitz. ₱300 cheaper than last week."

## Accessibility

- Text at 4.5:1 contrast; control borders and focus rings at 3:1, in **both** themes.
- Visible focus on every interactive element.
- Semantic HTML: real `<table>`s, `<label>`s, heading order, `aria-label` on price deltas ("Price down 300 pesos, 5.5 percent").

---

## Roadmap

Stop for my review at the end of each phase, and keep `PLAN.md` checked off.

- [ ] **Phase 0: Research.** Check candidate shops (Datablitz, PCWorx, PC Express, DynaQuest and 2–3 more): their robots.txt, whether they run on Shopify (`/products.json`) and what their terms say. Report in a table and recommend the 3 easiest.
- [ ] **Design.** Static HTML/CSS screens in `/design`: Home, Search results, Product page, Deals, plus mobile Home and Product. Taste skill first, Impeccable audit last. Stop after Home for review.
- [ ] **Phase 1: First scraper.** One shop, SSDs only, writing `data/latest.json`. Run it and show sample output.
- [ ] **Phase 2: More shops and matching.** Add the other two shops, matching logic and `unmatched.json`.
- [ ] **Phase 3: Frontend.** Vite app, Tailwind tokens, SearchBar, results grid and Product page with PriceTable. Port the components from `/design`.
- [ ] **Phase 4: Automation.** GitHub Action plus daily history files.
- [ ] **Phase 5: Polish.** Recharts price history, Deals page, mobile layouts, Impeccable audit, portfolio README.
- [ ] **Later:** price-drop email alerts (Supabase plus an email service), PC build planner.

## Conventions

- Small, focused components; one component per file.
- Format prices and dates through helpers in `web/src/lib/format.js`, never inline.
- No new dependencies without telling me why.
- Commit messages: short, imperative ("Add PriceTable component").
- Never commit secrets or `.env` files.
