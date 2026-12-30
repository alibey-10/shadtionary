# ADR-0012: Pages move like those of an app

## Status

Accepted — 2026-12-30

## Context

Every link inside the site is handled in the browser, but a new page simply replaced the old one. Nothing said whether you went deeper, back or elsewhere, and a style's picture jumped from its card to its page.

## Decision

Use the browser's **View Transitions**, started by us and not by the router's `defaultViewTransition`. No library, no wrapper around the pages.

- **The motion follows the way through the site** (`motionBetween` in `src/lib/page-motion.ts`):
  - `forward` and `back`: into a section and out of it, and along Previous and Next. A Previous link says so with `state={{ turn: "back" }}`.
  - `switch`: to another section of the header, like the tabs of an app.
  - `zoom`: a style or transition whose picture was pressed. The picture grows into its page, and shrinks back into its card.
  - `settle`: from an open part on the Plate to its entry page, which has the same drawing.
  - Back in the browser plays the step in reverse, whatever it was.
- **Phones and wide screens differ.** Below 720px pages are a stack that slides across the whole screen, with the time and curve of iOS. Wider, a page only moves 28px as it fades, since a whole desktop window sliding is too much.
- **The header is not part of a page,** so it stays where it is.
- **At once, without any motion:** with the keyboard, for people who ask for less motion, when the browser has moved the page itself (`hasUAVisualTransition`, such as a swipe from the edge), and within one page, where the Plate has its own camera.
- **Only pictures of the pages move,** by `transform` and `opacity`, so a new page that is busy drawing its Cuts does not make the motion stutter.

`defaultViewTransition` was tried first. It takes the picture of the new page when that is drawn, but not yet scrolled. Chrome was quick enough to hide this; Safari scrolled in the middle of the motion and did not find the picture to zoom to. So `setUpPageMotion` replaces `router.startViewTransition` and waits for `onRendered`.

## Consequences

- New glossary term: **Page motion**.
- `router.startViewTransition` is not a documented function. If an update of the router removes it, pages change without motion and a test fails.
- Browsers without view transition types (before Chrome 125, Safari 18.2 and Firefox 147) show new pages at once, as before.
- Anything that shows a `MotionPreview` can be zoomed from and to. In a list that draws its pictures late, pass `isShot` to `useNear`, or the picture has nowhere to go on the way back.
- In `page-motion.css`, write `animation-*` one by one. The build turns an `animation` without a name into `none`.
- Firefox ignores a click on the header while a page moves, for a quarter of a second.
