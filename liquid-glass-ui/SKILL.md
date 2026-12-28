---
name: liquid-glass-ui
description: Design system and build guide for premium Apple-style "liquid glass" web UIs (themeable glassmorphism with a monochrome reference theme and a single brand accent, floating dock navigation, liquid spring motion, shimmer skeletons, AI loading states, SVG and Recharts charts). Use when building or redesigning any web UI, dashboard, admin console, AI chat surface or landing page in any project, or when asked for a professional, modern, glass, iOS-26 or Apple-like look.
---

# Liquid Glass UI

A complete, project-agnostic recipe for a calm, premium, Apple-iOS-26-style interface:
frosted glass over a soft light canvas, a floating dark dock, spring ("liquid") motion,
neutral surfaces with one brand accent, and colour otherwise used only for state.

> **Colours are a theme, not part of the system.** Every colour value in this skill
> (black `#121214`, the greys, the canvas, the status colours) is the **reference
> theme**: the monochrome black/grey/white palette shipped on Sales Coach AI. Treat it
> as an example. For each project, replace the theme block with the client's brand
> (section 2a); the structure, glass recipes, motion and patterns stay the same. All
> colours live in one `:root` block in `foundation.css`, and every rule reads them
> through tokens, so re-theming never touches component CSS.

Proven in production on a multi-role analytics app (admin console, dashboards, detail
pages, AI chat, public landing page). Everything here is framework-light: plain CSS
custom properties + React function components. It ports to Vue/Svelte/plain HTML by
keeping the CSS and translating the JSX.

Files in this skill:

- `SKILL.md` (this file): principles, tokens, rules, every pattern and its exact numbers.
- `references/foundation.css`: drop-in stylesheet with tokens, canvas, glass primitives, dock,
  buttons, inputs, select, modal, drawer, toggle, tables, skeletons, loaders, chart
  styles, keyframes, responsive and reduced-motion rules. Copy it as `styles/glass.css`.
- `references/patterns.md`: React implementations (GlassCanvas, Dock with gliding lens,
  GlassSelect, rings, donut, SVG line chart, peak bars, Recharts theme and tooltip,
  count-up, typewriter, scroll reveal, AI loading, thinking steps, page skeleton).
- `references/scenes.md`: processing and showcase motion for AI products: stage bar,
  document → output processing scene, focus + filmstrip build/review scene, live agent
  pipeline (connectors, parallel fan-out, ring, activity log), agent thought panel,
  liquid-fill brand loader, looping landing pipeline card with CSS wireframe slides, tilt
  mockup with floating chips, agent chain, numbered steps, hairline bento with intro sweep,
  drifting orbs + grain, isometric stack logo, hint nudge, and an icon vocabulary.

**Workflow for a new project**

1. Copy `references/foundation.css` into the project and import it after any reset.
   Set its THEME block to the client's brand (section 2a), or keep the reference
   monochrome theme if the brand is neutral or undecided.
2. Mount `<GlassCanvas />` once behind the app and wrap the app root in `.theme-glass`.
3. Build the shell: floating `Dock` (left on desktop, bottom bar under 768px) and a
   fluid `.page` container offset by `--dock-space`.
4. Build pages from primitives (`.g-card`, `.g-pill`, `.g-chip`, `.g-segment`,
   `.g-status`, `.g-tag`, `.btn-*`, `GlassSelect`) and the page anatomy in section 7.
5. Every async view ships with skeleton, empty, error and (if relevant) access-denied states.
6. Add motion last, from the catalogue in section 9 only, and check reduced motion.
7. Run the review checklist (section 16) before calling a screen done.

If the project already has a palette (navy/blue etc.), do not rewrite every page at once:
remap the legacy tokens to the glass theme inside `.theme-glass` (section 15) and migrate
page by page, shell + highest-traffic pages first, then get the user's review.

---

## 1. Design principles

1. **Neutral first, one accent.** Surfaces and text are neutral (greys). The brand gets
   one dominant accent colour, used for primary actions, active/selected states, focus
   and the main data series. Hierarchy comes from ink weight, size, spacing and glass
   depth, not from many hues. (Reference theme: the accent is near-black, so the whole
   UI is monochrome.)
2. **Other colour means state.** Desaturated green / amber / red, only for
   healthy / caution / risk. Always paired with an icon or a text label (never colour alone).
3. **Glass needs something to refract.** A plain flat background makes blur invisible.
   Always lay a light canvas with soft light pools and faint contour lines behind glass.
4. **Depth by light, not borders.** Surfaces get a top inner highlight, a specular
   rim, and long soft negative-spread shadows. Hairlines are 7–12% ink, never grey hex.
5. **Motion feels like liquid.** Overshooting spring for things that move or scale,
   long glide ease for things that appear. Nothing linear except spinners and shimmer.
6. **Calm typography.** System font (SF Pro on Apple), tight negative tracking on
   large type, sentence case everywhere, tabular numbers.
7. **Floating, not docked.** Navigation and toolbars float with a gap from the edges
   (dock, bulk-action bar, top nav pill, popovers), like iOS.
8. **One orchestrated entrance per page,** never a pile of competing animations.

---

## 2. Colour tokens (reference theme: change per project)

All colours live as CSS custom properties in the THEME block of `foundation.css`.
Components and page CSS never hardcode a colour; they use tokens. **The values below
are the reference monochrome theme, kept as an example.** Swap them for the client's
brand using section 2a.

```css
/* Accent (reference: near-black, which makes the UI monochrome) */
--g-accent: #121214;  --g-accent-hi: #2a2a2f;  --g-accent-lo: #0c0c0e;  --g-on-accent: #fff;
--g-accent-soft: color-mix(…accent 45%, white);  --g-accent-tint: color-mix(…accent 10%, transparent);
--g-focus: var(--g-accent);   --g-data: var(--g-accent);

/* Neutral scale */
--g-black:  #000000;
--g-ink:    #121214;   /* primary text, primary buttons, active states, single-series charts */
--g-ink-2:  #3a3a40;   /* secondary text, body copy in cards */
--g-ink-3:  #6c6c73;   /* muted text, labels, subtitles */
--g-ink-4:  #9d9da4;   /* placeholders, axis labels, meta */
--g-ink-5:  #c9c9ce;   /* faint marks, separators like "/" in values */
--g-line:   rgba(18,18,20,.07);  /* hairlines, table rows */
--g-line-2: rgba(18,18,20,.12);  /* input borders, stronger dividers */
--g-fill-1: rgba(18,18,20,.04);  /* subtle tinted fill (tags, hover rows) */
--g-fill-2: rgba(18,18,20,.07);  /* tracks, segmented control bg, inactive buttons */
--g-canvas: #e8e8eb;             /* page background under the light pools */

/* Status: desaturated, state only */
--g-pos:  #2e7a4e;  --g-pos-soft:  rgba(46,122,78,.11);
--g-warn: #a4690f;  --g-warn-soft: rgba(164,105,15,.12);
--g-risk: #c03a2b;  --g-risk-soft: rgba(192,58,43,.10);

/* Optional categorical chart palette, validated for lightness, chroma,
   colour-vision deficiency and contrast. Fixed order, never cycled. */
--g-c1: #2563a8; --g-c2: #b97814; --g-c3: #7a4fb5;
--g-c4: #1e8a62; --g-c5: #c4452f; --g-c6: #1a8fad;
```

On dark glass (dock, dark hero cards, bulk bar) text is light (`--g-light-rgb`) at
stepped opacity: 1 active, .92 hover, .75 kicker, .62–.66 meta, .55–.56 idle labels.
Lighter status tints on dark: `--g-pos-on-dark` (`#6fd39a`), `--g-risk-on-dark`
(`#ffb4a9`); amber on dark `#f3c27a` / `#e8a33a` (reference values).

**Colour selection rules**

- Text: `--g-ink` for titles and values, `--g-ink-2` for body, `--g-ink-3` for
  labels/subtitles, `--g-ink-4` for meta and axes. Never go lighter than ink-4 for text.
- Status soft backgrounds pair with the solid status colour as text: `.g-status.is-risk`
  = risk text on risk-soft background. No borders on status pills.
- A 3px status edge (left rule, rounded 0 3px 3px 0, inset 18px top/bottom) marks a
  toned KPI tile or a blocked/at-risk row. Use it sparingly.
- Priority scales (urgent / high / medium / low) map to risk-soft / warn-soft /
  fill-2 / fill-1, all as 999px pills, 0.72rem, weight 600.
- Avatars by role or rank use `--g-avatar-dark` (light text), `--g-avatar-mid` (light
  text) and `--g-avatar-light` (ink text, 1px line inset). Reference values are grey
  gradients; for a brand they can be accent-dark / accent-mid / white.
- The accent goes on: primary buttons, active tab/segment/toggle, selected rows and
  options, user chat bubbles, send button, progress fills, spinners, focus rings, the
  main data series. Everything else stays neutral. If the accent is everywhere, it stops
  meaning "this is the action".

### 2a. Theming a new brand

Only the THEME block changes. Steps:

1. **Accent.** Set `--g-accent` to the brand's dominant colour. Derive `--g-accent-hi`
   (about 8–10% lighter) and `--g-accent-lo` (about 8–10% darker) for the fill gradient,
   and the hover pair a step lighter. Set `--g-on-accent` to white or ink, whichever
   gives at least 4.5:1 contrast on the accent (bright yellows/limes need ink).
2. **Neutrals.** Keep them grey. Optionally tint them slightly toward the brand hue
   (cool blue-grey for a blue brand, warm grey for orange/brown), keeping the same
   lightness steps. Text stays near-black, never brand-coloured.
3. **Canvas.** Keep it light. A very pale brand tint for `--g-canvas` and `--g-pool-rgb`
   is fine; the contour lines and white light pools stay.
4. **Dark glass.** Near-black works for every brand. A very deep brand shade
   (e.g. deep green `#0b1f17`) for `--g-dark-*` makes the dock feel on-brand.
5. **Status vs brand clash.** If the accent is green, red or amber, it must not be
   confused with state: shift the clashing status colour (green brand → status
   positive becomes teal `#1f7a7a` or blue `#2563a8`; red brand → risk becomes a deeper
   crimson and is always paired with an icon), and keep status pills icon + label.
6. **Charts.** `--g-data` follows the accent, so single-series charts are on-brand.
   Multi-series steps from the accent through greys; use the categorical palette only
   when categories need distinct hues, and re-validate it against the new accent.
7. **Check.** Body text on glass ≥ 4.5:1, accent buttons ≥ 4.5:1, focus ring visible on
   both light glass and the dark dock.

Example: a green brand.

```css
:root {
  --g-accent: #1f7a4d;
  --g-accent-hi: #2a8f5c;   --g-accent-lo: #17603c;
  --g-accent-hover-hi: #33a06a;  --g-accent-hover-lo: #1b6c44;
  --g-on-accent: #ffffff;
  --g-canvas: #e6ebe8;
  --g-pool-rgb: 160, 190, 172;
  --g-dark-rgb: 10, 26, 19;  --g-dark-top-rgb: 18, 40, 30;  --g-dark-bottom-rgb: 7, 18, 13;
  --g-avatar-dark: linear-gradient(160deg, #2a8f5c, #0f3f28);
  /* Brand is green, so "healthy" moves to teal to stay distinct */
  --g-pos: #1f7a7a;  --g-pos-soft: rgba(31, 122, 122, 0.11);  --g-pos-on-dark: #7fd6d6;
}
```

Multiple brands or dark mode: put each theme block in a class (`.theme-acme { … }`,
`[data-theme="dark"] { … }`) on the app root instead of `:root`.

---

## 3. Glass recipes, radii, shadows, easing

```css
--g-blur:          blur(22px) saturate(165%);
--g-surface:       linear-gradient(180deg, rgba(255,255,255,.78) 0%, rgba(255,255,255,.56) 100%);
--g-surface-solid: rgba(255,255,255,.86);   /* tooltips */
--g-rim:           linear-gradient(145deg, #fff 0%, rgba(255,255,255,.15) 32%, rgba(255,255,255,0) 58%, rgba(255,255,255,.7) 100%);
--g-shadow:        inset 0 1px 0 rgba(255,255,255,.9), 0 1px 1px rgba(18,18,20,.03), 0 12px 32px -16px rgba(18,18,20,.2);
--g-shadow-lift:   inset 0 1px 0 #fff, 0 2px 4px rgba(18,18,20,.04), 0 22px 44px -18px rgba(18,18,20,.28);
--g-dark:          rgba(14,14,16,.9);       /* dark glass base */

--g-r-ctl:  999px;  /* buttons, pills, search, segmented controls */
--g-r-tile: 20px;   /* KPI tiles, quick links */
--g-r-card: 24px;   /* cards */
--g-r-hero: 30px;   /* hero cards, dock, drawers, popup windows */
/* inner rows / list items 14px, inputs and selects 12–14px, chips 10–12px, menu items 10–14px */

--ease-liquid: cubic-bezier(.32, 1.32, .42, 1);  /* spring with overshoot: hover lift, press, toggles, pops */
--ease-glide:  cubic-bezier(.22, 1, .36, 1);     /* long soft decel: entrances, draws, sheets, progress */
```

**Light glass card** = `--g-surface` + `backdrop-filter: var(--g-blur)` + `1px solid
rgba(255,255,255,.6)` border + `--g-shadow` + a **specular rim** pseudo-element:

```css
.g-card::before {
  content: ''; position: absolute; inset: -1px; border-radius: inherit; padding: 1px;
  background: var(--g-rim);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  pointer-events: none;
}
```

**Dark glass card** (one hero per page, e.g. "top risk", "next best action"):
`radial-gradient(90% 120% at 100% 0%, rgba(255,255,255,.13), transparent 55%)` over
`linear-gradient(180deg, rgba(26,26,30,.94), rgba(10,10,12,.96))`, white text, rim
`linear-gradient(145deg, rgba(255,255,255,.35), transparent 40% 70%, rgba(255,255,255,.12))`,
shadow `inset 0 1px 0 rgba(255,255,255,.16), 0 2px 6px rgba(0,0,0,.12), 0 26px 48px -22px rgba(0,0,0,.6)`.
Add a huge faint outline icon in the corner (132px, `stroke-width:1`, white 7–8% opacity,
`right:-10px; bottom:-18px`) as a watermark.

**Floating overlays** (menus, dropdowns, popovers, select lists) are more opaque and
more blurred: `rgba(252,252,253,.9–.95)` + `blur(30–36px) saturate(180%)` + `1px solid
rgba(255,255,255,.85–.9)` + `inset 0 1px 0 #fff, 0 0 0 1px rgba(18,18,20,.06), 0 24px 48px -18px rgba(0,0,0,.35)`.
Radius 16–22px, 6–8px inner padding, items radius 10–14px.

**Sheets** (modals, drawers, popup windows): `rgba(248–250,…,.86–.9)` + `blur(40px) saturate(180%)`,
radius 28–30px, shadow `inset 0 1px 0 #fff, 0 40px 80px -24px rgba(0,0,0,.4)`.
Overlay behind: `rgba(18,18,20,.28)` + `blur(6px) saturate(120%)`, fades in 0.25s.
Drawers float: `margin: 12px; height: calc(100vh - 24px); border-radius: 30px`.

**Large reading surfaces** (chat transcript, long tables) use the translucent surface
**without** blur so the canvas contours stay visible instead of smearing.

**Gradient rule.** `linear-gradient`/`radial-gradient` appear only in the shared glass
layer (surfaces, rims, sheen, canvas pools, dark buttons, avatar fills). Pages and
components never invent their own. Exception: SVG fills on data marks (area fade,
ring arcs).

---

## 4. The canvas (why the glass reads as glass)

A fixed, `z-index:-1`, `pointer-events:none` layer behind everything:

- Background `--g-canvas` (#e8e8eb).
- Three blurred light pools (`filter: blur(60px)`, radial gradients):
  A: 60vw white .95 at top-left; B: 46vw grey `rgba(170,170,178,.45)` at right;
  C: 50vw white .85 at bottom.
- An SVG of ~22 faint flowing contour curves (`viewBox 0 0 1600 800`,
  `preserveAspectRatio="xMidYMid slice"`), stroke `currentColor` (black) at
  opacity `0.035 + (i % 4) * 0.012`, 1px. Each path is a cubic + smooth curve whose
  amplitude grows with the index (see `GlassCanvas` in patterns.md).

Mount it once at the app root, including on login and landing pages.

---

## 5. Typography

- `--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` for all UI.
  `--font-mono` only for raw IDs and codes. Numbers stay in sans with
  `font-variant-numeric: tabular-nums` (KPIs, tables, axes, badges, timestamps).
- Sentence case for every label, heading, button and table header. **No all-caps
  eyebrows, no letter-spaced uppercase labels**: they read as dated. Override legacy
  `text-transform: uppercase` to `none` and `letter-spacing` to `0`.
- Scale (size / weight / tracking / line-height):

| Role | Size | Weight | Tracking | LH |
|---|---|---|---|---|
| Landing display | `clamp(2.8rem, 5.6vw, 5rem)` | 750 | -0.05em | 1.02, `text-wrap: balance`, max 13ch |
| Landing section h2 | `clamp(1.9rem, 3.2vw, 2.75rem)` | 720 | -0.04em | 1.08 |
| Hero metric title | 2.5rem | 700 | -0.045em | 1.05 |
| Page title | 2.15rem (1.7rem mobile) | 700 | -0.04em | 1.1 |
| KPI value | 2.1rem (unit 1.1rem ink-3 600) | 700 | -0.04em | 1 |
| Ring centre number | 46px (donut 38px) | 700 | -0.04em | |
| Dark card headline | 1.45rem | 650 | -0.025em | |
| Modal title | 1.2rem | 650 | -0.02em | |
| Card title | 1.05rem | 650 | -0.02em | |
| Body | 0.86–0.95rem | 400–500 | 0 | 1.55–1.6 |
| Card subtitle / label | 0.8–0.84rem | 500 | 0 | ink-3 |
| Meta, axes, captions | 0.7–0.78rem | 400–500 | 0 | ink-4 |

- Page subtitles max 54–78ch; lede paragraphs max 50ch.
- Weight 650 is the workhorse for headings; 700 for big numbers and page titles.
- No emoji anywhere (labels, toasts, headings, empty states). Use one outline SVG icon set
  per product: Feather via `react-icons/fi` or its superset Lucide via `lucide-react`
  (2px strokes, 15–20px; 32–40px rounded tiles when an icon carries state).
- No exclamation marks in system copy. Empty states are plain sentences ("No activity in the last 7 days.").

---

## 6. Primitives (class names from foundation.css)

| Class | What it is | Key numbers |
|---|---|---|
| `.g-card` | Light glass card with rim | radius 24, padding 22px 24px |
| `.g-card-dark` | Dark glass hero card | combine with `.g-card` |
| `.g-pill` | Glass capsule (date, status, filter chips, header buttons) | h40, pad 0 16, 0.84rem 500, icon ink-3 |
| `.g-pill-btn` | Interactive pill | hover `translateY(-1px)` + bigger shadow, active `scale(.97)` |
| `.g-pill-sm` | Small pill | h30, 0.76rem |
| `.g-chip` | Icon tile in KPI/list headers | 34×34, radius 11, white→white/60 gradient, line inset |
| `.g-icon-btn` | Round icon button | 32×32, hover goes ink with white icon and `translateX(2px)` |
| `.g-tag` | Neutral metadata tag | pad 3 10, 0.74rem, fill-1 bg + line inset |
| `.g-status.is-pos/warn/risk` | State pill | pad 5 12, 0.86rem 600, soft bg |
| `.g-dot` | 7px state dot before text | |
| `.g-segment` | iOS segmented control | track fill-2 with inner shadow, active = white pill with shadow |
| `.btn-primary` | Accent glass button | `--g-accent-fill` (accent gradient), `--g-on-accent` text, inner highlight, hover lighter + lift |
| `.btn-secondary` | Light glass button | surface + blur + line-2 inset, hover white + lift |
| `.btn-ghost` | Text button | hover white .85 bg + line inset |
| `.btn-danger` | Risk-filled button | only for destructive confirmation |
| `.toggle` | iOS switch | 46×28 track, 24px knob that stretches to 28px while pressed |
| `.input` | Text field | radius 14, line-2 border, white .7 bg; focus ink border + `0 0 0 4px rgba(18,18,20,.08)` ring |
| `.g-search` | Search capsule | h48, radius 999, glass surface, focus ring |
| `GlassSelect` | Native-select replacement | trigger radius 12, portal popover, keyboard + typeahead |

All buttons are 999px capsules. Every interactive element has a `:focus-visible`
outline (`2px solid var(--g-ink)`, offset 2–3px; white on dark glass).

Never ship a native `<select>`: it cannot be styled consistently and its menu breaks
the glass. Use `GlassSelect` (same `<option>` children and `onChange({target:{value}})`
contract, so it's a tag swap).

---

## 7. Layout and shell

**Floating dock** (replaces the classic sidebar):

- `position: fixed; top/bottom/left: 16px; width: 88px; border-radius: 30px; z-index: 100`.
- Dark glass: `rgba(14,14,16,.9)` + `blur(24px) saturate(140%)` + a top radial sheen
  `radial-gradient(120% 40% at 50% 0%, rgba(255,255,255,.10), transparent 70%)`.
  Shadow `inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.06), 0 2px 6px rgba(0,0,0,.18), 0 28px 56px -20px rgba(0,0,0,.55)`.
- **Put the backdrop-filter on `::before`, not the dock.** A `backdrop-filter` on an
  element makes it the containing block for `position: fixed` descendants, which
  traps overlays (notification drawer, menus) inside the dock.
- Top: 50px round brand mark (shadow `0 8px 18px -6px rgba(0,0,0,.7)`, hover `scale(1.06)`).
- Nav items stacked: icon (20px) above a tiny label (0.68rem, 500). Idle `rgba(255,255,255,.56)`,
  hover `.92` and icon `translateY(-2px) scale(1.08)` on liquid ease.
- **Active item = a raised glass "lens"** that glides between items
  (`transition: transform .6s var(--ease-liquid)`) and wobbles when it lands
  (`scale: 1 1 → .9 1.1 → 1.04 .96 → 1 1` over .42s). Position is measured from the
  DOM (`offsetLeft/Top/Width/Height`) so the same code works vertical and horizontal.
- Bottom (pushed with `margin-top: auto`): the primary AI/feature action as a brighter
  glass tile with a glowing icon (`drop-shadow(0 0 6px rgba(255,255,255,.45))`, rotates
  18° on hover), notification bell, avatar (38px, white→#d4d4d8 gradient, initials) that
  opens a dark glass menu to the right (`left: calc(100% + 22px)`, `g-pop` animation,
  closes on outside click, Escape and route change).
- Count badges: white pill, black text, `box-shadow: 0 0 0 2px #000` cut-out ring, cap at "99+".
- Behind the lower 58% of the dock: faint white contour lines ("silk") that drift
  `translateX(0 → -14%)` over 26s alternate.
- Under 768px the dock becomes a floating bottom bar: `left/right/bottom: 10px; height: 74px;
  border-radius: 28px; flex-direction: row`, nav scrolls horizontally, brand/silk hidden,
  content gets `padding-bottom: 104px`.

**Page container:** `margin-left: var(--dock-space)` where
`--dock-space = dock width + 2 × gap`; fluid width up to `max-width: 2200px`, centred,
padding `26px 30px 56px 4px`. Cards grow with the window; don't fix widths.

**Page anatomy (dashboards/admin):**

1. Header row (`align-items: flex-end; justify-content: space-between; wrap`): a small
   greeting/kicker with icon (0.82rem ink-3, e.g. "Good morning" with sun/moon by hour),
   page title 2.15rem, subtitle 0.95rem ink-3, and on the right glass pills (date,
   live status, refresh with spinning icon while loading, export).
2. Hero row: `grid-template-columns: minmax(0,1.55fr) minmax(320px,1fr); gap: 18px`.
   Left: big light card with a health ring + dimension bars. Right: dark hero card
   (top risk + call-to-action link) stacked over a compact chart card.
3. KPI row: `repeat(6, minmax(0,1fr))` gap 14 → 3 cols ≤1440px → 2 cols ≤768px. Each KPI
   is a clickable `.g-card` tile: chip + label + chevron, big value, foot line.
   Hover lift `translateY(-3px)` + `--g-shadow-lift`; chevron slides `translateX(3px)` and darkens.
4. Content rows: `minmax(0,1.75fr) minmax(300px,1fr)` and `repeat(3, minmax(0,1fr))`, gap 18.
5. Table card, then a quick-links row (`repeat(4,…)`, chip turns ink on hover, arrow slides 4px).

Card internals: header (title + subtitle left, legend/segment right, `margin-bottom: 16px`),
body, optional foot (`border-top: 1px solid var(--g-line)`, 0.8rem ink-3 with bold ink
numbers). Use `minmax(0, …)` in every grid track and `min-width: 0` on flex children so
long text truncates instead of blowing out the layout.

**Other floating chrome**

- Bulk-action bar (appears on selection): dark glass capsule centred over the content
  area (`left: calc(var(--dock-space) + (100vw - var(--dock-space)) / 2)`), bottom 24px,
  enters `translate(-50%, 24px) scale(.96) → none` on liquid ease.
- Floating AI button: 56px dark glass circle bottom-right; on hover it widens
  (`max-width 56 → 220px`) to reveal its label (label fades/slides in 0.05s later). A
  small sparkle twinkles (`scale 1 → 1.15`, 2.4s). Opens a glass popup window (500px wide,
  `min(740px, 100vh - 40px)` tall, radius 30, `ask-pop` from bottom-right).
- Landing nav: floating glass pill, `top: 16px`, centred, h60, transparent-ish (`.35`) that
  becomes more opaque with a shadow once scrolled (`.is-scrolled` after ~8px).

---

## 8. States (mandatory for every async view)

- **Loading:** a skeleton shaped like the final layout (same grid, same heights:
  hero 290, KPI 132, chart 340). Never `null`, never a centred spinner for a page.
  Shimmer = white band sweeping across a translucent block:
  `linear-gradient(100deg, rgba(255,255,255,.35) 20%, rgba(255,255,255,.75–.8) 40%, rgba(255,255,255,.35) 60%)`,
  `background-size: 220% 100%`, `animation: g-shimmer 1.6s linear infinite`
  (`background-position 120% → -120%`), `inset 0 0 0 1px rgba(255,255,255,.6)`.
- **Refreshing** (data already shown): keep content, spin the refresh icon (`.g-spin`, 0.9s linear) and disable the button.
- **Empty:** centred plain sentence, 0.86rem ink-3, optional icon; a "good" empty
  (nothing blocked) gets a green check icon.
- **Error:** centred column, risk-coloured icon, 1.05rem 600 title, short sentence, a
  Retry button. Copy pattern: "Unable to load X. Please try again."
- **Access denied:** prohibition icon in risk colour, title, and a sentence that says the
  attempt was recorded (if audited). Never a blank screen.
- **Role-based UI:** if a role cannot use something, don't render it at all (never hide with CSS).
- **Toasts / notices:** dark glass capsule with a 7px green dot, white 500 text.

---

## 9. Motion catalogue

Use these and only these. Durations: hover/press 0.2–0.45s, popovers 0.22–0.32s,
sheets 0.4–0.5s, entrances 0.6–0.8s, data draws 0.8–1.4s.

| Name | Keyframes / transition | Use |
|---|---|---|
| **Page surface** `ao-surface` | `opacity 0, translateY(14px) scale(.99), blur(8px) → none`, 0.7s glide, children staggered 0 / .06 / .12 / .18 / .24 / .3s | One entrance per page: sections rise out of frosted glass |
| **Hover lift** | `translateY(-3px)` + shadow-lift, 0.45s liquid; press `translateY(-1px) scale(.99)` | Cards, tiles, KPI, quick links |
| **Pill/button press** | hover `translateY(-1px)`, active `scale(.97)` (send button `.94`) | All buttons |
| **Arrow nudge** | icon `translateX(3–4px)`, link `gap 8 → 12px`, 0.35s liquid | Chevrons, "View all" links, back links |
| **Pop** `g-pop` | `opacity 0, scale(.92) translateY(6px) → none`, 0.32s liquid, `transform-origin` at the anchor corner | Menus, dropdowns, modals (0.4s), tooltips (0.2s glide), checkmarks |
| **Select open** `gsel-in` | `translateY(-4px) scale(.98) → none`, 0.22s glide | Select lists |
| **Sheet in** `g-sheet-in` | `translateX(60px) scale(.98), opacity 0 → none`, 0.5s liquid | Side drawers |
| **Popup** `ask-pop` | `translateY(18px) scale(.94) → none`, 0.45s liquid, origin bottom right | Floating chat window |
| **Overlay fade** | opacity, 0.25s ease | Modal/drawer backdrops |
| **Lens glide + settle** | transform 0.6s liquid; settle squash 0.42s glide | Active nav indicator |
| **Silk drift** | `translateX(0 → -14%)`, 26s ease-in-out infinite alternate | Dock background lines |
| **Bar grow** `ao-grow` | `scaleX(0 → 1)`, origin left, 1s glide, 0.35s delay | Horizontal progress/top-list/funnel bars |
| **Bar rise** `ao-rise` | `scaleY(0 → 1)`, origin bottom, 0.8–0.9s liquid, +0.04s per column | Column/histogram bars |
| **Line draw** `ao-draw` | `pathLength="1"`, `stroke-dasharray:1; stroke-dashoffset:1 → 0`, 1.3s glide, .25s delay | SVG lines |
| **Area fade** | opacity 0 → 1, 1s, .6s delay (after the line starts) | Area fills |
| **Ring sweep** | `stroke-dashoffset` transition 1.4s glide .2s; set value on next `requestAnimationFrame` so it animates from 0 | Score rings, gauges |
| **Value bubble** | fade in at 0.9s, after the bar has risen | Peak labels |
| **Chart swap** `cc-swap` | `opacity 0, translateY(4px) → none`, 0.35s glide (key the plot on view) | Switching chart type |
| **Message in** `chat-in` | `opacity 0, translateY(10px) → none`, 0.45s glide | Chat messages, steps, follow-up chips |
| **Breathe** | halo `scale .94 ↔ 1.08`, opacity .7 ↔ 1, 4.5s | Idle AI avatar on an empty chat |
| **Ping** `wl-ping` | ring `scale .5 → 1.6`, opacity .7 → 0, 2–2.4s ease-out infinite | "Live" dots |
| **Ring pulse** | box-shadow `0 0 0 0 rgba(18,18,20,.35) → 0 0 0 14px transparent`, 2.2s | Highlight a row the user deep-linked to |
| **Scroll reveal** | `[data-reveal]` `opacity 0, translateY(18px)` → `.is-in` via IntersectionObserver (threshold .18, rootMargin `0 0 -40px 0`), per-item `--d` delay steps of 80–110ms, unobserve after first reveal | Landing sections |
| **Count-up** | rAF over 1100ms, ease-out cubic `1 - (1-t)^3` | Hero numbers |
| **Typewriter** | +2 chars every 28ms | Demo AI text |
| **Scan** | translucent diagonal band sweeping a card, 1.2s linear | "Processing" in demos |
| **Flow pulse** | `stroke-dasharray: 6 26`, `stroke-dashoffset → -32`, 0.9s linear | Data flowing along wires |
| **Twinkle** | sparkle `scale 1 → 1.15`, opacity .7 → 1, 2.4s | AI button sparkle |
| **Drop** `sc-drop` | `translateY(-28px) rotate(r) → rotate(r)`, 700ms glide, staggered 120ms | Files/sheets arriving |
| **Scan band** `sc-scan` | accent-tinted band + 1px line travels top 4% → 92%, 2.4s | Reading / reviewing |
| **Read lines** `sc-read` | text bars flash accent in sequence (0.24s apart), 2.4s | Parsing |
| **Flow** `sc-flow` | fragments stretch `scaleX .55 → 1` and travel 260%, 2.2s | Extracting / sending |
| **Deal** `sc-deal` | ghost cards slide out behind the focus card to (--dx, --dy), 700ms | Assembling a set |
| **Grow** `sc-grow` | text bars `scaleX 0 → 1`, 900ms glide, staggered | Writing |
| **Shine** `sc-shine` | skewed white light crosses, 3.2s | Building / polishing |
| **Sweep** `sc-sweep` | 40% bar runs through a track, 1.6s | Indeterminate step |
| **Float / bob** `sc-float` | `translate 0 → -8px`, 4–7s, staggered delays | Floating chips, glass cards |
| **Heartbeat** `sc-beat` | polyline dashoffset 60 → 0, hold, → 60, 2.5s | "Live updates" |
| **Liquid fill** | SVG SMIL: gradients drift in a logo clipPath with turbulence | Brand loader |
| **Intro sweep** | underline lights card 1 → n once (350ms each), then hover-only | Feature grids |
| **Tilt** | rotateX/Y up to ±3° toward the pointer, 0.4s glide back | Hero mockups |
| **Hint nudge** | x 0 → -5 → 3 → -2 → 0, 3 iterations after 0.8s | Teaching a hidden control |

**Reduced motion is mandatory.** In `@media (prefers-reduced-motion: reduce)` turn off
every infinite/entrance animation (`animation: none !important`), set lines to
`stroke-dashoffset: 0`, remove the lens/ring transitions, show `[data-reveal]`
immediately; JS-driven sequences (count-up, typewriter, demo loops) jump to their final state.

---

## 10. Loaders and AI states

- **Spinner ring** (inline, buttons, per-step): 14–16px circle, `border: 2px solid var(--g-fill-2)`
  (or ink-5), `border-top-color: var(--g-ink)`, `animation: spin .8s linear infinite`.
  On a dark button use `currentColor` with `border-right-color: transparent`.
- **Icon spin:** apply `.g-spin` (0.9s linear) to the refresh icon itself.
- **Skeletons:** see States. Chips/suggestions get the same shimmer at their final size.
- **AI loading card:** glass row (white .55 bg, `1px solid rgba(255,255,255,.8)`, radius 18)
  with a 40px round icon tile (sparkle icon) that pulses (`scale 1 ↔ 1.06`, opacity .82 ↔ 1, 1.6s),
  a 0.9rem 700 title ("Preparing brief"), a 0.8rem ink-3 subtitle, and three 6px dots
  bouncing in sequence (`translateY(0 → -4px)`, opacity .35 → 1, 1.2s, delays 0 / .15 / .3s).
  `role="status" aria-live="polite"`.
- **Thinking steps** (multi-stage AI work): a 3px progress track (fill-2) with an ink fill
  whose width transitions 0.6s glide; under it a list of steps that each enter with
  `chat-in`. The active step shows the spinner ring and ink text; finished steps show a 16px
  ink circle with a white check that pops in; pending steps are ink-3.
- **Streaming cursor:** 2px × 1.05em ink bar, radius 1px, `blink 1s steps(2,start) infinite`.
- **Live/connected indicator:** 7px green dot with `0 0 0 3px var(--g-pos-soft)` halo, or the ping ring.

---

## 10b. Processing scenes and agent pipelines

Long AI work (upload → analyse → build → review, or multi-agent jobs) gets a scene, not a
spinner. Full code in `references/scenes.md`; the rules:

- **Real state only.** Map backend stage strings to step indices, keep the furthest
  stage in a ref (never go backwards), show friendly copy separate from the matching
  strings, parse "(2 of 5 parts done)" suffixes into a muted detail, always show elapsed
  `m:ss`. Fake timers are only for marketing loops.
- **One visual verb per stage**: drop (arrive), scan (read), flow (extract), grow (write),
  deal (assemble), shine (build), sweep (in progress), scan + warn ring (review/fix).
- **Stage bar** under every scene: one 4px segment per step (done solid accent, active
  sweeping accent bar, pending empty), current step line re-keyed to rise in, elapsed on
  the right, `aria-live` + `aria-current="step"`.
- **Filmstrips** are fixed windows (~7 items) that glide to the focus item and fade at
  the edges; never let progress UI grow with the data.
- **Agent pipelines**: vertical chain of agent cards (status icon tile, name, one-line
  job, status badge, progress bar, subtext) joined by dashed connectors coloured by the
  hand-off (live = pulsing accent); parallel agents in a labelled fan-out group; a
  completion ring "3/7 agents"; a dark mono activity log that auto-scrolls.
- **Thought panel** for agent reasoning: rows that stagger in and breathe at slightly
  different rates, current row highlighted, a heartbeat-line "Live updates" icon.
- **Brand loader** for full-page waits: the logo filling with liquid (SVG clipPath +
  feTurbulence displacement + drifting gradients + bubbles).
- **Landing pages** explain the flow with a looping pipeline card (step tiles + CSS
  wireframe mini-slides that "render" as steps complete + floating status chips), a
  pointer-tilt mockup, an agent chain, numbered steps on a rail and a hairline bento whose
  underline sweeps through every card once on first view.
- Status icons: queued clock, running spinner, done check-circle, waiting hourglass,
  failed x-circle, cancelled slash; icon tiles carry the state colour (scenes.md §15).

## 11. Charts and data visualisation

**Palette rule.** Charts are restrained: a single series is `--g-data` (the accent; ink in
the reference theme); multi-series and donut slices step from the accent through greys
`[data, ink-3, ink-5, ink-2, ink-4]`. Status series (blocked,
at risk, failed) take the status colour. If a chart truly needs hues, use `--g-c1…c6` in
fixed order and never cycle: beyond six categories, the rest are grey. Text in charts
stays ink (never series-coloured). Identity is always also carried by a legend and tooltip.

**Common anatomy**

- Grid: horizontal only, `stroke: var(--g-line)`, `stroke-dasharray: 2 5` (or `3 4`).
  No axis lines except a faint baseline; no tick marks.
- Axes: 11px, ink-4, tabular-nums; category labels 11.5px ink-2. The hovered x label goes ink 600.
- Compact number formatting on axes (`Intl.NumberFormat('en-US', { notation: 'compact' })`,
  `$` prefix for currency), full formatting in tooltips.
- Lines: 2px, round caps and joins; dots 4–4.5px white fill with a 2px series stroke;
  the active dot grows to 6px.
- Area: same line plus a vertical gradient of the series colour from 0.14–0.22 opacity to 0.
- Bars: radius 5px on the free end (`[5,5,0,0]` columns, `[0,5,5,0]` horizontal),
  `maxBarSize` 22 (horizontal) / 34 (column) / 40 (stacked), category gap 22–30%,
  value labels 11px 600 ink-3 above/right when ≤10 categories. Stacked segments get a
  1.5px white stroke between them; only the top segment is rounded.
- Donut: inner radius 62%, outer 92%, `paddingAngle 1.5`, `cornerRadius 4`, white 2px stroke,
  total in the centre (big 700 number + small "total" label), legend list beside it
  (key, name, value, % in tabular nums; rows highlight with fill-1 on hover). Offer the
  donut only for 2–8 non-negative categories.
- Hover: dashed crosshair (`stroke: ink` at .18 opacity, `3 3` dashes) or a
  `rgba(18,18,20,.04)` band cursor, plus a **glass tooltip**: `--g-surface-solid` + blur,
  radius 14, padding 10px 12px, 0.8rem, title 600, rows of `key · label · value`
  (value bold ink, tabular), pops in 0.2s. Flip it to the left of the cursor past 70% width.
- Legend: 9px round (or 3px-radius square) keys, 0.78–0.8rem ink-2, gap 16px.
- Chart type switcher (when data allows several views): a small segmented control of
  15px icon buttons (bar, column, line, area, donut, stacked, grouped) with
  `role="radiogroup"`; the plot is keyed on the view so it replays `cc-swap`.
- Expand button opens the chart in a glass overlay (portal, 980px max, Escape closes).
- Choose the form from the data: rankings with short labels → columns, long labels → horizontal bars,
  time → line/area, multi-series → stacked, part-of-whole with few categories → donut.

**Hand-built SVG charts** (no library; crisp and fully animatable; code in patterns.md):

- *Score ring:* track fill-2, arc stroke 14, round caps, rotated −90°, number 46px in the centre
  with "/100" below. Colour by threshold (≥70 pos / ≥40 warn / else risk, or reversed for risk scores).
- *Dimension bars:* label column 170px / bar / value 52px, bar 6px (10px for large) on fill-2,
  fill ink or status, grows from left.
- *Activity line:* 760-wide viewBox with `preserveAspectRatio="none"`, 5 grid ticks, area + main
  line in ink, secondary status line in risk, hover via nearest x index, HTML tooltip absolutely
  positioned by percentage. Zero-fill missing days so the window is continuous.
- *Peak week bars:* seven 22px capsules (radius 7) at ink 10% with the peak solid ink and a
  dark value bubble with a little pointer triangle; weekday initial below; bars rise staggered.
- *Histogram:* 5 columns, `border-radius: 10px 10px 6px 6px`, value above, hover `brightness(.92)`.
- *Heat matrix:* cells `background: color-mix(in srgb, var(--c) var(--a), rgba(255,255,255,.7))`
  where `--a` scales with the value; strong cells switch to white text; hover `scale(1.04)`.
- *Mix bar:* 12px capsule split into segments with 2px gaps, segments grow from the left.
- *Funnel:* rows of label + value + % over a 10px bar; tones pos / warn / muted.

**Recharts specifics:** Recharts writes colours into SVG presentation attributes where
`var()` does not resolve, so read tokens once at runtime with `getComputedStyle` (with
hex fallbacks) via a `chartTheme()` helper. Memoise charts on their data so streaming
text around them never re-renders/re-animates them. Size with `ResizeObserver` and switch
to a compact layout under 520px (shorter labels, rotated ticks at −40°, single-column donut).
`animationDuration` 700–800ms.

---

## 12. Components with behaviour (see patterns.md)

- **GlassSelect:** button trigger (`role="combobox"`, `aria-expanded`, `aria-controls`) +
  portal `ul[role=listbox]` positioned `fixed` from the trigger rect; flips upward when
  there's no room below; max height 300px; repositions on scroll/resize; closes on outside
  mousedown, Tab and Escape; arrows skip disabled options; Home/End; typeahead with a 700ms
  buffer; selected option shows a check; chevron rotates 180° on liquid ease.
- **Dock lens:** measured placement in `useLayoutEffect` on route change, settle class for
  420ms (skip on first placement), re-measure on resize.
- **Modal:** overlay + sheet, `g-pop` 0.4s; header 22px 26px, body 6px 26px, footer 14px 26px 24px.
- **Drawer:** floating sheet from the right with tabs (active tab = ink pill with white text,
  count badges), filters row, list of glass items that lift 2px on hover, skeleton rows radius 18.
- **Tables:** inside a card; header 0.76–0.78rem 500 ink-3 sentence case, no background;
  rows separated by `--g-line`; hover row `rgba(255,255,255,.55)` with 12px rounded ends;
  numbers right-aligned tabular; time columns ink-3 nowrap; long text ellipsis at a max width
  with the ID on a second 0.72rem ink-4 line.
- **Expandable rows / audit logs:** chevron rotates on liquid ease; details panel with a
  dashed top border and key-value tiles (white .7, radius 16).
- **Chat:** user bubble is accent glass (`--g-accent-fill`, radius
  `22px 22px 6px 22px`, `--g-on-accent` text); assistant answers sit directly on the glass (no bubble),
  only tables/charts get panels. Composer is a 58px capsule (white .78, line-2 border, focus
  ring) with a 42px round send button that turns accent glass when there's text. Welcome
  state: breathing avatar, heading, 2-column suggestion chips whose icon tile goes ink on hover.
  The transcript top edge fades with `mask-image: linear-gradient(180deg, transparent 0, #000 22px)`.
- **Timeline:** 32px round icon per event (status-tinted for warn/pos), name 600, meta row
  ink-4, separators with `--g-line`.

---

## 13. Landing / marketing page

Same system, larger scale:

- Floating pill nav (see shell), drops in on load (`translate(-50%,-16px) → 0`, 0.7s glide).
- Hero grid `minmax(0,1.05fr) minmax(0,1fr)`, `min-height: min(100vh, 900px)`, top padding 120px.
  Copy children rise in sequence (0.8s glide, +0.08s each): live badge (pinging green dot),
  display headline, lede, CTAs (52px dark button with sliding arrow + glass ghost button),
  a facts row (bold numbers over small labels, top hairline).
- Show the product with an **animated mockup built in code**, not screenshots: a glass
  panel that loops through a scripted sequence (phases at fixed ms offsets via
  `setTimeout`, then advance to the next item on a ~10s cycle): signals slide in staggered
  (`transition-delay: calc(var(--i) * 90ms)`), flow pulses run along SVG wires, a model
  core scales up, a score ring counts up, an AI sentence types out, cards re-rank with a
  0.9s liquid transform. Give it one `role="img"` with an `aria-label` describing the result.
- Sections: `padding: clamp(56px, 8vw, 110px) 0 0`, head max 640px, bento/feature grids of
  glass tiles that reveal on scroll; one dark band for trust/security; dark final CTA.
- Content width `min(1240px, calc(100% - 48px))`; smooth scrolling with
  `scroll-padding-top: 96px` for the fixed nav.
- Use the project's theme (its brand accent), not the accent colours of whatever reference sites inspired the layout.

---

## 14. Responsiveness and accessibility

- Breakpoints: 1440 (KPIs 6 → 3), 1180 (hero and 2-col rows stack, 3-col → 2), 860 (single
  column, ring above text), 768 (dock → bottom bar, titles shrink, KPIs 2-up, filter capsules
  become rounded cards), 640 (landing single column).
- Fluid type on marketing with `clamp()`; app type is fixed rem.
- Contrast: body text ink-2 or darker on glass; never place ink-4 text on dark.
- Every icon-only button has `aria-label`/`title`; charts have `role="img"` + `aria-label`
  summarising the data; decorative SVGs `aria-hidden="true"`; menus use
  `aria-haspopup`/`aria-expanded`; `aria-current="page"` on active nav; live regions on loaders.
- Close all overlays with Escape and outside click; lock body scroll while a popup is open;
  return focus to the trigger after selecting.
- Always ship `-webkit-backdrop-filter` alongside `backdrop-filter` (Safari).
- Scrollbars: 6px, transparent track, thumb `rgba(18,18,20,.16)`.

---

## 15. Migrating an existing app

1. Add `foundation.css` and the canvas; wrap migrated routes in `.theme-glass`.
2. Inside `.theme-glass`, remap the legacy palette to glass tokens so old page CSS turns
   match the glass theme automatically, e.g. `--navy-900: var(--g-ink); --blue-600: var(--g-accent);
   --brand-primary: var(--g-ink); --success: var(--g-pos); --shadow-card: var(--g-shadow)`.
   Remap legacy green/amber/rose scales to the desaturated status tokens and soft tints.
3. Re-skin shared classes (`.card`, `.btn`, `.badge`, `.input`, tables, modals) under
   `.theme-glass` with the primitives above; strip uppercase/letter-spacing overrides.
4. Replace the sidebar with the dock; replace native selects with GlassSelect.
5. Rebuild the highest-value page from scratch with the page anatomy; others mostly inherit.
6. Rollout: shell + one area first → user review → remaining pages → login/landing.

---

## 16. Review checklist

- [ ] No hardcoded colours anywhere outside the THEME block; only tokens. No new gradients outside the glass layer.
- [ ] The THEME block matches this project's brand (or the reference theme was chosen on purpose).
- [ ] Colour appears only for state (and is paired with an icon/label) or validated chart hues.
- [ ] No emoji, no all-caps labels, sentence case, tabular numbers on all figures.
- [ ] Glass surfaces sit over the canvas; `-webkit-backdrop-filter` present; no
      `backdrop-filter` on an ancestor of a `position: fixed` overlay.
- [ ] Every interactive element: hover, active (press), `:focus-visible`, disabled.
- [ ] Every async view: shaped skeleton, empty, error with retry, access denied if relevant.
- [ ] One staggered entrance per page; data draws after it; nothing loops except live
      indicators, loaders and subtle ambient motion.
- [ ] `prefers-reduced-motion` disables animations and JS sequences show final state.
- [ ] Grids use `minmax(0, …)`; long text truncates; layout checked at 1440, 1180, 860, 768, 390px.
- [ ] Charts: accent + greys (status colours only for state), glass tooltip, legend when >1 series, compact axis numbers,
      `role="img"` labels, no re-animation on unrelated re-renders.
- [ ] Popovers/selects render in a portal and are never clipped by cards or tables.
