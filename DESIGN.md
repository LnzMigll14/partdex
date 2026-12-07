---
name: Partdex
description: Every part. Every price. A neutral price tracker for PC parts in the Philippines.
world: "textiles-weave-drape-fashion-industrial-quote-grammar"
colors:
  paper: "#f3f3ef"
  plate: "#ffffff"
  rack: "#e4e4df"
  ink: "#0a0a0a"
  ink-muted: "#55554f"
  hair: "#b9b9b1"
  nylon: "#141414"
  on-nylon: "#f3f3ef"
  tag: "#ff5a00"
  on-tag: "#0a0a0a"
  paper-off: "#121212"
  plate-off: "#1b1b1b"
  rack-off: "#2a2a28"
  ink-off: "#efefea"
  ink-muted-off: "#a6a69e"
  hair-off: "#4a4a45"
  nylon-off: "#000000"
  on-nylon-off: "#efefea"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(64px, 8vw, 96px)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "60px"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "30px"
    fontWeight: 900
    lineHeight: 1
    fontVariation: "'wdth' 62"
  control:
    fontFamily: "Archivo, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  lead:
    fontFamily: "Archivo, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: "29px"
  part-name:
    fontFamily: "Archivo, sans-serif"
    fontSize: "17px"
    fontWeight: 650
    lineHeight: "24px"
  label:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 87.5"
  price:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "16px"
    fontWeight: 600
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 87.5"
  price-tag:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 700
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 87.5"
  price-tag-xl:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "38px"
    fontWeight: 700
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 87.5"
  model:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
    fontVariation: "'wdth' 87.5"
rounded:
  sm: "2px"
  md: "3px"
  lg: "4px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "48px"
  hero: "56px"
  section: "88px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    height: "52px"
    padding: "0 40px 0 22px"
  button-secondary:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    height: "52px"
    padding: "0 40px 0 22px"
  tag-lowest:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.on-tag}"
    typography: "{typography.price-tag}"
    height: "30px"
    padding: "0 10px 0 22px"
  tag-lowest-xl:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.on-tag}"
    typography: "{typography.price-tag-xl}"
    height: "64px"
    padding: "0 20px 0 42px"
  label-plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "26px 28px"
  search-field:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "70px"
    padding: "7px 7px 7px 24px"
  nav-link:
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 12px"
  nav-link-hover:
    backgroundColor: "{colors.rack}"
  nav-link-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  segment:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "44px"
    padding: "0 12px"
  segment-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  chip:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 10px"
  board-header:
    backgroundColor: "{colors.rack}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "12px 20px"
  out-of-stock-label:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
---

# Design System: Partdex

<!-- Provenance: the "Stockroom" world (seed 74a77c615cfe990c, catalog world textiles-weave-drape-fashion-industrial-quote-grammar, challenger "Stockroom Quotes", chosen Dec 4, 2026) replaced the earlier dark spec-sheet look (IBM Plex, signal green, design/tokens.css, design/components.css, design/home.html, design/theme.js). That earlier look had no catalog world. It is retired and is not part of this system. Source of truth: design/canvas/project/*.dc.html. -->

## Overview

**Creative North Star: "The Stockroom"**

Partdex is a stockroom where every part hangs with its price tag on. The ground is white cotton paper, everything is drawn in black nylon ink, and information sits on label plates: 2px ink borders, small square corners and four screw dots, set square on the page like stenciled crate labels. Zones are named literally, in narrow heavy caps between straight double quotes ("SSD PRICES", "PRICE HISTORY", "LIGHTS"). Diagonal hazard stripes run between zones, and a lighter hair stripe runs across anything you cannot buy.

There is exactly one color. A safety-orange zip-tie tag hangs on the lowest in-stock price of each part, and the same tag hangs off the logo. Everything else (selection, focus, current page, hover, charts) is done in ink and gray, so the orange always means one thing. The tag swings once from its hole when it appears and again when its row is hovered.

Light ("LIGHTS ON") is the default. "LIGHTS OFF" is a toggle that swaps the neutrals for a near-black room; the tag keeps its exact color. Density is calm: generous section gaps, large type, tables with 72px rows, and data always printed with its check time.

**Key Characteristics:**
- Paper ground, ink everything, one orange tag per part.
- Label plates with four screw dots instead of cards with shadows.
- Quoted, ultra-condensed uppercase names for pages, sections, nav and toggles.
- Martian Mono for every fact: prices, model numbers, labels, timestamps.
- Heavy 135deg hazard stripes divide zones; hair stripes mark unavailable.
- One signature motion: the tag swings, and only when motion is allowed.

## Colors

A paper-and-ink neutral system with a single safety-orange signal that never changes between lights on and off.

### Primary
- **Zip-Tie Orange** (tag): the fill of the zip-tie price tag on the lowest in-stock price of each part, and the tag in the logo. Text on it is always Tag Black (on-tag). Same value in both lights. Contrast with on-tag is about 6.6:1.

### Neutral
- **Cotton Paper** (paper / paper-off): page ground. Also the text color on ink-filled controls.
- **Plate White** (plate / plate-off): label plates, tables, search field, chips, the out-of-stock label backing.
- **Bin Gray** (rack / rack-off): table header rows, row hover, nav and segment hover, Deals bar track.
- **Nylon Ink** (ink / ink-off): all text, all borders, focus outlines, selected and current states, button fills, chart lines, screw dots.
- **Stencil Gray** (ink-muted / ink-muted-off): secondary text, model numbers, timestamps, check-time strip, struck-through out-of-stock prices.
- **Hair** (hair / hair-off): decorative only. Out-of-stock and not-tracked hair stripes, chart gridlines. Never text.
- **Nylon Band** (nylon / on-nylon, and their -off pairs): the full-bleed dark "HOW IT WORKS" band and the footer, with paper-colored text and an inverted hazard stripe.

### Named Rules
**The One Zip Tie Rule.** Orange appears only as the tag behind the lowest in-stock price and as the logo's tag. One tag per part. Never on buttons, links, focus rings, chart lines, hover states, icons or decoration, and never as text.

**The Ink Does Everything Rule.** Every interactive state is ink or gray: focus is a 3px ink outline at 3px offset, current nav and pressed segments are ink fills with paper text, hover is a gray fill. No second accent exists.

**The Lights Rule.** "LIGHTS ON" is the default; "LIGHTS OFF" (data-lights="off") swaps only the neutral tokens. The tag and on-tag never change.

## Typography

**Display Font:** Archivo (variable width), with sans-serif fallback
**Body Font:** Archivo, with sans-serif fallback
**Label/Mono Font:** Martian Mono (variable width), with ui-monospace, monospace fallback

**Character:** Archivo squeezed to its narrowest, heaviest cut reads like stenciled crate lettering; at normal width it is a plain, sturdy reading face. Martian Mono, slightly condensed (87.5% width), carries every number and code like a printed inventory label.

### Hierarchy
- **Display** (900, clamp(64px, 8vw, 96px), 0.88, width 62%, uppercase): the one page headline per page, quoted ("EVERY PART. EVERY PRICE.", the part name on Product, the query on Search).
- **Headline** (900, 60px, 0.88, width 62%, uppercase): section names, always quoted. Deal-card part names run at 52px; shop names on Shops at 56px.
- **Title** (900, 30-32px, 1, width 62%, uppercase): sub-zone names such as the "HOW IT WORKS" terms and the "FILTER" plate.
- **Control** (800, 18px nav 17px, width 75%, 0.05em, uppercase): buttons and main nav.
- **Body** (400, 16px/24px): default text; lead paragraphs at 19px/29px, measure 54-62ch.
- **Part name** (650, 17px/24px; 19px in search results): linked part names, underline on hover.
- **Label** (Martian Mono 500, 11px/16px, 0.06em, uppercase, width 87.5%): table headers, form labels, status strip, stock state, "OUT OF STOCK", "NOT LISTED".
- **Price** (Martian Mono 600, 16px, tabular): plain prices. In the tag: 700 at 15px, 22px on deal cards, 38px on the Product page.
- **Model** (Martian Mono 400, 12px/18px, muted): model numbers, specs, check times under names.

### Named Rules
**The Quoted Name Rule.** Names of pages, sections, nav items, the logo and toggle states wear straight double quotes, drawn by the `Quoted` React component. Body copy, prices, model numbers and data never do.

**The Mono Is for Facts Rule.** Anything a buyer might copy or compare (price, model number, date, count) is Martian Mono; prices are always tabular and right-aligned in columns. Prose is never mono.

## Layout

A single 1280px max-width column with fluid side gutters of clamp(16px, 4vw, 48px). Pages stack full-width zones: header bar, a thin check-time strip ("Sample data · Checked Dec 4, 2026, 6:00 AM Manila"), the hero, a 22px hazard band, then content sections 88px apart, a nylon band and footer. Hero blocks are flex rows that wrap: the headline and search plate take the wide side, a manifest plate (OBJECT, SHOPS, PARTS, CHECKED, NEXT) takes about 300-380px.

Spacing is set by eye on an even-pixel rhythm rather than a strict 8px grid: 8, 12, 16, 24 and 32px inside components, 56-64px hero padding, 88px between sections, 96px before the nylon band. Tables use 12px x 20px header cells and 72-76px body rows.

Responsive: everything wraps with flex-basis rather than fixed columns. At 720px and below, the comparison board keeps a sticky 176px part column and scrolls horizontally, shop lists stack with a top border instead of a left border, and search-result offer grids collapse to one column. Interactive targets are at least 44px tall.

## Elevation & Depth

Flat. There are no shadows anywhere. Depth comes from material: white plates with 2px ink borders sitting on paper, gray header rows inside plates, and full-bleed nylon bands that read as the room's back wall. Hover raises nothing; it fills with gray.

### Named Rules
**The Stencil, Not Shadow Rule.** Separation is always a line or a material change (2px ink border, 1px ink row rule, 2px dashed ink divider inside plates, a hazard band). Never a box-shadow, glow, gradient fill or blur.

## Shapes

Square and bolted. Plates, buttons, search field and boards use a 4px radius; nav links, chips, segments and stripe swatches 3px; the out-of-stock label backing 2px. No pill shapes on controls; circles appear only as screw dots and chart markers.

- **Label plate:** 2px ink border, 4px radius, four 6px screw dots inset 5px from each corner. Ink plates (primary buttons) carry paper-colored dots.
- **Zip-tie tag:** a rectangle with a notched point on the left (clip-path) and a punched hole masked through it, pivoting from the hole.
- **Hazard stripe (heavy):** 135deg, 11px ink / 11px paper, in a 22px band between 2px ink rules. Used to separate zones, as the 88px flank of the featured deal card, inverted at the top of nylon bands, and as the 26px stripe that slides into buttons on hover.
- **Hair stripe (light):** 135deg, 2px hair / 7px clear. Fills out-of-stock cells and "not tracked yet" filter rows. Text sitting on it gets a plate-colored backing so it stays legible.
- **Shop marks:** Partdex-made 48-unit square plates with two-letter stencil codes in display Archivo: DB is an ink plate with paper letters and an underline bar; VM is a white plate with a 3px ink border and four screw dots; GX is an ink plate with a hazard-striped corner. Monochrome, using the system's own tokens.

### Named Rules
**The Two Stripes Rule.** Heavy hazard stripes mark the edge of a zone. Hair stripes mark something you cannot buy. Never swap them.

## Components

### Buttons
Ink plates that feel bolted on.
- **Shape:** 4px radius, 2px ink border, four screw dots, 52px tall, padding 22px left and 40px right (room for the hazard flank).
- **Primary:** ink fill, paper text and paper screw dots, control type (Archivo 800, width 75%, uppercase), trailing square-capped SVG arrow.
- **Secondary:** plate fill, ink text and ink screw dots. Used for "ALL 11 SSDS"-style section links.
- **Hover:** a 26px 135deg stripe in currentColor slides in from the right edge (180ms, cubic-bezier(.22,1,.36,1)).
- **Active:** moves down 1px (160ms).
- **Focus:** 3px ink outline, 3px offset.

### Zip-Tie Tag (signature)
The lowest in-stock price, and nothing else.
- **Sizes:** 30px (tables, lists), 42px (featured deal card), 64px (Product page lowest price).
- **Color:** tag fill, on-tag text, Martian Mono 700 tabular.
- **Motion:** swings once on appear (rotate -12deg to 4deg to -1.5deg to 0, 600ms, cubic-bezier(.22,1,.36,1)), staggered 70ms per table row from 300ms; swings again on row hover. Both are disabled under prefers-reduced-motion.
- **Speech:** carries hidden text ", lowest in-stock price".

### Label Plates / Containers
- **Corner Style:** 4px.
- **Background:** plate, with ink border and screw dots.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Internal Padding:** 22-30px; inner sections split by a 2px dashed ink rule.
- **Manifest plate:** an uppercase Martian Mono definition list (muted terms ending in a colon, 600-weight values), used for the Home tracking summary and the Product spec plate.

### Comparison Board (table)
- 2px ink border, 4px radius, plate fill, horizontal scroll inside a focusable region.
- Header row on gray with label type and a 2px ink bottom rule; body rows separated by 1px ink rules; prices right-aligned.
- Shop headers carry the shop mark at 30px.
- Cells: tag (lowest in stock), plain price, out of stock (hair-stripe cell plus a plate-backed label with the struck price in muted and "OUT OF STOCK"), or "NOT LISTED" in muted label type.
- Row hover fills gray (160ms).

### Price Change
- A drawn SVG triangle (down or up) or a flat bar, plus a peso amount and signed percent: "₱500 (−3.2%)", "No change". Martian Mono 600, 13px.
- Ink only; direction is carried by shape and sign, never color.
- Spoken label: "Price down 500 pesos, 3.2 percent".

### Inputs / Fields
- **Search field:** a label plate 64-70px tall, square-capped SVG magnifier, Martian Mono 17px input, muted placeholder of real model numbers. On Home the primary button sits inside the plate. Esc clears.
- **Focus:** the whole plate takes the 3px ink outline (focus-within); the input itself has none.
- **Checkboxes:** 20px with ink accent color, in 44px rows.

### Chips
- Plate fill, 2px ink border, 3px radius, 32px tall, Martian Mono 600 12px. Hover fills gray. Used for "TRY" example searches.

### Navigation
- **Header:** plate-colored bar with a 2px ink bottom rule; logo, quoted nav, and the "LIGHTS" ON/OFF control pushed right.
- **Links:** control type at 17px, 44px tall, 3px radius; hover gray; current page ink fill with paper text.
- **Segmented control (LIGHTS, SORT):** 2px ink border, 4px radius, 44px buttons in uppercase label mono; pressed state ink fill; segments split by 2px ink rules.
- **Footer:** nylon band with plain-language disclaimer and label-type quoted links, underline on hover.
- **Breadcrumb:** label type, slash separators, current item muted.

### Logo
- The word PARTDEX in display type inside a label plate, with quotes, and an orange zip-tie tag on a thin ink string hanging off the top-right corner. 46px tall in the header.

### Price History Chart
- Inside a plate. All lines are ink; shops are told apart by line style: solid 3px, dashed (9 6) 2px, dotted (1 6) 2px, round caps, with a matching legend.
- Gridlines 1px dashed hair; baseline 2px ink.
- Hover: a 2px ink crosshair, 10px ink markers ringed in plate, and a plate tooltip listing each shop's price.
- Beneath: a dashed-rule strip of 30-day low, high and last-week figures, and a "Show price changes as a table" disclosure with a real table.

## Do's and Don'ts

### Do:
- **Do** put exactly one zip-tie tag on each part: its lowest in-stock price, tag fill with on-tag text.
- **Do** build containers as label plates: 2px ink border, 4px radius, four screw dots.
- **Do** quote page names, section names, nav items and toggle states with the `Quoted` component, in display Archivo at width 62%, weight 900, uppercase.
- **Do** set every price, model number, label and timestamp in Martian Mono at width 87.5%, with tabular figures for prices.
- **Do** show price change as a drawn triangle plus a signed amount and percent, with a spoken aria-label.
- **Do** separate major zones with the 22px heavy hazard band, and mark out-of-stock or untracked items with the hair stripe plus a text label.
- **Do** print when each price was checked, near the data.
- **Do** distinguish chart series by line style (solid 3px, dashed, dotted), all in ink.
- **Do** draw shop marks as Partdex-made monochrome plates with two-letter codes.
- **Do** gate the tag swing and bar growth behind prefers-reduced-motion: no-preference.

### Don't:
- **Don't** use orange for buttons, links, focus, hover, charts, icons, text or decoration.
- **Don't** change the tag color in "LIGHTS OFF".
- **Don't** use box-shadows, glows, gradient fills or blur for depth.
- **Don't** use pill-shaped controls or radii above 4px on controls and plates.
- **Don't** recolor, redraw or crop the shops' real logos (shown since Dec 4, 2026 on a white sticker, credited to their owners), and don't borrow their brand colors for anything else.
- **Don't** color-code chart lines or price changes; color alone never carries meaning.
- **Don't** use red, or the heavy hazard stripe, for out of stock.
- **Don't** use text glyph arrows or emoji; icons are inline SVG with square caps.
- **Don't** put quotes around prices, model numbers, body copy or data.
- **Don't** say "Best deal"; the tag means "Lowest price".
