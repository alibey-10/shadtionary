# ADR-0009: The Plate as the home page

## Status

Accepted — 2026-12-26, amended 2026-12-27, 2026-12-28, 2026-12-29, 2026-12-30 and 2027-01-01

## Context

People come to Shadtionary because they can see a thing but do not know what it is called. The home page was a grid of cards sorted by name, which only helps those who already know the name. Each entry also needed three drawings (a thumbnail, an anatomy diagram and an entry preview) that showed the component alone, away from the page where people meet it.

## Decision

Make the home page a **Plate**, like the labelled house in a printed visual dictionary:

- **Scenes:** pages people know (shop, landing page) drawn as real markup, and boards that show components of one kind together (fields, overlays, errors, trend charts, diagrams). App UI is boards only: an app, a phone app and a dashboard were drawn at first, but they mixed kinds, and the dashboard repeated the charts. A booking form went the same way, since its parts are fields and dates; the rest of E-commerce is boards that follow the way of an order. Together they contain every entry, each named in the margin with a line to it.
- **Page index:** the bar over the Plate shows one **Section** of pages at a time (E-commerce, Marketing, App UI, Charts) and unfolds to all of them. One row with every page was about 1,100px wide and grew with each new one. All links are in the server's HTML, also those of folded lines.
- **Zoom:** clicking a part zooms into it and names its own parts, with roles from the article's Part/Role table. Around the part lies faint squared paper, so that it is plain that this is a close look. Every state has its own address.
- **Three levels:** page, component, and a component inside it, such as AI chat, Prompt Input, Model Picker. A part can be opened only if it has its own entry, because otherwise there is nothing to name in it. The Scene lists these pairs in `inside`, and a test compares them with the drawing. It stops at three, so that the way back stays short. Entry pages stay locked to one component and have no third level.
- **One drawing for everything:** the entry page is the same Plate locked to one component, and the small pictures on comparison and entry pages are **Cuts** of the same drawing.
- **Styles and transitions** sit next to components in the site header, as equal things to look up. The home page had its own tabs for the three; they repeated the header links, so they were removed. `/?view=styles` and `/?view=transitions` still showed one at a time until 2026-12-30. Those views are now pages of their own, `/styles/quick-view` and `/transitions/quick-view`, and the old addresses lead there. For the same reason the word list under the Plate holds only components and comparisons. It is grouped by what a component is for, because people who do not know the name cannot use an alphabet.
- **Articles are parsed, not rendered:** `parseEntry` lays out a fixed set of sections, and the tests fail on anything it cannot show. This replaces the Markdown renderer.

## Consequences

- New glossary terms: **Plate**, **Scene**, **Section**, **Page index**, **Scene marks**, **Cut**, **Prompt**. ADR-0004 and ADR-0005 are amended.
- A new entry needs a place in a Scene instead of a thumbnail and an anatomy diagram.
- `src/components/thumbnails` and `src/components/evilcharts` stay in the repository, but no page may import them: they bring in 300 kB of chart code. A test guards this.
- Cuts are made in the browser, so without JavaScript the comparison pages are text only.
- Renaming a part means changing the article and the Scene together; a test compares the two.
