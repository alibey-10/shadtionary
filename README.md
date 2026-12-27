# Shadtionary

A visual dictionary of web UI: components, styles and transitions. See a thing, learn what it and its parts are called, and ask a developer or an AI agent for exactly that.

## Project Structure

```
src/
├── components/
│   ├── plate/          # the labelled pages on the home page
│   │   └── scenes/     # one drawing per page, with every component in it
│   ├── entry/          # entry and comparison pages
│   └── ui/             # shadcn components
├── content/            # one markdown article per component, plus comparisons/
├── contstants/         # names and descriptions: data, comparisons, styles, transitions
├── routes/             # TanStack Router routes
└── lib/                # article parser, prompts, search
```

`CONTEXT.md` explains the vocabulary, and `docs/adr/` why things are the way they are.

## Adding an entry

1. Add it at the top of `src/contstants/data.json`.
2. Write `src/content/<slug>.md`, with the same sections as the others.
3. Draw it in a page in `src/components/plate/scenes/`: `data-p="<slug>"` on the component, `data-s="<Part>"` on its parts.
4. Name it in that page's `left` or `right` list in `scenes/index.ts`.
5. Run `bun run test`. It fails if a step is missing or a part has no name.

## Tech Stack

- TanStack Start
- React 19
- shadcn/ui
- Tailwind CSS 4
- TypeScript
- Cloudflare Workers
- Hugeicons

## Development

```bash
bun install
bun dev        # start dev server on port 3000
bun run test   # checks the code, the articles and the drawings
bun run build  # production build
bun run deploy # build and deploy via wrangler
```
