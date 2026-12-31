# ADR-0008: Transitions page for web transitions

## Status

Accepted — 2026-11-18. Since 2026-12-30 the page of each transition, `/transitions/{slug}`, shares its layout with the style pages and has text from `src/contstants/transition-notes.json`; adding a transition needs a row there too. Also since 2026-12-30 the previews are drawn with letters and four colors with one meaning each, instead of a list page and a detail page made of bars, see Previews.

Since 2026-12-31 the scope is wider: from "how a page or view hands off to the next" to **"A becomes B and stays B"**, which includes motion inside a page. People who vibecode ask for a sliding tab, a button that loads or a toast as often as for a page change, and had no name for them. The list went from 26 to 43 entries. See Scope, Data and Playback.

## Context

The Styles page (ADR-0007) names the *look* of animated output. Readers also need names for how a page or view hands off to the next one. The Motion Vocabulary artifact had a Transitions section, but it was written for video editing: whip pans, dips to black and glitches rarely appear in web UI, and the web's most common patterns (shared element, slide over, fade through, staggered entrances) were missing.

## Decision

Add a **Transitions** page at **`/transitions`**, limited to transitions used on the web:

- **Scope:** something is in when A becomes B and stays B: a page, a view, a part of a view, or a piece of text. Out is what returns to where it was or never ends: shake, press feedback, parallax, typewriter, count up, loops.
- **Content:** 43 **Transition cards** in 6 categories: Fades (crossfade, fade through, blur fade, fade up), Slides (push, slide over, uncover, shared axis, bottom sheet, push menu, stacking sections, footer reveal), Inside a page (sliding tab indicator, icon swap, button loading, list add and remove, toast stacking, skeleton reveal, rolling digits, text morph, split text reveal), Scale & 3D (zoom, scale in, origin-aware scale, flip, cube, page curl), Reveals (circle reveal, wipe, soft wipe, curtain, curved curtain, column wipe, blinds, split, tile reveal, shape reveal, liquid distortion) and Choreography (shared element, container transform, stagger, expand, reorder). The page of each names the CSS or API behind it under "Built with" (e.g. View Transitions API, `clip-path`, Motion `layoutId`).
- **Renamed on 2026-12-31:** Pop is now **Scale in** (`scale-in`), with Pop as its first other name, because a pop bounces and this does not. Sheet is now **Bottom sheet** (`bottom-sheet`), because the component Sheet comes from the side. `RENAMED` in `src/lib/motion-urls.ts` sends the old addresses to the new ones with a 301, and old `#pop` and `?item=pop` links still work.
- **Data:** `src/contstants/transitions.json` holds `categories` and `transitions` (`slug`, `category`, `name`, `aka`, `desc`, `for`, `ms`, `how`, `prompt`), in display order. The first sentence of `desc` stands on the card and has to make sense alone. `for` is kept as short metadata in `transitions.json`, while the card shows only the first sentence of `desc`. `ms` is the duration that the prompt asks for, from the first thing that moves to the last; `src/lib/motion.test.ts` compares the two. It is missing only where the scroll sets the pace (stacking sections, footer reveal).
- **Prompts:** each says what starts it, how long it takes, the easing and the way back. What is true for all of them, what to do when interrupted and for reduced motion, is `ALWAYS` in `src/lib/motion.ts`, added when a prompt is shown or copied, so it is written once.
- **Previews:** `TransitionStage` renders two views, A and B. A whole page that changes is one big letter, something that opens is a B on top of the A, and parts that move are rows with a letter each. The first version had a list page and a detail page made of thin bars. They looked too much alike, so the edge of a wipe hardly showed, and some covers and backgrounds were black while the rest was white. Now the view before is plain, the view after is a deeper cream, soft ink is what to follow (these two were orange, which was hard on the eyes) and grey is what lies behind (`design.md`, Transition preview). CSS in `transition-preview.css` animates them per `t-{slug}`; a few slugs render extra layers (column panels, a tile grid, a split copy of A, a veil that dims); animations alternate, so each loop shows forward then back navigation. Two go one way only, because the real thing never runs back: button loading and skeleton reveal. Motion inside a page is drawn as the thing itself, a row of tabs or a button, as an A and a B do not show it. Previews use theme tokens, so unlike Style previews they follow light and dark mode.
- **Shared layout:** `MotionGallery` (`src/components/motion-gallery.tsx`) now renders both the Styles and Transitions pages: intro, sticky speed and pause bar, bordered category rows and cards. The pause rule lives in `styles.css` under `.motion-gallery`.
- **Playback:** where a transition is shown alone (its page, the quick view), Normal takes exactly the `ms` of its prompt, Slow a quarter of that speed and Fast twice. In the list, cards rest on their telling frame (`TELLING`) until hovered with a mouse or played via their Play button (never auto-playing on hover under reduced motion), and play at one slower pace, about 0.9s for the change: they are there to be told apart, and many at once at 150ms are over before the eye finds them.
- **Links to components:** `MOTION_OF` in `src/lib/entry-motion.ts` says which transitions a component is known for. Its entry page shows them under "How it moves", and the page of the transition links back under "Where you meet it".
- **Navigation:** a "Transitions" link in the site header after "Styles". The GitHub and X header icons are hidden below `sm` to make room; both remain in the footer.

## Consequences

- New glossary terms: **Transition**, **Transition preview**.
- Adding a transition needs a `transitions.json` row with `for` and `ms`, its notes (including four `fixes` for "Not quite right?"), and `.t-{slug}` rules in `transition-preview.css`. If halfway is not its most telling moment it also needs a line in `TELLING`, and if it moves longer than the others one in `LATE` (`motion-preview.tsx`). A new category needs a side of the quick view, `left` or `right` in `MOTION` (`src/lib/motion.ts`).
- A changed duration in a prompt has to be changed in `ms` too; the tests fail otherwise.
- Renaming a slug needs a line in `RENAMED`.
- The video-only transitions from the artifact (hard cut, dip to black, flash, whip pan, spin, glitch, match cut, clock wipe) are intentionally left out. Venetian blinds was one of them until 2026-12-31; as **Blinds** it does appear in web slideshows.
- Some previews are simpler than the real thing: liquid distortion ripples in strips where the web would use WebGL, and page curl folds flat. The pages say so.
