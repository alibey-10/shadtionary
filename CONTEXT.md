# Shadtionary

A visual dictionary of web UI — components, styles, text styles and transitions: what they are, what they and their parts are called, and how to ask for them.

## Tooling

**Bun**:
The package manager and script runner for this project. Use `bun install` to install dependencies and `bun run <script>` for package.json scripts (e.g. `bun run dev`, `bun run build`).
_Avoid_: npm, pnpm, yarn. For one-off CLIs (e.g. shadcn), use `bunx --bun <pkg>@latest …`.

## Language

**Plate**:
The labelled drawing the site is built around, after the labelled house in a printed visual dictionary: a real page with every part named in its margins. Opening a part zooms in and names that part's own parts; if one of those is a component with its own Entry, it opens the same way, and that is the third and last level. On a phone there are no margins, so numbers in the drawing match a numbered list of names below it. Rendered by `PlateStage` (`src/components/plate/plate-stage.tsx`) on the home page, and `locked` to one component on an entry page (ADR-0009).
_Avoid_: Hero, screenshot, live demo

**Scene**:
One page drawn for the Plate, such as Shop or Landing: a React component 1120px wide in `src/components/plate/scenes/`, listed in `SCENES` in that folder's `index.ts` with the entries named in its left and right margin. Some are boards that show things of one kind in a bento grid, such as Overlays, Checkout or Errors, and not a page you would meet. The order of `SCENES` decides where links to an Entry lead, so the **Page index** has its own order. In the interface a Scene is called a page.
_Avoid_: Mockup, template, slide

**Section**:
A named group of **Scenes** that people look for together: E-commerce, Marketing, App UI, Charts. `SECTIONS` in `src/components/plate/scenes/index.ts` lists the Scene ids of each, with the label they have in the **Page index**, which is shorter where the Section says the rest ("Trends" under Charts). Every Scene is in exactly one Section. Not to be confused with `group`, which sorts Entries.
_Avoid_: Category, family, tab group

**Page index**:
The bar over the Plate (`src/components/plate/page-index.tsx`). It shows one Section and its pages, and unfolds to all Sections, like the index of a printed dictionary. See [design.md](design.md).
_Avoid_: Tabs, menu, navigation menu

**Scene marks**:
The attributes that tie a Scene to the dictionary. `data-p="<slug>"` is a component; `data-s="<name>"` is one of its parts and matches a name (or the start of one) in that entry's Part/Role table; `data-z="2"` floats above others and hides while another part is open; `data-ax`/`data-ay` (0 to 1) say where its leader line ends. `data-in="<slug>"` is a component inside an open one, and `data-in-s` names its parts, so that one element can be a part of both. `inside` of the Scene in `index.ts` says which part leads to it.
_Avoid_: Test ids, class names as hooks

**Cut**:
A small picture of a component, copied from the Scene it is drawn on (`src/components/entry/cut.tsx`). Used wherever another entry is shown: comparisons and the links on an entry page. Because it is real markup, text around it is styled by class and never by tag.
_Avoid_: Thumbnail, a second drawing of the same component

**Entry page**:
`/content/{slug}`: shares the zoomed Plate's full-bleed header (name, definition, **Examples link**, and **Prompt**, with no back breadcrumb), followed by the locked Plate with other names and comparison links below it, then the article. See [design.md](design.md). The Plate names the parts it shows; the article lists only the parts it does not show.
_Avoid_: Repeating the drawn parts below the drawing

**Prompt**:
The text behind "Copy as a prompt", built by `promptFor` (`src/lib/words.ts`): "Add a sheet to this page", what it is, its visible parts with their roles, the behavior from the article's "In a prompt" section, and one line that asks for accessibility. That line also asks for the keyboard if the component is in `KEYBOARD`; it never explains how.
_Avoid_: Snippet, code example, parts nobody can see (Root, Portal, Provider)

**Examples link**:
"See {name} examples", a ghost button next to the Prompt: real versions of an Entry on Shoogle, in a new tab. `examplesUrl` (`src/lib/examples.ts`) leads to the Entry's category on Shoogle's Explore page, or to a search there if it has none. The keywords are copied from `exploreItems` in the Shoogle repo and must match exactly.
_Avoid_: "Browse on Shoogle", linking to `/explore` (it drops the keyword)

**Component thumbnail**:
The old preview of an entry, in `src/components/thumbnails/`, with its charts in `src/components/evilcharts/`. No page uses or may import them, and new entries do not get one.
_Avoid_: Wiring one into a page

**Entry article structure**:
The section order of every **Entry body**: the definition (first paragraph, no heading), what it is for (second paragraph), then `## Also known as` (bullets: bold name, optional explanation after an em dash), `## Component Anatomy` (Part/Role table), `## Common use cases` ("Use …:" with bullets, "Avoid …", things to know) and `## In a prompt` (one or two sentences on how it should behave). No H1, no frontmatter. `parseEntry` fails on anything else, and so do the tests.
_Avoid_: Custom section names, code blocks, numbered lists, frontmatter

**Entry**:
A dictionary article for one UI component or block, identified by a unique `slug`. Most entries cover official shadcn/ui components, but entries are not limited to them — UI blocks outside the shadcn docs qualify too. When the `slug` changes, the old one goes into `src/lib/renamed-entries.ts`, so that old links keep working.
_Avoid_: Page, post, component doc

**Entry index**:
The metadata of an Entry — `slug`, `title`, `description`, `alsoCalled`, `tags`, `group` — stored in `src/contstants/data.json` and used by the search, the word list and the head of the entry page. `group` is what the component is for (`src/lib/groups.ts`), and the word list under the Plate is sorted by it. The array is ordered newest-first: a new Entry index goes at the top.
_Avoid_: Frontmatter, manifest row, alphabetical ordering

**Entry body**:
The long-form article for an Entry, stored as a markdown file at `src/content/{slug}.md`. `parseEntry` (`src/lib/content.parse.ts`) turns it into the pieces that the entry page, the home page and the Prompt lay out.
_Avoid_: Content blob, article text

**Comparison**:
A side-by-side article explaining how two or more similar UI elements differ and when to pick each, identified by a unique `slug`. Comparisons reference existing Entries but are not Entries themselves.
_Avoid_: Entry, versus page, diff article

**Comparison index**:
The card-level metadata for a Comparison — `slug`, `title`, `category`, `description`, `entries` — stored in `src/contstants/comparisons.json`. Its `category` is one of `categories` in `src/components/entry/comparisons.ts`, and the file is in the order of these. The description has one line for each compared entry: "Name: what it does".
_Avoid_: Frontmatter, manifest row

**Comparison card**:
One Comparison on `/comparison`: a **Cut** of each compared entry in one frame, the title and one line for each. Links to `/comparison/{slug}`.
_Avoid_: Entry card, text-only card

**Comparison body**:
The long-form article for a Comparison, stored as a markdown file at `src/content/comparisons/{slug}.md` and rendered on the comparison detail page.
_Avoid_: Content blob, article text

**Comparison article structure**:
The section order of every **Comparison body**: the difference (first paragraph, no heading), `## Key differences` (table), `## Common use cases for …` (one per compared entry). No H1, no frontmatter.
_Avoid_: Entry article structure, custom section names

**Style**:
A named visual look for animated or video output (e.g. Glassmorphism, Pixel art), listed on the `/styles` page and stored in `styles.json` (ADR-0007), with a **Style page** of its own. Not an Entry: it has no markdown body.
_Avoid_: Theme, filter, preset

**Style preview**:
The looping, read-only picture on a **Style card**: the **Style hero** in that style, rendered by `StyleStage` and scoped under `.sty`. Its colors are fixed and do not follow the site theme.
_Avoid_: Thumbnail, demo

**Style hero**:
The one hero section that every **Style preview** shows (`src/components/style-preview/style-hero.tsx`, ADR-0011): the same navigation, headline, text, buttons and kite, so that only the style differs. A style dresses it in its own folder, `styles/{slug}/`: `style.css`, and `art.tsx` if it has drawings. It never changes the words.
_Avoid_: A drawing of its own for one style, other copy for one style

**Style page**:
`/styles/{slug}`, rendered by `MotionDetail` (`src/components/motion-detail.tsx`): the name, the **Style preview** and the **Style prompt** in the first screen, then the **Style notes**. See [design.md](design.md).
_Avoid_: Detail view, showcase

**Style notes**:
What a Style page says beyond the **Style card**, stored in `src/contstants/style-notes.json` by `slug`: four signs to recognize it by, three things it is good for, two it is less good for, and two Styles it is confused with. Loaded for one Style at a time (`loadMotionNotes`), so that the other pages do not carry them. A new Style needs its notes; the tests fail without them.
_Avoid_: Repeating the description, praise

**Style clip**:
The recorded name of a Style, `public/say/styles/{slug}.mp3`, played by `SayButton` (`src/components/say-button.tsx`) next to the name on a **Style page**, on a **Style card** and in the **Quick view**, which also says each name as you switch to it. Made by `scripts/pronounce/generate.mjs` with a voice that runs on your own computer; names it reads wrongly are spelled in IPA there. A new Style needs its clip; the tests fail without it.
_Avoid_: The browser's own speech, which says many names wrongly and differs per device

**Style prompt**:
The short phrase that a reader copies from a style's own page (or the **Quick view**) and pastes into an AI animation or video tool.
_Avoid_: Description, caption

**Style card**:
One Style on the `/styles` page: **Style preview**, name, "Also called" names, and description. The whole card links to the style's full page, except the button at the far right of the name, which plays the **Style clip**. The **Style prompt** lives on that full page, not on the card. Grouped by category.
_Avoid_: Entry card, listing card

**Text style**:
A named look for the letters of a headline or label that does not move (e.g. Gradient, Serif Accent, Halftone), listed on `/text` and stored in `src/contstants/text-styles.json`, with related ones next to each other. Not a **Style**: that is the look of a whole page. It has no page of its own; `/text#{slug}` leads to its card, and its card opens the **Large view**.
_Avoid_: Font, text effect, text animation

**Text sample**:
The drawing on the card of a **Text style**: "WORD" in that style, or "One word" where the style is about one word among others. An SVG in `src/components/text-styles/samples/`, made by `scripts/text-styles/generate.mjs` and never edited by hand. When the reader types custom preview text on `/text`, `text-sample-live.tsx` renders an adaptive live SVG in the same style and palette (up to 100 characters, wrapping and shrinking as text grows), and clearing the input restores the static specimen. Still, and only in ink, gray and the primary color of the site, through the `--t-*` variables of `text-gallery.css`, so that it follows the site theme.
_Avoid_: Style preview, demo, another word for one style

**Large view**:
What a card of `/text` opens (`text-lightbox.tsx`): one **Text sample** as large as the window allows, with its name and prompt, in a row that goes round through all **Text styles**. It has no address of its own.
_Avoid_: Quick view (that is of a **Style** or **Transition**), modal, slideshow

**Transition**:
A named way in which A becomes B and stays B on the web, whether that is a whole page, a view or something inside a page (e.g. Crossfade, Shared element, Sliding tab indicator), listed on the `/transitions` page and stored in `transitions.json` (ADR-0008). What returns to where it was or never ends (shake, press feedback, parallax, loops) is not one, and video-edit transitions are out of scope.
_Avoid_: Animation, effect, cut

**Transition preview**:
The animation on a Transition card, showing a view A changing into a view B and, mostly, back. Each view is one big letter, rows with a letter each when parts of a view move, or the thing itself when the motion is inside a page. Cards in the list rest on their telling frame until hovered or played at one slower pace; the **Transition page** and the **Quick view** play at the duration in the prompt. Every color has one meaning, see `design.md`.
_Avoid_: Demo, Style preview

**Transition page**:
`/transitions/{slug}`, rendered by `MotionDetail` like a **Style page**: the name, the **Transition preview** and the prompt in the first screen, then the **Transition notes**, what it is built with, "Where you meet it" (the components it belongs to, `MOTION_OF` in `src/lib/entry-motion.ts`), and synced side-by-side comparisons under "Easily confused with". Those components link back under "How it moves".
_Avoid_: Detail view, showcase

**Quick view**:
`/styles/quick-view` and `/transitions/quick-view`: one Style or Transition at a time between the names of all of them, with its prompt (`QuickView`, `MotionPlate`). `?item={slug}` is the one that is shown. Reached from "Flip through styles" or "Flip through transitions" and from the **Site search**. Until 2026-12-30 both were on the home page, as `/?view=styles` and `/?view=transitions`, which still lead there. Not the Entry `product-quick-view`, a component.
_Avoid_: Home view, slideshow

**Transition notes**:
The same as **Style notes**, for a Transition: `src/contstants/transition-notes.json`, plus four `fixes` ("Not quite right?" follow-up prompts for common mistakes). A new Transition needs its notes and fixes; the tests fail without them.
_Avoid_: Repeating the description, praise

**Page motion**:
How one page of this site hands off to the next: `forward`, `back`, `switch`, `settle` or `zoom` (`src/lib/page-motion.ts`, ADR-0012). Moves within the Plate are its camera, not a Page motion.
_Avoid_: Transition (that is an entry on `/transitions`), route animation

**Site search**:
The search box in the header of every page (`src/components/site-search.tsx`), over every Entry, Style, Transition and Comparison at once (`src/lib/search.ts`). It finds things by name, by other names and by description ("box that pops up"), and shows a picture of the highlighted result. Choosing one opens it on the home page, in the **Quick view** for a Style or Transition, or on the comparison page for a Comparison. Links with `?q=` from the old home page still fill it in.
_Avoid_: Home search, per-page search, command palette

**AI search**:
What the Site search does with a description the word list is not sure of: a model on OpenRouter chooses up to three of our own words (`src/lib/describe.server.ts`, ADR-0010). It only ever answers with ids we know. Without `OPENROUTER_API_KEY` it is off and the word list answers alone.
_Avoid_: Chat, assistant, showing text the model wrote

**Home page address**:
Everything on the home page can be linked to: `?page={scene}` for a Scene, `?item={slug}` for an open component, `?item={slug}&in={slug}` for a component inside another, and `?page={scene}&at={slug}` for a whole Scene with one part lit up (`src/components/plate/links.ts`).
_Avoid_: State that a link cannot restore

## Relationships

- Each **Entry** has an **Entry index** and an **Entry body**, matched by `slug`; the tests fail if either is missing
- Each **Entry** is drawn in at least one **Scene**; the first one in `SCENES` is where links to it lead
- Each **Scene** is in exactly one **Section**; a new Scene needs a line in `SECTIONS`
- Every part marked in a **Scene** is named in the **Entry body** of its component
- Every **Entry body** follows the **Entry article structure**, and every **Comparison body** the **Comparison article structure**
- Each **Comparison** has a **Comparison index** and a **Comparison body**, matched by `slug`, and compares Entries that exist

## Adding an entry

1. Add its **Entry index** at the top of `src/contstants/data.json`, with the `group` where people would look for it.
2. Write `src/content/{slug}.md` in the **Entry article structure**.
3. Draw it into the **Scene** where people would meet it, with `data-p` on the component and `data-s` on each visible part.
4. Name it in the `left` or `right` margin of that Scene in `src/components/plate/scenes/index.ts`, where it comes from top to bottom.
5. If it is also a part of another component, mark it there with `data-in` and `data-in-s`, and add the pair to `inside` of that Scene.
6. If people open, press or move through it, add its slug to `KEYBOARD` in `src/lib/words.ts`.
7. Run `bun run test`, then look at `/content/{slug}` and `/?item={slug}` in light and dark, wide and at phone width.

## Example dialogue

> **Dev:** "The new entry needs a small picture for the comparison page. Do I draw a thumbnail?"
> **Domain expert:** "No. Draw it once, in a Scene. The entry page zooms into it, and every small picture is a Cut of the same drawing."
