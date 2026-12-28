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

## Do not change

- Always render both views through `WordHeader` and `WordNames` (`src/components/plate/word-header.tsx`) so layout and type scale stay locked together.
- Do not move `Copy prompt` or `See {name} examples` into a right-hand column on `/content/{slug}`.
- Do not re-add a `Back to {scene}` breadcrumb on `/content/{slug}`.
- Do not move `Also called` chips back into the header; keep them in `.entry-names` below the Plate.
- Do not wrap the `/content/{slug}` header in `.ent-wrap` or give it a separate type scale.
- Keep `.entry-info` animation fill-mode at `backwards` (never `both` or `forwards`) and keep `.full-entry` positioned above it (`position: relative; z-index: 1`) so `.entry-info` never intercepts clicks.
- Keep `/styles/$slug`, `/transitions/$slug` (`MotionDetail`), and `/comparison/*` on their separate `.ent-head` / `.ent-hero` layout — changes to component headers must not disturb those pages.
