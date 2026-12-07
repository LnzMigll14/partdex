---
version: 1
slug: "design-home-html"
primary_target: "design/home.html"
related_targets: []
---

# Home (design/home.html)

> Retired Dec 4, 2026: this brief is for the first dark spec-sheet look, replaced by the Stockroom redesign. The current brief is `partdex-site.md`.

Scope: Home screen, static HTML/CSS design. Mode: Persuade (the visitor's action is the search itself), built code-led (no image generation).
Audience and job: PH PC builders about to buy an SSD who want the cheapest local shop now.
Action: type a part or model number into the SearchBar.
Proof/content: sample price matrix (Datablitz, Villman, Game Xtreme), labeled as sample data. No invented claims.
Constraints: CLAUDE.md design system is pinned (tokens, Plex fonts, signal rules, 16px grid, no shadows/gradients/glow, no pills, no emoji).

Approved additions (Lanz, Dec 4, 2026): the matrix's change column for the lowest price (header "LOWEST, 7-DAY") and the three-column "How the prices work" section.

## Direction contract

THESIS: The home page is the spec sheet. It refuses the category's hero-plus-card-carousel and opens on the comparison itself: parts as rows, shops as columns.
OWN-WORLD: Near-black ground, 1px hairlines, IBM Plex Sans and Mono, tabular right-aligned prices. Signal green appears only as a highlighter fill behind the lowest in-stock price per row, and in the logo. An engineering-drawing title block of bordered cells.
STORY: The visitor sees that each part shows every shop's price with the lowest one marked, trusts it because the last check time is stated, then searches for their part or opens a row.
FIRST VIEWPORT: Header (logo, nav, theme toggle). Left 7 columns: display headline "Every part. Every price.", one-line sub, the 48px `>` SearchBar (primary action), suggestion chips. Right 5 columns: hard-ruled title block (2px corners) with CATEGORY / PARTS TRACKED / SHOPS / DATA / LAST CHECK / NEXT CHECK; hidden at phone width so the matrix reaches the fold. Below at full width: the price matrix, with its first rows inside the fold. Faint dot grid behind the hero only.
FORM: Pinned whole by the brief. seed: none (pinned). "The look is a hardware spec sheet: dark, precise, on a grid, numbers in monospace. Engineered, not decorative." (CLAUDE.md); first surface confirmed by Lanz, Dec 4, 2026, approved preview text verbatim: "THE PAGE IS THE SPEC SHEET. Home opens on a price matrix: rows are SSDs, columns are shops. Each row gets ONE signal-green highlighter on its lowest in-stock price. You see what Partdex does before you type anything."
Signature interaction: each row's highlighter draws in left to right on load (180ms ease-out, staggered); `/` focuses search, Esc clears it.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
