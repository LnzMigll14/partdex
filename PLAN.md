# Partdex — Plan

Phase checklist from the Roadmap in `CLAUDE.md`. Work one phase at a time and stop for review at the end of each.

---

## [x] Setup
**Goal:** An empty project skeleton matching the folder structure in `CLAUDE.md`.
**Done when:** Folders exist (with `.gitkeep`), `.gitignore` covers Node/Vite, git is initialized.

## [x] Phase 0: Research
**Goal:** Know which PH shops we can scrape legally and cheaply before writing any scraper code.
**Done when:** Each candidate shop has been checked for robots.txt, Shopify (`/products.json`) and terms; results are in a table; 3 shops are recommended and Lanz has picked the starting shops.

- [x] Check Datablitz, PCWorx, PC Express, DynaQuest
- [x] Suggest and check more PH PC shops (EasyPC, Villman, Bermor, Octagon, PC Hub, Gilmore, Game Xtreme, GameOne, Gameline)
- [x] Report table + recommendation
- [x] Lanz picks the starting shops

**Decision (Dec 4, 2026):** start with **Datablitz** and **Villman**, the only shops with real SSD stock whose terms don't ban scraping.

| Shop | How | Notes |
|---|---|---|
| Datablitz | Shopify `/products.json` (`ecommerce.datablitz.com.ph`) | Sizes are variants of one product (1TB/2TB/4TB), so read price per variant. Its SSD collection also holds some mini PCs, so filter them out. |
| Villman | Cheerio on `/Category/Solid-State-Drive-for-Notebook-Desktop` | Prices are in the page HTML. Some listings look old. |

**Rule we're following:** Shopify's template terms ban "spider, crawl, or scrape". We treat that as a real ban, so PCWorx, PC Express, DynaQuest, EasyPC, Bermor, Octagon and Gameline are out unless the shop gives written permission.

**Open:** a third SSD shop. Best bet is asking PCWorx or DynaQuest for permission (both are easy Shopify stores). Game Xtreme has clean terms but only ~5 SSDs, so keep it for when we add more categories.

## [ ] Design
**Goal:** Lock in the look before any React work. Redesigned Dec 4, 2026: the first dark spec-sheet look was dropped for the "Stockroom" look (light ground, label plates, quoted caps, hazard stripes, one orange price tag).
**Done when:** Home, Search results, Product, Deals, Shops, mobile Home and mobile Product exist on the Partdex Stockroom canvas (`design/canvas/`), built with Impeccable and passing an Impeccable audit. CLAUDE.md, DESIGN.md and the Partdex design system describe the same look.

- [x] Redesign direction picked: "Stockroom Quotes" (Dec 4, 2026)
- [x] Home
- [x] Search results
- [x] Product page
- [x] Deals
- [x] Shops (new page)
- [x] Logo and shop marks (DB, VM, GX; Partdex-made). Shop marks retired Dec 4, 2026 in favor of real shop logos (see Phase 1 decision)
- [x] CLAUDE.md design system section rewritten
- [x] DESIGN.md rewritten (documenter, from the canvas source)
- [x] Partdex design system artifact updated (tokens, README, PriceTag, PartRow, ShopMark; PartCard retired)
- [ ] Mobile Home
- [ ] Mobile Product
- [ ] Impeccable audit (render check of the canvas)
- Retired: `design/home.html`, `tokens.css`, `components.css`, `theme.js` and the "Partdex Home" canvas (first look, kept for reference)

## [x] Phase 1: First scraper
**Goal:** One working shop module that collects SSD prices.
**Done when:** `node scraper/run.js` writes a valid `data/latest.json` with SSD listings from one shop, following the scraping rules (delay, User-Agent, robots.txt), and sample output has been shown.

- [x] Shared helpers: polite `fetch` with User-Agent and 1.5s delay (`utils/http.js`), robots.txt check (`utils/robots.js`), model number extraction (`utils/model.js`)
- [x] Datablitz module (`shops/datablitz.js`): Shopify `/products.json`, one listing per size variant, internal SSDs only (mini PCs, laptops and portable USB drives filtered out)
- [x] Listings carry `modelNumber` and `image` (the shop's product photo URL) for matching and the site
- [x] `run.js` logs a failed shop and continues; writes `data/latest.json` with a per-shop run report
- [x] First run (Dec 4, 2026): 113 listings, 59 in stock, all with photos, 112 with a model number
- [ ] User-Agent contact URL: add the repo or site URL once it exists (`utils/http.js`)
- [x] Lanz reviews the sample output (approved Dec 4, 2026)

**Decision (Dec 4, 2026):** shops now appear with their **real logos** (not the Partdex DB / VM / GX marks) and parts show the **product photo from the shop's listing**, linked by URL. CLAUDE.md is updated; the canvas and DESIGN.md still show the old marks until Phase 3.

## [x] Phase 2: More shops and matching
**Goal:** Three shops whose listings are matched to the same products.
**Done when:** The other two shop modules work, `match.js` groups listings by model number, unmatched items land in `data/unmatched.json`, and `data/matches.json` overrides are applied.

- [x] Villman module (`shops/villman.js`, Cheerio): category pages for name and price, each product page for the photo; portable drives filtered out
- [x] Capacity on every listing (`utils/model.js`), so a series code like Villman's "SA400M8" doesn't merge the 120GB and 240GB drives
- [x] `match.js`: same product = same capacity + same model number (punctuation ignored, or the same model plus a "-" / "/" suffix). Builds products with id, name, brand, specs and photo
- [x] `data/matches.json` overrides: fix a listing's model or capacity, ignore a listing, rename a product
- [x] `data/unmatched.json`: listings with no model or capacity, possible bad matches (one shop twice in a product), products at only one shop
- [x] `node scraper/run.js --match-only` re-runs matching on the last scrape without fetching again
- [x] First run (Dec 4, 2026): 206 listings (Datablitz 113, Villman 93) → 184 products, 4 at both shops, 0 bad matches, 18 listings with no model number (mostly Hiksemi and MSI on Villman)
- [ ] Third shop: deferred. Waiting on permission (PCWorx or DynaQuest), or Game Xtreme once more categories are added. The site runs with two shops until then
- [x] Villman stock: villman.com shows no stock (its online store, shop.villman.com, had the 9100 Pro sold out while villman.com still listed it). Shop modules now say `tracksStock`; Villman is `false`, so the site shows "Stock not listed"
- [x] Villman VAT: shop.villman.com sells at the same price as villman.com (9100 Pro ₱13,999), so the listed price is what buyers pay online. Prices stay as listed; the Shops page notes Villman's "exclusive of VAT" line. shop.villman.com itself has only 2 SSDs, so it isn't a useful source
- [ ] Fill `matches.json` for the 18 unmatched listings (Lanz, by hand, as needed)

## [ ] Phase 3: Frontend (built, waiting for Lanz's review)
**Goal:** A Vite + React + Tailwind site that reads the JSON and shows prices side by side.
**Done when:** Tailwind tokens are set up, SearchBar, results grid and Product page with PriceTable work against real data, and components are ported from `/design`.

- [x] Vite + React 18 + Tailwind v4 app in `web/`; tokens in `src/styles/index.css`; the Stockroom pieces (Plate, Button, PriceTag, HazardBand, stripes…) are React components in `src/components/ui/` styled only with Tailwind classes (converted from CSS classes on Dec 4 at Lanz's request)
- [x] Data layer `src/lib/api.js`: pages call `getCatalog()` / `featuredParts()` / `sameFamily()` and never read files; `/data/latest.json` is copied in by `scripts/copy-data.js` before dev and build, so a real API later changes one file
- [x] Search (`src/lib/search.js`, Fuse.js): exact on model numbers (punctuation ignored), fuzzy on names; query lives in the URL
- [x] Components: Header, LightsToggle (saved in localStorage, no flash), Logo, SearchBar (`/` focuses, Esc clears), PriceTag (swing, reduced-motion safe), ShopLogo, PartImage, OfferPrice, StockLabel, PartRow, PriceTable, SectionHead, StatusStrip, LoadState
- [x] Pages: Home, Search, Part (`/part/:id`), Shops, Deals (honest "not enough days yet" until history exists), Not found
- [x] Real shop logos in `web/public/logos/` (downloaded Dec 4, 2026 from each shop's site, with Lanz's OK) on a white `sticker` so they read in both themes; product photos by URL from the listings
- [x] Villman prices show "Stock not listed"; the tag means "lowest price that isn't out of stock"
- [x] Checked in the browser: Home, Search, Part, Shops, not-found, LIGHTS OFF, mobile (375px, no sideways scroll); no console errors; `npm run build` passes
- [x] Hosting SPA fallback: `web/public/_redirects` (Netlify, Cloudflare Pages) and `web/vercel.json` (Vercel) (Phase 4)
- [ ] Price history chart, price drops, "Lowest, 7 days" column: wait for daily history (Phases 4–5)
- [ ] Impeccable audit and dedicated mobile layouts (Phase 6)

## [ ] Phase 4: Automation (built, waiting for Lanz's review)
**Goal:** Prices update every day with no manual steps.
**Done when:** `.github/workflows/scrape.yml` runs daily at 6 AM Manila (`0 22 * * *` UTC), commits `latest.json` and appends to `data/history/`, and the site redeploys on commit.

- [x] `scraper/history.js`: one file per product, `data/history/<productId>.json`, entries `{ date, shopId, price, inStock }`, one per shop per day, dated in Manila time. A same-day re-run replaces that day's entries, so re-runs and `--match-only` never duplicate. Written one entry per line so each day is a small git diff.
- [x] A shop that fails keeps its last listings (with their old check times) so the site doesn't lose it for a day; it gets no history entry that day and shows "failed" on the Shops page. The run only fails if every shop fails.
- [x] User-Agent names the repo: the workflow sets `PARTDEX_CONTACT_URL` to the GitHub repo's URL.
- [x] `.github/workflows/scrape.yml`: daily cron plus a manual "Run workflow" button; installs the scraper, runs it, and commits `data/` as `partdex-bot` only when something changed ("Update prices for 2026-12-05").
- [x] `web/scripts/copy-data.js` also copies `data/history/` so the site can fetch `/data/history/<id>.json` (Phase 6 chart).
- [x] SPA fallback files for Vercel, Netlify and Cloudflare Pages.
- [x] Tested locally: 184 history files written, a same-day re-run adds no duplicates, the UTC→Manila date is right, two days append in order, the build includes history.
- [ ] **Needs Lanz:** create the GitHub repo and push (the Action only runs on GitHub), then pick a host: root directory `web`, build command `npm run build`, output `dist`. The host builds from the whole repo, because `copy-data.js` reads `../data`.
- [ ] After the first push: run the workflow once by hand (Actions → Daily prices → Run workflow) and check its commit.
- Note: GitHub turns off scheduled workflows after 60 days without repo activity. The daily data commits count as activity, so this only matters if every run fails for 60 days.

## [x] Phase 5: RAM and GPUs
**Goal:** Track the parts hit hardest by AI data-center demand, not just SSDs.
**Done when:** both shops' RAM and GPUs are scraped and matched, the site lets you browse by part type, and Search finds them.

- [x] Check robots.txt allows each shop's RAM and GPU pages (Datablitz `/collections/ram`, `/collections/graphics-cards`; Villman `/Category/Desktop-RAM`, `/Category/Notebook-RAM`, `/Category/GPU`)
- [x] Scraper and matching handle categories (`ssd`, `ram`, `gpu`), each in `scraper/categories/` with its own capacity, specs, name and group
- [x] RAM: scrape, match by kit model number, review unmatched. 402 kits, 8 at both shops
- [x] GPUs: scrape, match by model number + chip, group by chip ("RTX 5060"). 764 cards, 3 at both shops
- [x] Site: part-type filter, per-type sub-filters (Interface / Memory / Chip maker), per-type specs, "Other RTX 4060 cards", home board switch
- [x] Parts without a model number (most Datablitz GPUs) are still listed, each on its own, and say why they aren't compared
- [x] Product ids can't collide; a color version ("16G-L/OC/WHITE") is its own part
- Honest-data note: Partdex only knows prices from Dec 4, 2026 on, so it can show rises since tracking began, never "since the shortage started".
- Known limits: few parts match across shops because Datablitz leaves model numbers out of most GPU titles. Add them by hand in `data/matches.json` (see `data/unmatched.json`). `latest.json` is now 1.6 MB (about 200 KB gzipped); split it per part type if loading feels slow.

## [ ] Phase 6: Polish (built, waiting for Lanz's review)
**Goal:** Portfolio-ready.
**Done when:** the price history chart and the Deals page work, mobile layouts are done, an Impeccable audit passes, and the README explains the project.

- [x] `scraper/changes.js` writes `data/changes.json` after each run: every part's lowest in-stock price today vs 7 and 30 days ago, with the reason (cut, raised, sold out, stopped listing). A range is `null` until the history reaches back that far
- [x] Price history (`PriceHistory` + `HistoryChart`): step lines per shop, all `ink`, told apart by line style (solid 3px for today's lowest, dashed, dotted). Out-of-stock days leave a gap. Low / high / 7-days-ago strip, and a "Show price changes as a table" view
- [x] Chart redesign (Dec 7, Lanz's request; approved Dec 7): ported from a pasted shadcn/TypeScript `LineChart` into plain JS + Tailwind in the Stockroom look. Hand-drawn SVG with `motion` replaces Recharts (chart chunk 117 KB → 49 KB gzipped). Lines draw in when first seen; "7 DAYS" / "30 DAYS" zooms the day axis and refits the price axis; legend toggles hide a shop's line; the crosshair glides between days and the plate tooltip follows. The chart is a `role="slider"` (arrow keys, Home/End, PageUp/Down, Esc) with a spoken value per day. All motion is skipped under reduced motion. Steps kept, not smooth curves, because prices are checked once a day
- [x] Deals page: "WENT DOWN" (table with drop bars, was / now / lowest at) and "WENT UP" (with the reason in words), 7 or 30 days, filter by part type, first 25 rows with "Show all". Home's "PRICE DROPS" shows the top 4
- [x] `PriceDelta`: drawn triangle or bar plus sign, `aria-label` like "Price down 300 pesos, 5.5 percent"
- [x] Mobile layouts (375px): one-row header, stacked shop prices on the Part page, row lists instead of wide tables on Home and Deals, collapsible filters on Search. No sideways scroll on any page
- [x] Impeccable audit: 17/20 (`.impeccable/audit/2026-12-07T09-00-21Z__web.md`). All P1s fixed (low contrast on striped rows, page overflow on phones, clipped shop names)
- [x] Portfolio `README.md` at the repo root
- [x] Checked with real data (Dec 7): Deals says "Not enough days yet" and names Dec 11 (7 days) / Jan 3, 2027 (30 days); the Part page and Home say the same plainly. Checked with a fake 35-day history (never committed): chart, tooltip, Deals drops and rises, LIGHTS OFF
- [ ] Open (P2): split `latest.json` per part type (1.6 MB, 185 KB gzipped)
- [ ] Not built: the 7-day `PriceDelta` on each search result (`PartRow`). It waits for real history; add it once Dec 11 data exists

## [ ] Later
- Price-drop email alerts (Supabase + an email service)
- PC build planner
