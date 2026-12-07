# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS for the design screens in `/design`. The app is React 18 + Vite + Tailwind CSS v4, reading JSON written by a daily Node scraper. See `CLAUDE.md`.

## Users

PC builders and upgraders in the Philippines who are about to buy a part and want to know which local shop sells it cheapest right now. They search for a specific part, often by model number, and compare shops before buying.

## Product Purpose

Partdex shows the price of a PC part at every tracked Philippine shop side by side. It highlights the cheapest in-stock shop and keeps a price history for each listing. Success: someone finds a part, sees the lowest price and where it is, and trusts the data because it shows when it was last checked.

## Positioning

One search puts every tracked local shop's price for the same part side by side. Matching works on model numbers, so the comparison is exact, not "similar items." No store sells anything here; it is a neutral tracker.

## Operating Context

- Prices come from a scraper that runs once a day at 6 AM Manila time. The browser never fetches shop sites directly.
- Starts with one category (SSDs) and two shops: Datablitz and Villman. A third shop is pending permission. More categories later.
- Shops are added only when their robots.txt and terms allow it.

## Capabilities and Constraints

- Routes: `/` (Home), `/search`, `/part/:id`, `/deals`.
- Search: fuzzy on names, exact on model numbers.
- Data is read-only. No accounts or alerts yet; price-drop email alerts are a later idea.
- Prices are whole pesos as numbers; dates are ISO 8601, shown in Manila time.

## Brand Commitments

- Name: **Partdex**, tagline "Every part. Every price."
- Voice: plain, direct, a little nerdy, like a helpful friend from a PC group. English first; Filipino is fine for small moments ("Sulit 'to," "Bumaba ang presyo."), never in prices, labels or errors.
- Say "Lowest price," never "Best deal." No hype.
- Prices are written `₱5,195`. Never "PHP."
- The visual system is pinned in `CLAUDE.md` (Design system section) by the developer.

## Evidence on Hand

- No real scraped data yet. Design screens use sample prices that are labeled as samples.
- No users, testimonials, partnerships or press. Don't invent them.

## Product Principles

1. The number is the hero.
2. Honest data: always show when a price was last checked.
3. One signal, one meaning: the highlight marks only the lowest in-stock price.
4. Neutral: no shop is promoted over another except by price.

## Accessibility & Inclusion

Text at 4.5:1 contrast and control borders and focus rings at 3:1, in both themes. Visible focus everywhere, semantic HTML (real tables, labels, heading order), and spoken labels on price changes. Respect `prefers-reduced-motion`.
