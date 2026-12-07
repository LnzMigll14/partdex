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
| Charts | Hand-drawn SVG + `motion` | Price history (`HistoryChart`, lazy-loaded). Switched from Recharts on Dec 7, 2026 |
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
├── design/                  # design phase: canvas/ is current, the rest is the retired first look
├── scraper/
│   ├── shops/               # one module per shop, same interface
│   ├── categories/          # one module per part type: ssd, ram, gpu
│   ├── history.js           # daily price history files
│   ├── changes.js           # 7- and 30-day drops and rises for the Deals page
│   ├── match.js             # matches the same product across shops
│   ├── run.js               # runs all shops, writes data files
│   └── utils/
├── data/
│   ├── latest.json          # current prices
│   ├── history/             # one file per product: [{ date, shopId, price, inStock }]
│   ├── changes.json         # drops and rises vs 7 and 30 days ago (null until there's enough history)
│   ├── matches.json         # manual matching overrides
│   └── unmatched.json       # report of products that couldn't be matched
├── web/                     # Vite app
│   └── src/
│       ├── components/      # SearchBar, PriceTag, PriceTable, PartRow, ShopLogo…
│       ├── pages/           # Home, Search, Part, Deals
│       ├── lib/             # data loading, formatting, search
│       └── styles/          # tokens + Tailwind entry
└── .github/workflows/scrape.yml
```

## Data model

```js
/** @typedef {'ssd'|'ram'|'gpu'} CategoryId */
/** @typedef {{ id: string, name: string, brand: string, category: CategoryId, group: string|null, capacity: string, modelNumber: string, specs: string[], image: string|null }} Product */
/** @typedef {{ productId: string|null, category: CategoryId, shopId: string, title: string, modelNumber: string|null, capacity: string|null, url: string, image: string|null, price: number, inStock: boolean, scrapedAt: string }} Listing */
/** @typedef {{ date: string, shopId: string, price: number, inStock: boolean }} HistoryEntry */
```

- `price` is a number in pesos (e.g. `5195`), never a formatted string.
- Dates are ISO 8601. Display them in Manila time.
- `image` is the product photo URL from the shop's own listing. The site shows it by URL (never re-hosted) and falls back to a plain plate when it's missing or fails to load.
- History has one entry per shop per day, `date` as the Manila calendar date (`"2026-12-05"`). `inStock` is kept so price drops compare prices you could actually buy.
- `modelNumber` and `capacity` are extracted by the scraper; `productId` stays `null` until matching fills it in. `capacity` depends on the part type: SSD size (`"1TB"`), RAM kit total (`"32GB"` for 2×16GB) or GPU memory (`"8GB"`).
- `group` is the GPU chip (`"RTX 5060"`), so cards from different brands can be shown together; `null` for SSDs and RAM.
- Each part type's rules (capacity, specs, name, group) live in one module in `scraper/categories/` (`ssd.js`, `ram.js`, `gpu.js`).

---

## Scraping rules (required)

- Check each shop's **robots.txt and terms** before adding it. Skip any shop that disallows scraping.
- Run **once a day at most**, with a **1–2 second delay** between requests.
- Use a descriptive User-Agent, such as `PartdexBot/1.0 (+contact URL)`.
- **Never** bypass logins, CAPTCHAs or bot protection.
- If one shop fails, **log it and continue** with the others. Never fail the whole run.
- Every shop module exports the same interface: `{ id, name, baseUrl, tracksStock, scrape({ knownImages }): Promise<Listing[]> }`. `knownImages` maps listing URLs to photos found on earlier days, so a shop never re-downloads a page just for its photo. `tracksStock: false` means the shop never shows stock (Villman), so the site says "Stock not listed" instead of "In stock".

## Product matching

- Extract model numbers from titles with a regex (e.g. `SFYRS/1000G`, `MZ-V9P4T0BW`).
- Normalize titles: lowercase, collapse spaces, strip symbols.
- Anything that can't be matched confidently goes into `data/unmatched.json`. I fix those by hand in `matches.json`.
- Started with **one category (SSDs)**; Phase 5 adds **RAM and GPUs**. Each category has its own matching key (see Phase 5 in PLAN.md).

---

## Design system

The look is a **stockroom**: every part hangs on the rack with its price tag on. A light cotton-white ground, black ink, label plates with screw dots, plain names in quotes, diagonal hazard stripes, and one orange zip tie on the lowest price. Industrial and plain-spoken, not techy.

Where the look lives: the **Partdex Stockroom** canvas (https://claude.ai/artifact/6yzuaPxyJmHPd1rdx2SX6q, source in `design/canvas/project/`), `DESIGN.md`, and the "Partdex" design system artifact. The old dark "spec sheet" look (IBM Plex, signal green; `design/home.html`, `design/tokens.css`, `design/components.css`, `design/theme.js`) is **retired**: don't port from it.

### Principles
1. **The tag is the signal.** Safety orange appears in one place: the zip-tie tag behind the lowest in-stock price (plus the small tag on the logo). Never on buttons, links, focus rings, charts or decoration.
2. **Name things literally.** Pages and sections carry their plain name in quotes: `"SSD PRICES"`, `"PRICE DROPS"`, `"SHOPS"`. The search page's title is the query itself: `"990"`. Toggles read `"ON"` / `"OFF"`. No eyebrow labels above headings.
3. **Plates and stripes, not shadows.** Containers are label plates: 2px `ink` border, 4px radius, four screw dots. Hazard stripes (135°) separate zones. Light `hair` stripes mark anything unavailable (out of stock, not tracked yet). No shadows, gradients, glows or glass.
4. **Honest data.** Show when every price was last checked. Say "Lowest price," never "Best deal." Show price rises as well as drops. Shops appear with their real logos, and the site credits the logos to their owners.
5. **Calm, not cramped.** Desktop-first, but give rows room (about 72px table rows, 1px `ink` rules) and make one big move per section.

### Colors (light, "LIGHTS ON", is the default; "LIGHTS OFF" is dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#f3f3ef` | `#121212` | Page background |
| `plate` | `#ffffff` | `#1b1b1b` | Plates, tables, inputs |
| `rack` | `#e4e4df` | `#2a2a28` | Table headers, row hover, pressed |
| `ink` | `#0a0a0a` | `#efefea` | Text, borders, screw dots, primary buttons, focus ring |
| `ink-muted` | `#55554f` | `#a6a69e` | Secondary text, model numbers, timestamps (4.5:1+) |
| `hair` | `#b9b9b1` | `#4a4a45` | Out-of-stock stripes, chart gridlines (decorative only) |
| `nylon` | `#141414` | `#000000` | "How it works" panel and footer |
| `on-nylon` | `#f3f3ef` | `#efefea` | Text and stripes on `nylon` |
| `tag` | `#ff5a00` | `#ff5a00` | Lowest-price zip tie fill, logo tag |
| `on-tag` | `#0a0a0a` | `#0a0a0a` | Text on `tag` (6.3:1) |
| `sticker` | `#ffffff` | `#ffffff` | White ground under shop logos and product photos, so their own colors read in both themes |
| `on-sticker` | `#0a0a0a` | `#0a0a0a` | Text on `sticker` (a logo's fallback name) |

**Rules**
- One tag per part: the lowest **in-stock** price. Text on the tag is always `on-tag`. Orange is never text or a border.
- Price changes show a drawn SVG triangle (down or up) or a bar (no change), plus a sign: `₱300 (−5.5%)`, `₱120 (+2.1%)`. Changes are `ink`; never green/red, never color alone.
- Out of stock: struck-through price in `ink-muted` with an `OUT OF STOCK` label, on a `hair`-striped cell. Never red.
- Focus: 3px `ink` outline with 3px offset, on every interactive element.

### Tailwind v4 setup (`web/src/styles/index.css`)

```css
@import "tailwindcss";

@theme {
  --color-paper: #f3f3ef;
  --color-plate: #ffffff;
  --color-rack: #e4e4df;
  --color-ink: #0a0a0a;
  --color-ink-muted: #55554f;
  --color-hair: #b9b9b1;
  --color-nylon: #141414;
  --color-on-nylon: #f3f3ef;
  --color-tag: #ff5a00;
  --color-on-tag: #0a0a0a;
  --color-sticker: #ffffff;
  --color-on-sticker: #0a0a0a;

  --font-display: "Archivo", system-ui, sans-serif;
  --font-sans: "Archivo", system-ui, sans-serif;
  --font-mono: "Martian Mono", ui-monospace, monospace;

  --radius-sm: 3px;
  --radius-md: 4px;
  --radius-lg: 8px;

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}

[data-lights="off"] {
  --color-paper: #121212;
  --color-plate: #1b1b1b;
  --color-rack: #2a2a28;
  --color-ink: #efefea;
  --color-ink-muted: #a6a69e;
  --color-hair: #4a4a45;
  --color-nylon: #000000;
  --color-on-nylon: #efefea;
}
```

Use these as utilities: `bg-paper`, `bg-plate`, `text-ink-muted`, `border-ink`, `bg-tag text-on-tag`, `font-mono`, `rounded-md`, `font-stretch-[62%]`. **Style with React components and Tailwind classes only; no hand-written CSS classes.** `index.css` holds just the `@theme` tokens, the LIGHTS OFF overrides, element defaults in `@layer base`, and the swing and grow keyframes. The world's shared pieces are React components in `web/src/components/ui/`, styled with Tailwind utilities (arbitrary values like `bg-[repeating-linear-gradient(...)]` for stripes): `Plate` (with `ScrewDots`), `Button` (sliding stripe on `::after`), `Display`, `Label`, `Num`, `Quoted`, `Wrap`, `HazardBand`, `HazardPanel`, `PartName`, `Spec`, `SegmentedControl`, `Chip`, `Checkbox`, `Board`, `Manifest`; plus `PriceTag`, `PriceDelta`, `PriceHistory` (lazy-loads `HistoryChart`), `MoveRow` and `DropsTeaser` in `components/`. Looks that aren't an element (out-of-stock `stripes`, `rowHover`) are class strings in `components/ui/styles.js`. Join classes with `cn()` from `web/src/lib/cn.js`. Write every Tailwind class out in full (never build one with `${}`), and use the `!` suffix (`leading-none!`) only when a page must override a component's own class. **Don't use raw hex values or default Tailwind colors** (`gray-800`, `orange-500`, etc.) in components.

### Typography

Load the fonts in `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Martian+Mono:wdth,wght@75..112.5,400..700&display=swap" rel="stylesheet">
```

| Style | Font | Size / line height / weight | Use |
|---|---|---|---|
| display | Archivo, width 62% | 64–96 / 0.88 / 900, uppercase, in quotes | Page headline (one per page) |
| section | Archivo, width 62% | 60 / 0.88 / 900, uppercase, in quotes | Section titles |
| plate-title | Archivo, width 62% | 30–56 / 0.88–1 / 900, uppercase | Titles inside plates, shop names |
| nav / button | Archivo, width 75% | 17–18 / 800, uppercase, 0.05em | Nav links, buttons |
| lead | Archivo | 19 / 29 / 400 | Intro paragraph under a headline |
| body | Archivo | 16 / 24 / 400 | Default text; part names 17 / 24 / 650 |
| small | Archivo | 14 / 21 / 400 | Footer, helper text |
| label | Martian Mono, width 87.5% | 11 / 16 / 500, uppercase, 0.06em | Labels, table headers, toggles |
| price-xl | Martian Mono, width 87.5% | 38 / 700, on a 64px tag | Lowest price on the product page |
| price | Martian Mono, width 87.5% | 15–17 / 600–700 | Prices in tables, rows, tags |
| spec | Martian Mono, width 87.5% | 12 / 18 / 400, `ink-muted` | Model numbers, specs, timestamps |

All prices use `tabular-nums` and are right-aligned in table columns.

### Spacing and shape
- Spacing: 4, 8, 12, 16, 24, 32, 48px inside components. Plate padding 24–32. Sections 56 below a hazard band, 88 between sections. Page margins clamp from 16 to 48px, content max 1280px.
- Radius: 3px for chips, nav links and toggles; 4px for plates, buttons, inputs and tables; 8px only for large standalone panels. **No pill shapes.**
- Hazard band: 22px tall, 135° stripes in 11px bands, 2px `ink` rules above and below.
- Icons: Lucide-style inline SVG, 2–2.5px stroke, square caps, 14–22px. **No emoji and no Unicode glyphs as icons** (draw the triangles).

### Logo
- **Lockup:** `"PARTDEX"` in Archivo 900 at width 62%, uppercase, inside a label plate with screw dots, with a small `tag`-orange zip tie hanging off its top-right corner on a thin `ink` string. Live text, not an image.
- **Shop logos** (changed Dec 4, 2026): each shop appears with its **real logo**, shown as-is in its own colors, sitting on a `plate` cell so it reads on both themes. Logos identify a shop; they are not a signal, so they're the one exception to the orange rule. Never recolor or redraw them, and credit them in the footer ("Shop logos belong to their owners. Partdex isn't affiliated with any shop."). Logo files are downloaded once from each shop's own site into `web/public/logos/`. The old Partdex-made DB / VM / GX marks are retired.

### Motion
- Hover and press: 160–180ms, `--ease-out`, no bounce. Rows tint to `rack`; buttons get a hazard stripe that slides in from the right edge; press nudges 1px down.
- **Signature:** the lowest-price tag swings once from its hole (600ms) when it appears, staggered by row, and again when its row is hovered.
- Always respect `prefers-reduced-motion`: no swing, no stripe slide.

### Components
- **SearchBar**: a 64–70px plate with a search icon, mono input and an `ink` "SEARCH" button. `/` focuses it, `Esc` clears it.
- **PriceTag**: the orange zip tie (clipped point, punched hole) holding the lowest in-stock price. Sizes 30 / 42 / 64px.
- **PriceTable**: columns SHOP / STOCK / PRICE / UPDATED, each shop with its ShopLogo. Cheapest in-stock row first with the tag; out-of-stock rows at the bottom on stripes.
- **PartRow**: a search result plate: name, model + specs, 7-day PriceDelta, and one cell per shop (tag on the lowest).
- **PriceDelta**: mono text with a drawn triangle or bar and a sign. `aria-label` like "Price down 300 pesos, 5.5 percent".
- **ShopLogo**: the shop's real logo on a white `sticker` with a 1px `ink` border, `height` prop, `alt` = shop name (empty when the name is written next to it).
- **PartImage**: the listing's product photo on a white `sticker` with a 2px `ink` border, `object-fit: contain`, lazy-loaded, with a plain plate fallback.
- **LightsToggle**: `"LIGHTS"` with a two-button `"ON"` / `"OFF"` segment (`aria-pressed`), sets `data-lights`.
- **PriceHistory** (`HistoryChart`, SVG + `motion`): step lines per shop, all `ink`, told apart by line style (solid 3px for the current lowest, dashed, dotted) with a legend, a crosshair tooltip and a table view.

---

## Content and voice

- Plain, direct, a little nerdy. Like a helpful friend from a PC group, not a store ad.
- English first. Filipino is fine for small moments (empty states, toasts): "Sulit 'to," "Bumaba ang presyo." Never in prices, labels or errors.
- Prices: `₱5,195`. No space, comma thousands, no decimals unless the shop lists centavos. Never "PHP."
- Time: relative for recent ("Updated 2 hours ago"), dates for history ("Dec 4, 2026").
- No hype: ❌ "🔥 MEGA DEAL!!!" ✅ "Lowest at Datablitz. ₱300 cheaper than last week."
- Quoted caps are for names (pages, sections, toggles), not for sentences or prices.

## Accessibility

- Text at 4.5:1 contrast; control borders and focus rings at 3:1, in **both** themes.
- Visible focus on every interactive element.
- Semantic HTML: real `<table>`s, `<label>`s, heading order, `aria-label` on price deltas ("Price down 300 pesos, 5.5 percent").

---

## Roadmap

Stop for my review at the end of each phase, and keep `PLAN.md` checked off.

- [ ] **Phase 0: Research.** Check candidate shops (Datablitz, PCWorx, PC Express, DynaQuest and 2–3 more): their robots.txt, whether they run on Shopify (`/products.json`) and what their terms say. Report in a table and recommend the 3 easiest.
- [ ] **Design.** Redesigned Dec 4, 2026 as the "Stockroom" look on the Partdex Stockroom canvas (`design/canvas/`): Home, Search results, Product, Deals, Shops, plus logo and shop marks. Built with Impeccable. Still open: dedicated mobile screens and a full Impeccable audit.
- [ ] **Phase 1: First scraper.** One shop, SSDs only, writing `data/latest.json`. Run it and show sample output.
- [ ] **Phase 2: More shops and matching.** Add the other two shops, matching logic and `unmatched.json`.
- [ ] **Phase 3: Frontend.** Vite app, Tailwind tokens, SearchBar, results list and Product page with PriceTable. Port the components from the Stockroom canvas (`design/canvas/project/`), with real shop logos and product photos.
- [ ] **Phase 4: Automation.** GitHub Action plus daily history files.
- [x] **Phase 5: RAM and GPUs.** The parts hit hardest by AI data-center demand. RAM first (kit model numbers match cleanly), then GPUs (each brand's card is its own part, grouped by chip like "RTX 5060"). Scraper, matching and site become category-aware.
- [ ] **Phase 6: Polish.** Price history chart, Deals page (drops *and* rises), mobile layouts, Impeccable audit, portfolio README.
- [ ] **Later:** price-drop email alerts (Supabase plus an email service), PC build planner.

## Conventions

- Small, focused components; one component per file.
- Format prices and dates through helpers in `web/src/lib/format.js`, never inline.
- No new dependencies without telling me why.
- Commit messages: short, imperative ("Add PriceTable component").
- Never commit secrets or `.env` files.
