# ADR-0011: One hero section for every style

## Status

Accepted — 2026-12-30. Replaces the "Previews" part of [ADR-0007](0007-styles-page.md).

## Context

Every Style preview was its own small drawing: a bouncing ball, a cube, a card that says Hello. They showed the style, but nothing could be compared, because the subject changed together with the look. They also did not show what the Style prompt asks for, which is a restyled web page.

## Decision

All styles (97 on 2026-12-30) show the same **Style hero**: the same navigation, headline, text, two buttons and kite. Only the style differs.

- **The page** is `StyleHero` (`src/components/style-preview/style-hero.tsx`). Its words come from the kite school on the Landing scene.
- **The look** is `style-preview.css`. The first part lays the hero out plainly with variables (`--ink`, `--accent`, `--k1` to `--k4` for the kite). After that, each style sets the variables and adds its own rules under `.sty.s-{slug}`.
- **The rules and drawings are split** so no file grows too long. Eras & movements and Moods & aesthetics are in `style-preview-aesthetics.css` and `style-art-aesthetics.tsx`. Styles made on a screen (Bento UI, Glitch, Voxel art) are in `style-preview-screens.css` and `style-art-screens.tsx`, and styles made by hand (Linocut, Mosaic, Embroidery) in `style-preview-crafts.css` and `style-art-crafts.tsx`. Styles that are a material or a light (Industrial, Glassmorphism, Liquid chrome, Holographic foil, Grainy gradient, Aurora gradient, Glossy 3D, Futuristic) are in `style-preview-surfaces.css` and `style-art-surfaces.tsx`. `style-art.tsx` puts all drawings together. Shared pieces, such as the beach and the gears, are in `style-parts.tsx`; `style-voxel.ts` draws the cubes of Voxel art.
- **The drawings** that CSS cannot do are in `style-art.tsx`: layers behind (`back`) and in front (`front`) of the page, and another drawing of the kite (`kite`). They cannot change the words.
- **Typefaces** the prompts ask for (pixel, handwritten, rounded) are in `src/fonts/styles`, cut down to ASCII. Each loads only when a style that uses it is shown.
- `styles.json` no longer has `html` and `cls`.

## Consequences

- Styles can be compared side by side, and the picture shows what the web page prompt does.
- Changing the words of the hero changes every style; check them all, since some layouts are tight.
- Adding a style needs a `styles.json` row, its `.sty.s-{slug}` rules and, if it needs drawings, a `STYLE_ART` entry. The tests fail if the rules are missing.
- A still preview shows the moment 60% into `base`, so everything must be visible there.
