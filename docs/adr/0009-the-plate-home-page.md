# ADR-0009: The Plate as the home page

## Status

Accepted — 2026-12-26, amended 2026-12-27 and 2026-12-28

## Context

People come to Shadtionary because they can see a thing but do not know what it is called. The home page was a grid of cards sorted by name, which only helps those who already know the name. Each entry also needed three drawings (a thumbnail, an anatomy diagram and an entry preview) that showed the component alone, away from the page where people meet it.

## Decision

Make the home page a **Plate**, like the labelled house in a printed visual dictionary:

- **Scenes:** pages people know (shop, app, dashboard, booking form and so on) drawn as real markup, then a few that show variants of one thing (layouts, overlays, wind charts, season charts). Together they contain every entry, each named in the margin with a line to it.
- **Zoom:** clicking a part zooms into it and names its own parts, with roles from the article's Part/Role table. Around the part lies faint squared paper, so that it is plain that this is a close look. Every state has its own address.
- **One drawing for everything:** the entry page is the same Plate locked to one component, and the small pictures on comparison and entry pages are **Cuts** of the same drawing.
- **Styles and transitions** sit next to components in the site header, as equal things to look up. The home page had its own tabs for the three; they repeated the header links, so they were removed. `/?view=styles` and `/?view=transitions` still show one at a time, and are reached from `/styles` and `/transitions`. For the same reason the word list under the Plate holds only components and comparisons. It is grouped by what a component is for, because people who do not know the name cannot use an alphabet.
- **Articles are parsed, not rendered:** `parseEntry` lays out a fixed set of sections, and the tests fail on anything it cannot show. This replaces the Markdown renderer.

## Consequences

- New glossary terms: **Plate**, **Scene**, **Scene marks**, **Cut**, **Prompt**. ADR-0004 and ADR-0005 are amended.
- A new entry needs a place in a Scene instead of a thumbnail and an anatomy diagram.
- `src/components/thumbnails` and `src/components/evilcharts` stay in the repository, but no page may import them: they bring in 300 kB of chart code. A test guards this.
- Cuts are made in the browser, so without JavaScript the comparison pages are text only.
- Renaming a part means changing the article and the Scene together; a test compares the two.
