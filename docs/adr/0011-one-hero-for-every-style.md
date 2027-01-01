# ADR-0011: One hero section for every style

## Status

Accepted — 2026-12-30. Replaces the "Previews" part of [ADR-0007](0007-styles-page.md).

## Context

Every Style preview was its own small drawing: a bouncing ball, a cube, a card that says Hello. They showed the style, but nothing could be compared, because the subject changed together with the look. They also did not show what the Style prompt asks for, which is a restyled web page.

## Decision

All styles (105 on 2027-01-01) show the same **Style hero**: the same navigation, headline, text, two buttons and kite. Only the style differs.

- **The page** is `StyleHero` (`src/components/style-preview/style-hero.tsx`). Its words come from the kite school on the Landing scene.
- **The plain hero** is `base.css`: the typefaces, the layout with variables (`--ink`, `--accent`, `--k1` to `--k4` for the kite), and the rules and movements that more than one style uses. It loads before every style, because a style wins over it by coming later.
- **Each style is a folder**, `src/components/style-preview/styles/{slug}/`, named by the `slug` in `styles.json` (Industrial is `indus`). A change to one style opens only that folder, and work on two styles does not meet in one file.
  - `style.css` sets the variables and adds the style's own rules under `.sty.s-{slug}`, with the movements that only it uses.
  - `art.tsx` is there only for what CSS cannot draw. It exports `art`: layers behind (`back`) and in front (`front`) of the page, and another drawing of the kite (`kite`). They cannot change the words.
  - A style with a larger piece of code has it next to these: `dither/draw.ts`, `voxel/voxels.ts`.
- **Folders are found, not listed.** `style-css.ts` loads every `style.css` and `style-art.ts` every `art.tsx`, so a new folder needs no import. All of them load together with the preview; nothing that a route file imports may import them.
- **What several styles draw** (the beach, a flower, the isometric box) is in `style-parts.tsx`, and the kite itself in `style-kite.tsx`. A helper of one style stays in its folder until a second style needs it.
- **Typefaces** the prompts ask for (pixel, handwritten, rounded) are in `src/fonts/styles`, cut down to ASCII. Each loads only when a style that uses it is shown.
- `styles.json` no longer has `html` and `cls`.

## Consequences

- Styles can be compared side by side, and the picture shows what the web page prompt does.
- Changing the words of the hero changes every style; check them all, since some layouts are tight.
- Until 2026-12-30 the rules and drawings were in five files each, one for every few categories. Styles changed category, and work on several styles met in the same files.
- A still preview shows the moment 60% into `base`, so everything must be visible there.

## Adding a style

1. Add a row to `src/contstants/styles.json` and its notes to `src/contstants/style-notes.json`, both under a new `slug`.
2. Add `styles/{slug}/style.css`, starting with `.sty.s-{slug} { … }`. Look in `base.css` first: a movement such as `ms-bob` or `ms-spin` may already be there.
3. If CSS cannot draw it, add `styles/{slug}/art.tsx` with `export const art: Art = { … }`.
4. A new `@keyframes` needs a name that no other style has, because all styles are on one page. When a second style needs it, move it to `base.css`.

The tests fail when a style has no folder, a folder has no style, a `style.css` names another style, or a movement is missing or defined twice.
