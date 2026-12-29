# Design

Layout contracts we do not want to drift by mistake.

Global styling — palette tokens, typography scale, spacing variables, and responsive breakpoints — lives in `src/styles.css` and the component stylesheets (`src/components/plate/plate.css`, `src/components/entry/entry.css`). Do not duplicate those values here; refer to the stylesheets as the source of truth.

## Shared component header and fold

The zoomed-in component view on the home Plate (`/?item={slug}`) and the full entry page (`/content/{slug}`) share the exact same header and below-Plate names bar via `WordHeader` and `WordNames` (`src/components/plate/word-header.tsx`).

### Structure

- **Full-bleed bar (`.pbar`):** stretches edge to edge, aligned with the sticky site header above it and the Plate below it. Never wrap it in `.ent-wrap`.
- **Three stacked rows on wide viewports:**
  - **Row 1 — Title and optional corner action:** condensed component `<h1>` on the left; an optional action button sits in the top-right corner, vertically centered on the heading and stacked above `.entry-info` so it always receives clicks. The zoomed Plate places the outlined `Full entry →` link here. The full entry page leaves this slot empty and has no `Back to {scene}` breadcrumb.
  - **Row 2 — Definition (`.def`):** sits directly under `<h1>`, spanning under the corner column with a comfortable line length and reserved height so the Plate stays steady from word to word.
  - **Row 3 — Left-aligned tools (`.entry-tools`):** sits directly under the definition, never pushed into a right-hand hero column. On wide viewports, the ghost `See {name} examples` link leads visually with its label aligned flush to the title/definition left edge, followed by the primary `Copy prompt` split button. On narrow viewports, `Copy prompt` leads (full-width on small screens), followed by `See {name} examples` flush-left (and `Full entry` when present).
- **Below the Plate (`.entry-names`):** `Also called` synonym chips and `Compare with …` links render in the quiet bar below `<PlateStage>` — centered beneath the stage on wide viewports, and left-aligned between the drawing and the numbered parts list on narrow viewports. They do not sit inside the header. Both folds reserve bottom space whenever `.entry-names` is present so the bar never clips or collides with what follows.

### Intentional differences

- **Zoomed Plate (`/?item={slug}`):** fills the viewport fold, fades `.entry-info` and `.entry-names` when switching parts, makes `<h1>` focusable with an `aria-live` announcement, and shows the `Full entry →` corner link.
- **Full entry page (`/content/{slug}`):** leaves a small peek of the article below `.ent-fold` with a bottom divider, renders inline Markdown inside the definition (`article.defMd`), skips entrance fade animations so SSR paints immediately at full opacity, and omits both `Full entry →` and any `Back to …` breadcrumb.

## Page index

The bar over the whole Plate: `src/components/plate/page-index.tsx`, its places in `page-index.css`, its motion in `page-index-fold.ts`. The sections come from `SECTIONS` in `scenes/index.ts`; only pages that exist are listed.

- **Folded:** one 42px line (46px below 1000px) with the section's name, a mark, and its pages. The bar hugs the name and is as wide as its line, up to 822px. A longer line (App UI) scrolls sideways, starts with the current page in the middle, and fades at an end that has more behind it.
- **Open:** always 822px wide, so from the longest section only the height changes. All sections share six columns for their pages; the seventh page starts a second line. The number is `COLUMNS` in `page-index.tsx` and `6n + 1` in the stylesheet. The Plate behind it goes to 28% opacity and does not react; a click on it closes the bar. The bar lies over the page and pushes nothing down.
- **Below 1000px:** the bar is as wide as the screen, up to 640px, and its line scrolls sideways; open, each section has three columns under its name. This width is in both `page-index.css` and `page-index-fold.ts`.
- **Place:** in the middle from 860px, else at the left, like the title.
- **At rest the stylesheet alone places it.** Then the server's HTML is right before any script runs, and fonts and resizing need no script. The script only moves things between the two resting places, with one critically damped spring (no overshoot), and removes everything it set.
- **A new page first, then the fold.** The bar folds in the commit that brings the new Scene, so that drawing it cannot drop frames of the motion.
- **Mouse and touch move, the keyboard does not wait.** Keyboard, Back and reduced motion get the end result at once.
- **Names answer like pages.** All four names can be clicked, so they look alike: grey at rest, ink on a grey field under the mouse. Only the current one is ink at rest, on its grey line and with the mark.
- **Resting mouse:** after opening, nothing lights up until the mouse moves, and a second click on the same spot only closes.
- The current section's name is a button with `aria-expanded`; everything else is a link. No menu roles.

## Boards

All pages of App UI and E-commerce, and most of Marketing, are boards: components of one kind in a bento grid, for things that would never meet on one real page. Shop is the exception: the opening page is one real shop page, and the everyday components on it link to their board in App UI (`sceneOf` in `scenes/index.ts`). The shared pieces are in `scenes/bento.tsx` and `bento.css`.

- **Tiles** are warm grey on a 12-column grid with 14px gaps, and what stands in them is white with the ink edge. Tiles differ in size, two or three in a row.
- **Leader lines** must not cross another tile's content. In a row of three, the middle one lands above or below its neighbor.
- **Its class names stay inside its own prefix** (`.bn-data`). On Overlays, look for a taken name first: `.tip` and `.bub` belong to the tooltip.
- **One kind, one page.** A chart goes under Charts even if apps use it; Data in App UI keeps to tables, lists and boards. Under Charts, the question decides the page: how it changed (Trends), which is more (Compare, with the maps, goals and word counts), what is normal (Distribution), what it is made of (Shares), how things connect (Diagrams). The word list below the Plate splits the charts the same way. Account is only about one person: logging in, profile, settings, avatar.
- **Products** come from `scenes/goods.tsx`: the picture (`Good`), the name and the price of everything the club sells. The same order (a Kestrel, two reels, $104) runs through Checkout and Orders.
- **State** goes through `useDrawn`, so a page looks as it was drawn with every visit. A window that covers its page uses `usePanel`, which also moves the focus and shuts on Escape.

## Do not change

- Always render both views through `WordHeader` and `WordNames` (`src/components/plate/word-header.tsx`) so layout and type scale stay locked together.
- Do not move `Copy prompt` or `See {name} examples` into a right-hand column on `/content/{slug}`.
- Do not re-add a `Back to {scene}` breadcrumb on `/content/{slug}`.
- Do not move `Also called` chips back into the header; keep them in `.entry-names` below the Plate.
- Do not wrap the `/content/{slug}` header in `.ent-wrap` or give it a separate type scale.
- Keep `.entry-info` animation fill-mode at `backwards` (never `both` or `forwards`) and keep `.full-entry` positioned above it (`position: relative; z-index: 1`) so `.entry-info` never intercepts clicks.
- Keep `/styles/$slug`, `/transitions/$slug` (`MotionDetail`), and `/comparison/*` on their separate `.ent-head` / `.ent-hero` layout — changes to component headers must not disturb those pages.
