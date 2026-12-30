# Design

Layout contracts we do not want to drift by mistake.

Global styling — palette tokens, typography scale, spacing variables, and responsive breakpoints — lives in `src/styles.css` and the component stylesheets (`src/components/plate/plate.css`, `src/components/entry/entry.css`). Do not duplicate those values here; refer to the stylesheets as the source of truth.

## Hard rules

- Page titles (`<title>` and `og:title`) use a hyphen with spaces (` - `) between the page name and `Shadtionary`. Never use a dot (`·`, `•`, or `.`) as that divider, on any route, title helper, or 404/error state.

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
- **Only the current page has volume: its tab, and its drawing below.** The clay belongs to these two; everything else uses the segmented control below. The tab is soft white clay in a shallow tray, lit from above; the names, the other pages and the bar stay flat, and orange stays with the mark. The bar ends 3px beyond the tab, so the volume is shading inside it, with one short shadow. Its colors are the `--ix-*` variables in `page-index.css`, for light and dark. It gives a little when pressed, but never bounces.
- **The drawing has a rim of the same clay:** 9px of it in a 5px tray, around the whole page in place of the ink outline (`.pl-page` in `plate.css`, with the `--clay-*` colors). So the depth shows on all sides, whatever the page has at its edges. It is shading inside the rim, not a shadow around it. Below 860px it is 1.8 times as wide, as the drawing is much smaller there. Close up it is gone.
- **Corners run parallel:** 14px for the tab and the fields under the mouse, 17px for the line, 18px for the folded bar and 22px for the open one. The last two are also in `page-index-fold.ts`.
- **Below 1000px:** the bar is as wide as the screen, up to 640px, and its line scrolls sideways; open, each section has three columns under its name. This width is in both `page-index.css` and `page-index-fold.ts`.
- **Place:** in the middle from 860px, else at the left, like the title.
- **At rest the stylesheet alone places it.** Then the server's HTML is right before any script runs, and fonts and resizing need no script. The script only moves things between the two resting places, with one critically damped spring (no overshoot), and removes everything it set.
- **A new page first, then the fold.** The bar folds in the commit that brings the new Scene, so that drawing it cannot drop frames of the motion.
- **Mouse and touch move, the keyboard does not wait.** Keyboard, Back and reduced motion get the end result at once.
- **Names answer like pages.** All four names can be clicked, so they look alike: grey at rest, ink on a grey field under the mouse. Only the current one is ink at rest, on its grey line and with the mark.
- **Resting mouse:** after opening, nothing lights up until the mouse moves, and a second click on the same spot only closes.
- The current section's name is a button with `aria-expanded`; everything else is a link. No menu roles.

## From page to page

Pages move like those of an app: `src/components/page-motion.css`, chosen in `src/lib/page-motion.ts`. See ADR-0012.

- **The motion says where you go:** deeper from the right, back to the right, another section with a short fade. Back is always the reverse of the way there.
- **The picture you press is the one that opens.** It travels to its place on the next page while the rest fades. One picture at a time.
- **Phone:** the whole page slides, 0.38s. **Wider:** a lean of 28px, 0.24s.
- **The header never moves.**
- **Keyboard and reduced motion get there at once.**
- **No ring around the heading after a tap or click;** it gets the focus for screen readers, and shows it only to those who use the keyboard.

## Browser window

The picture on a [Style page](#style-page) stands in a browser window: `src/components/plate/browser-chrome.tsx` and `.css`. It has to be known at a glance and then forgotten. The Plate has none: there the page has a rim of clay, see [Page index](#page-index). Cuts keep the outline.

- **Only what everyone knows:** three window buttons in their usual colors, one tab with the site's icon and the style's name, back, forward and reload, the address. Nothing in it can be clicked, and it is hidden from screen readers.
- **Unlike the drawing:** the window has soft hairlines, its own three tones (`--bw-*`) and a shadow. Red, yellow and green are used nowhere else.
- **Edge to edge:** the picture fills the window, without a rim around it or an outline of its own.
- **Only there:** the small pictures of other styles have none.

## Segmented control

A few joined choices with one chosen, such as `Web page / Video`. No page has one at the moment. It is the class `.pseg` in `site-chrome.css`, next to `.pbtn`. Use it wherever the site needs one, and do not draw another; a page may only change its height and place.

- **What goes in it:** a `fieldset` of radios in labels, or buttons or links. The chosen one is found by `:checked`, `aria-selected`, `aria-pressed` or `aria-current`.
- **A sense of depth, no more:** what is chosen is flat, with a hairline and a soft shadow, and lighter than its track in both themes. No gradient, no shading inside, nothing that gives when pressed.
- **It slides** to a new choice like the tab in the page index. The keyboard and reduced motion get there at once, and so does a browser that cannot animate anchor positions.
- **Not in the drawings:** tabs and switches inside the Plate belong to the illustration.

## Lists of styles and transitions

`/styles` and `/transitions` are one component: `src/components/motion-gallery.tsx`.

- **One primary button:** `Flip through {kind}`, the only orange button at rest, centered under the title and the introduction. It opens the view with one at a time.
- **Lifted cards link to the full page** via a stretched link on the heading (with the reduced-motion Play/Pause button layered above it). Each card borrows `.pseg`'s depth: a flat `--pl-paper` surface above `--pl-field`, a hairline rim, and a soft layered shadow (in dark mode, where paper and shadows hardly show, a lighter surface of its own, a light hairline and lighter chips), using parallel `10px`/`18px` corners with an `8px` mat around the preview. Hover is quiet: the title shifts to accent orange (no underline) and the card shadow deepens. Descriptions clamp to two lines; the full description and prompts live on the page of the style or transition, not on the card.
- **Behind the header of Styles** (`style-sky.tsx`): the kite of the style hero, as a bare drawing at the left and dressed at the right, each panel in another style. The button holds both strings. Nothing lies behind words: kites stay beside the title, strings below the text, and the paper fades out before the title. It is still, except for a small pull when the button is pointed at. Its kite keeps to pale tints, so the button is the only full orange. Below 760px only the paper is left.

## Style hero

Every style is shown on the same hero section: `src/components/style-preview/style-hero.tsx`. See ADR-0011.

- **Same page, other clothes:** the words, their order and the kite are the same in all styles. A style may move, resize and redraw them, never replace them.
- **It does what the prompt says:** the picture shows what the style's web page prompt asks for. Change one, check the other.
- **Drawn at 456 by 257 pixels** and scaled to its frame, so sizes in the `style-preview*.css` files are for that size. The headline has to stay readable on a card.
- **Text stays readable:** effects go on the headline, the picture and the background. The text and the buttons keep their contrast.

## Style page

`/styles/{slug}`: `src/components/style-detail.tsx` and `.css`. The text comes from `src/contstants/style-notes.json`.

- **One order:** what it is called, what it looks like, the prompt, then the picture in a browser window. The words stand on the left and the picture on the right, with their middles level, from edge to edge in line with the site header. The picture has half the width and never more than 900px. On a phone it comes below the words. The article below it stays in `.ent-wrap`.
- **One action:** the `Copy prompt` split button of the component pages (`PromptButton`). It copies the web page prompt; its panel shows both prompts, for a web page and for a video, each with a copy button that has a copy icon on the left. The picture has no controls; it holds still for people who ask for less motion.
- **Name on the page:** the `<h1>` is `{name} Style`. The document title is `{name} Style - Visual styles - Shadtionary`.
- **Then the article,** laid out like an entry page: how to recognize it, when to use it, what it is confused with, more of its category.
- **Only its own picture moves.** Pictures of other styles hold still until the mouse is on them, and are drawn only near the viewport, so the words of the Style hero are in the server's HTML once.
- **Every page is linked from as many others:** the styles of a category go round in a ring, eight at a time, or four in a small category.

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
- Keep `/transitions/$slug` (`MotionDetail`) and `/comparison/*` on their separate `.ent-head` / `.ent-hero` layout, and `/styles/$slug` (`StyleDetail`) on its own, see [Style page](#style-page) — changes to component headers must not disturb those pages.
