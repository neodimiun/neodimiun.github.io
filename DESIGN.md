---
version: alpha
name: José A. Fernández Abreu, pages and artifacts
description: One reading column, big loose serif text, quiet neutrals and one teal accent.
omitted:
  - section: motion
    reason: No motion rules yet.
  - section: components
    reason: No component kit yet; pages are prose, figures and tables.
---

# DESIGN.md

## Overview

**Scope:** new pages and Claude artifacts made for José A. Fernández Abreu (materials & process engineer) follow this file. joseqc.com adopts what fits its current look; its own system (`site/shell/tokens.css`) stays.

Distilled from ten sites by people who show technical work well. Screenshots (`design/shots/`, `design/contact-sheet.jpg`) and raw numbers (`design/measurements.json`) are on the `design-md` branch only, since main is served publicly (Playwright `getComputedStyle`, 1440×900 and 390×844, light scheme).

### Five principles

1. **One reading column.** Six of ten set prose in a single column of 46–79ch at 1440 (others: Wattenberger 42ch, Matuschak 32ch panels, Gwern 90ch; Rauno has no prose column). Everything else hangs off that column.
2. **Big, loose body text.** Nine of ten set body at 16–22px (median ≈18.7px) with line-height 1.5–1.65; only Bret Victor's dense list goes down to 13px.
3. **Quiet neutrals, one loud colour.** Backgrounds are white, off-white (#F8F8F8, #FDFDFC, #FFF3F1) or deep navy (#0F172A, #10183A). Eight then commit to a single saturated accent (blue, yellow, violet, teal); two (gwern.net, emilkowal.ski) use none.
4. **Space, not boxes, separates.** Where measured, section gaps are 96–173px; few rules or cards. Headings stay modest: h1 is 1.5–3× body (median ≈1.8×) outside display heroes.
5. **The work is the hero.** First screen = name + one line + the work itself (a live figure, a list of projects). No stock imagery, no feature grids.

## Colors

Tokens are the defaults; the ranges below are the room to move. Light is the default theme (`primary` points to its accent). The accent is the deep teal joseqc.com already uses (`--di`, `--di-dk`).

```yaml
colors:
  primary: "{colors.light.primary}"
  light:
    surface: "#FAFAF8"
    on-surface: "#1F2328"
    on-surface-variant: "#5F6368"
    primary: "#006E5A"
  dark:
    surface: "#0F141C"
    on-surface: "#DDE2E8"
    on-surface-variant: "#94A3B8"
    primary: "#52D6B6"
```

- Neutrals (light): background `#FAFAF8`–`#FFFFFF`; text `#1F2328`–`#2A2A28`; secondary text `#5F6368`–`#666660` (≥4.5:1).
- Neutrals (dark): background `#0F141C`–`#121826` (navy-black, not pure #000); text `#DDE2E8`; secondary `#94A3B8`.
- **One accent**, saturated (chroma well above the neutrals), used for links, the active state and the single highlighted series in a chart. Check ≥4.5:1 against both backgrounds; lighten it in dark mode rather than reusing the light value. The defaults give 5.9:1 (light) and 10.3:1 (dark).
- Data colours follow the `dataviz` skill palette; the accent marks the series that matters, the rest stay grey.
- Both themes via `prefers-color-scheme` plus a `data-theme` override.

## Typography

Defaults are José's own faces, so new pages relate to joseqc.com: Newsreader for text, Archivo for headings, IBM Plex Mono for labels and numbers. Labels are uppercase.

```yaml
typography:
  h1:
    fontFamily: Archivo
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.15
  h2:
    fontFamily: Archivo
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: Newsreader
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: Newsreader
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: Newsreader
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.08em
```

- Pairing: one humanist or grotesque sans for body (Plex Sans, Inter, Source Sans class) **or** one text serif (Source Serif class); a second family only for headings or code. Max two families + one mono.
- Body: 18px desktop (range 17–20), 16–18px mobile; line-height 1.55–1.65; weight 400.
- Scale ≈1.25: 14 / 18 / 22 / 28 / 36px. h1 32–40px, weight 600–700; h2 22–28px; labels 12–14px uppercase with +0.05–0.1em tracking.
- At most 3 body text sizes per page.
- Numbers: `font-variant-numeric: tabular-nums` in tables and data.
- Links: underline or accent colour, never both removed.

## Layout

Spacing tokens sit on the 8px base; `sm` is phones, `lg` is desktop.

```yaml
spacing:
  base: 8px
  figure-margin: 40px
  sm:
    gutter: 16px
    section-gap: 64px
  lg:
    section-gap: 96px
```

- Prose column: `max-width: 62–72ch` (≈620–720px at 18–19px). Figures, tables and plots may break out to 900–1100px; never full-bleed text.
- Gutters: 16–24px on phones (7 of 10 measure 15–24px at 390); at 1440 centre the column (≈350–400px each side) or left-anchor it at 120–250px with a sidebar.
- One sidebar at most (nav or table of contents), only ≥1024px. Collapse to a single column below that.
- First screen: name/title, one sentence of what it is, then content. No hero over 60vh unless the hero *is* an interactive figure.
- Base unit 8px. Paragraph gap = 1 line (≈1em–1.5em). Heading → text: 0.5–0.75em.
- Section rhythm: 80–128px between major sections on desktop, 56–80px on mobile.
- Figures get 32–48px above and below; captions 14px, secondary colour, max 60ch.

## Shapes

Corners stay nearly square: `sm` for inline code and tags, `md` for code blocks and images.

```yaml
rounded:
  sm: 2px
  md: 4px
```

## Voice & Content Strategy

- Short sentences, active voice, everyday words.
- First person where José did the work ("I measured…").
- No claim beyond what's true.
- Label every figure simulated or real; date real data.
- Units with a thin space (`20 °C`, `3.2 MPa`).

## Do's and Don'ts

- **Do** let one real figure (a micrograph, a phase diagram, a process plot) carry the first screen; label it simulated or real, and date real data.
- **Do** keep the accent to under ~5% of the page area.
- **Do** test at 390px: no horizontal scroll, gutters 16–24px.
- **Don't** add cards, shadows and borders to separate sections — use space.
- **Don't** set body text under 16px or columns wider than 80ch.
- **Don't** copy a reference's signature (Wattenberger's gradient display type, Rauno's yellow disc, Matuschak's violet-on-pink, Victor's engraved illustrations).

## Ten references

**[ciechanow.ski](https://ciechanow.ski)** — IBM Plex Sans 19.2/30.72px (1.6); h1 Inter 38.4px/600; column 704px = 61ch; bg #F8F8F8, text #444; accent #2052BB; gutters 368px | 19px.
- Header band is the only coloured area (#2052BB); content below is grey-on-off-white.
- Text sits in a 704px column; interactive figures break into full-width black bands.
- h1 is only 2× body, so the figures, not the title, dominate.

**[worrydream.com](https://worrydream.com)** — Avenir 13/15.6px; h1 19px/400; column 564px = 78ch; bg #10183A, text #AACCEE; accents #FFFF00, white; gutters 438px | 30px.
- Dark navy with three text tones: muted blue prose, white titles, yellow for highlighted work.
- Year column (≈40px) + title list = a dense, scannable CV in one screen.
- Small type is offset by generous line gaps and large illustrations in the margins.

**[wattenberger.com](https://wattenberger.com)** — Parclo serif intro 28.8/39.6px, root 20px; column 806px = 42ch; bg #FFF, text #0F2B3D; accents #1D4ED8, #38BDF8; gutters 245px | 12px; section gap 173px (80px mobile).
- One oversized display name then a short 42ch intro paragraph.
- Dark teal-black text instead of #000; accent blues appear only in a gradient and a badge.
- Very large section gaps (173px) let each block breathe.

**[joshwcomeau.com](https://www.joshwcomeau.com)** — Wotfard 18/27px (1.5); h1 32px/700; column 555px = 46ch; text #0A0C10; accents #4242FA, magenta labels; gutters 231px | 44px; h2 gap 96px.
- Two-column home: 555px content + right rail of tags and popular posts.
- Section labels are small uppercase, tracked, in the accent.
- Consistent 96px between sections.

**[samwho.dev](https://samwho.dev)** — Seravek 18.67/28px (1.5); h1/h2 Iowan Old Style 32px/700; column 748px = 79ch; text oklch(0.216 …); accent #66EAE9; gutters 346px | 16px.
- Sans body + serif headings: a clean two-family pairing.
- Centred, symmetric composition; colour lives in one illustrated logo.
- Near-black warm text, not #000.

**[gwern.net](https://gwern.net)** — Source Serif 4 20/32px (1.6); h1 30px/700; column 895px = 90ch; bg #FFF, text #000; no chromatic accent; gutters 273px | 16px.
- Monochrome: hierarchy comes only from size, small caps and underlines.
- Justified, hyphenated serif at 20px reads like a book page.
- Shows that a wide 90ch measure needs 1.6 line-height to stay readable.

**[andymatuschak.org](https://andymatuschak.org)** — Alegreya Sans 22/32px; h1 Spartan MB 47px/800; panel 375px = 32ch; bg #FFF3F1, text/accent #3B0AFF; gutters 42px | 16px.
- Horizontal panels, each a narrow 32ch column, separated by thin warm rules.
- Text *is* the accent: one violet on a pale pink ground.
- Heavy geometric h1 vs light humanist body gives strong contrast with one hue.

**[rauno.me](https://rauno.me)** — custom grotesque, root 16px, hero ≈85px/500; bg #EDEDED around white cards; accent #FFFF02; card gutter 191px | 15px (from screenshot; carousel transforms break DOM boxes).
- A single huge sentence replaces a heading + bio.
- One flat saturated shape is the only colour on the page.
- Content as a horizontal strip of equal cards; minimal chrome.

**[brittanychiang.com](https://brittanychiang.com)** — Inter 16/26px (1.63); h1 48px/700, h2 20px/500; column 607px = 61ch; bg #0F172A, text #94A3B8; accent #5EEAD4; nav starts at 128px, text column at 705px | 24px.
- Split layout: sticky identity/nav on the left, scrolling 607px column on the right.
- Slate text with white for emphasis; teal only on tech tags.
- Date labels in a narrow left column, 12px uppercase.

**[emilkowal.ski](https://emilkowal.ski)** — sans 16/26.4px (1.65); column 644px = 64ch; bg #FDFDFC, text #63635E, titles #21201C; no chromatic accent; gutters 398px | 24px.
- Headings are body size; hierarchy is only text colour (#21201C vs #63635E) and space.
- ≈130px gaps between sections, ≈24px between list items (from screenshot).
- Proof that a page can work with zero decoration.
