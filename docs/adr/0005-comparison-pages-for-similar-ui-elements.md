# ADR-0005: Comparison pages for similar UI elements

## Status

Accepted — 2026-07-27. Amended by ADR-0009 — 2026-12-26: the index and the articles show pictures of what they compare, cut out of the Scenes, and articles no longer have "Overview" and "Related entries" sections. Amended 2026-12-30: comparisons have a `category`, the index has the layout of `/styles` and `/transitions`, and the articles are one column in line with the pictures (see design.md).

## Context

Several Shadtionary entries describe overlapping UI patterns — drawer and sheet are often used interchangeably in conversation but ship as separate shadcn/ui components with different primitives and ergonomics. Readers need a dedicated place to understand when to pick one over the other without reading two full entry articles.

## Decision

Add a **Comparison** feature with an index and detail pages:

- **`/comparison`** — index of **Comparison cards** with cuts of the compared entries, their title and description. Each card links to a detail page.
- **`/comparison/$slug`** — detail page rendering a **Comparison body** markdown article.
- **Metadata** lives in `src/contstants/comparisons.json` — `slug`, `title`, `description`, `entries` (array of Entry slugs being compared). Mirrors the Entry index pattern.
- **Articles** live at `src/content/comparisons/{slug}.md`.
- **Article structure:** a short introduction → Key differences (table) → common use cases for each Entry. The table covers how they differ, their best fit, and important behavior; other names appear with each picture on the page.
- **Navigation:** a "Comparisons" link in the site header.
- **First comparison:** `drawer-vs-sheet` only.

## Consequences

- New glossary terms: **Comparison**, **Comparison index**, **Comparison card**, **Comparison body**, **Comparison article structure**.
- `entries` in comparisons.json must reference valid Entry slugs from `data.json`.
- Adding a comparison requires index row + markdown file; no thumbnail or anatomy wiring.
- `urls.comparisonEdit(slug)` follows the same GitHub edit pattern as entries.
