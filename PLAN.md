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
**Goal:** Static HTML/CSS screens in `/design` that lock in the spec-sheet look before any React work.
**Done when:** Home, Search results, Product, Deals, mobile Home and mobile Product exist in `/design`, built with the Taste skill and passing an Impeccable audit. (Stop after Home for review.)

- [ ] Home → review
- [ ] Search results
- [ ] Product page
- [ ] Deals
- [ ] Mobile Home
- [ ] Mobile Product
- [ ] Impeccable audit

## [ ] Phase 1: First scraper
**Goal:** One working shop module that collects SSD prices.
**Done when:** `node scraper/run.js` writes a valid `data/latest.json` with SSD listings from one shop, following the scraping rules (delay, User-Agent, robots.txt), and sample output has been shown.

## [ ] Phase 2: More shops and matching
**Goal:** Three shops whose listings are matched to the same products.
**Done when:** The other two shop modules work, `match.js` groups listings by model number, unmatched items land in `data/unmatched.json`, and `data/matches.json` overrides are applied.

## [ ] Phase 3: Frontend
**Goal:** A Vite + React + Tailwind site that reads the JSON and shows prices side by side.
**Done when:** Tailwind tokens are set up, SearchBar, results grid and Product page with PriceTable work against real data, and components are ported from `/design`.

## [ ] Phase 4: Automation
**Goal:** Prices update every day with no manual steps.
**Done when:** `.github/workflows/scrape.yml` runs daily at 6 AM Manila (`0 22 * * *` UTC), commits `latest.json` and appends to `data/history/`, and the site redeploys on commit.

## [ ] Phase 5: Polish
**Goal:** Portfolio-ready.
**Done when:** Recharts price history and the Deals page work, mobile layouts are done, an Impeccable audit passes, and the README explains the project.

## [ ] Later
- Price-drop email alerts (Supabase + an email service)
- PC build planner
