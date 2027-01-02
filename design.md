# Design

Layout contracts we do not want to drift by mistake.

Global styling — palette tokens, typography scale, spacing variables, and responsive breakpoints — lives in `src/styles.css` and the component stylesheets (`src/components/plate/plate.css`, `src/components/entry/entry.css`). Do not duplicate those values here; refer to the stylesheets as the source of truth.

## Hard rules

- Page titles (`<title>` and `og:title`) use a hyphen with spaces (` - `) between the page name and `Shadtionary`. Never use a dot (`·`, `•`, or `.`) as that divider, on any route, title helper, or 404/error state.

- Two typefaces, two voices. Source Serif 4 (`--pl-font-word`) is the dictionary speaking: page and section titles, the words it names and their definitions. Archivo is the interface, the names around a Plate and everything drawn on it. Never set a button, label or example in the serif, or a page title in Archivo.

## Shared component header and fold

The zoomed-in component view on the home Plate (`/?item={slug}`) and the full entry page (`/content/{slug}`) share the exact same header and below-Plate names bar via `WordHeader` and `WordNames` (`src/components/plate/word-header.tsx`).

### Structure

- **Full-bleed bar (`.pbar`):** stretches edge to edge, aligned with the sticky site header above it and the Plate below it. Never wrap it in `.ent-wrap`.
- **Three stacked rows on wide viewports:**
  - **Row 1 — Title and optional corner action:** component `<h1>` in the serif on the left; an optional action button sits in the top-right corner, vertically centered on the heading and stacked above `.entry-info` so it always receives clicks. The zoomed Plate places the outlined `Full entry →` link here. The full entry page leaves this slot empty and has no `Back to {scene}` breadcrumb.
  - **Row 2 — Definition (`.def`):** sits directly under `<h1>`, spanning under the corner column with a comfortable line length and reserved height so the Plate stays steady from word to word.
  - **Row 3 — Left-aligned tools (`.entry-tools`):** sits directly under the definition, never pushed into a right-hand hero column. On wide viewports, the ghost `See {name} examples` link leads visually with its label aligned flush to the title/definition left edge, followed by the primary `Copy prompt` split button. On narrow viewports, `Copy prompt` leads (full-width on small screens), followed by `See {name} examples` flush-left (and `Full entry` when present).
- **Below the Plate (`.entry-names`):** `Also called` synonym chips and `Compare with …` links render in the quiet bar below `<PlateStage>` — centered beneath the stage on wide viewports, and left-aligned between the drawing and the numbered parts list on narrow viewports. They do not sit inside the header. Both folds reserve bottom space whenever `.entry-names` is present so the bar never clips or collides with what follows.

### Intentional differences

- **Zoomed Plate (`/?item={slug}`):** fills the viewport fold, fades `.entry-info` and `.entry-names` when switching parts, makes `<h1>` focusable with an `aria-live` announcement, and shows the `Full entry →` corner link.
- **Full entry page (`/content/{slug}`):** leaves a small peek of the article below `.ent-fold` with a bottom divider, renders inline Markdown inside the definition (`article.defMd`), skips entrance fade animations so SSR paints immediately at full opacity, and omits both `Full entry →` and any `Back to …` breadcrumb.

## Page index

The bar over the whole Plate: `src/components/plate/page-index.tsx`, its places in `page-index.css`, its motion in `page-index-fold.ts`. The sections come from `SECTIONS` in `scenes/index.ts`; only pages that exist are listed.

- **Folded:** one 42px line (46px below 1000px) with the section's icon and name, and its pages. The bar hugs the name and is as wide as its line, up to 822px. A longer line (App UI) scrolls sideways, starts with the current page in the middle, and fades at an end that has more behind it.
- **Open:** always 822px wide, so from the longest section only the height changes. All sections share six columns for their pages; the seventh page starts a second line. The number is `COLUMNS` in `page-index.tsx` and `6n + 1` in the stylesheet. The Plate behind it goes to 28% opacity and does not react; a click on it closes the bar. The bar lies over the page and pushes nothing down.
- **Only the current page has volume: its tab, and its drawing below.** The clay belongs to these two, and to the picture on a Transition page; everything else uses the segmented control below. The tab is soft white clay in a shallow tray, lit from above; the names, the other pages and the bar stay flat, and nothing in the bar is orange. The bar ends 3px beyond the tab, so the volume is shading inside it, with one short shadow. Its colors are the `--ix-*` variables in `page-index.css`, for light and dark. It gives a little when pressed, but never bounces.
- **The drawing has a rim of the same clay:** 9px of it in a 5px tray, around the whole page in place of the ink outline (`src/components/plate/clay-rim.css`, with the `--clay-*` colors). So the depth shows on all sides, whatever the page has at its edges. It is shading inside the rim, not a shadow around it. Below 860px it is 1.8 times as wide, as the drawing is much smaller there. Close up it is gone. The picture on a Transition page has the same rim, `.clay-rim`, a little thinner because it is smaller.
- **Corners run parallel:** 14px for the tab and the fields under the mouse, 17px for the line, 18px for the folded bar and 22px for the open one. The last two are also in `page-index-fold.ts`.
- **Below 1000px:** the bar is as wide as the screen, up to 640px, and its line scrolls sideways; open, each section has three columns under its name. This width is in both `page-index.css` and `page-index-fold.ts`.
- **Place:** in the middle from 860px, else at the left, like the title.
- **At rest the stylesheet alone places it.** Then the server's HTML is right before any script runs, and fonts and resizing need no script. The script only moves things between the two resting places, with one critically damped spring (no overshoot), and removes everything it set.
- **A new page first, then the fold.** The bar folds in the commit that brings the new Scene, so that drawing it cannot drop frames of the motion.
- **Mouse and touch move, the keyboard does not wait.** Keyboard, Back and reduced motion get the end result at once.
- **Names answer like pages.** All names can be clicked, so they look alike: grey at rest, ink on a grey field under the mouse. Only the current one is ink at rest, on its grey line.
- **An icon leads each section's name,** on the left and always in the color of the name, with nothing on the right. It comes with the section in `SECTIONS`, so a new one cannot go without.
- **Resting mouse:** after opening, nothing lights up until the mouse moves, and a second click on the same spot only closes.
- The current section's name is a button with `aria-expanded`; everything else is a link. No menu roles.

## Names on the Plate

- **A solid line that ends in a drop means it zooms.** The names beside the whole page lead into a part, and the mouse pointer over them is a lens, as it is over the drawing. Close up it is the same: a part that is a component with its own entry, like the model picker in a prompt input, has the solid line, a bold name in full ink, and can be opened too.
- **A dashed line with a dot means it only explains.** The other names of an open part's parts cannot be clicked and cannot be zoomed further: a lighter, softer name with its role below, so the leaf level is clear even without looking at the line. Do not give them an underline or a field under the mouse.
- **Three levels, no more:** page, component, and a component inside it. Back, Escape and a click beside the drawing go up one level, and the back link says where to (`Back to Prompt Input`). From one level to the next the page never comes back into view: the opening in the squared paper closes in on the part while what is around it fades. It takes 0.62s in and 0.52s out.
- **The line is grey, its end is ink,** and a drop goes from one to the other. Nothing lies behind them: no pale outline, no ring around the dot. Where ink would be lost, as in the middle of a black strip, the end is the color of paper instead; `PlateCamera` looks at what is under it.
- **Pointing at a name or a part pulls focus:** the rest of the drawing blurs (5px, half that on a phone) under a thin sheet in the color the part lies on, and the part stays exactly as it is, with its own corners (`.pl-blur`). No ring, no box, no black label. Its name and line turn to ink and the other names step back. From part to part the focus goes over in about 0.3s. The rim stays sharp, as the frame of the picture. Only the guessing game still has rings, and so do forced colors.
- **On a phone there are no lines:** names that zoom are cards, and the others are a plain numbered list. In that list, a part that can be opened has an arrow on the right.

## From page to page

Pages move like those of an app: `src/components/page-motion.css`, chosen in `src/lib/page-motion.ts`. See ADR-0012.

- **The motion says where you go:** deeper from the right, back to the right, and between the main sections (Components, Styles, Transitions, Comparisons) in their header order. Back is always the reverse of the way there.
- **The picture you press is the one that opens.** It travels to its place on the next page while the rest fades. One picture at a time.
- **Phone:** the whole page slides, 0.38s. **Wider:** a lean of 28px, 0.24s.
- **The header never moves.**
- **Keyboard and reduced motion get there at once.**
- **No ring around the heading after a tap or click;** it gets the focus for screen readers, and shows it only to those who use the keyboard.

## Browser window

The picture on a [Style page](#style-page-and-transition-page) and in the quick view of styles stands in a browser window: `src/components/plate/browser-chrome.tsx` and `.css`. It has to be known at a glance and then forgotten. The Plate and the picture of a transition have none: they have a rim of clay, see [Page index](#page-index). Cuts keep the outline.

- **Only what everyone knows:** three window buttons in their usual colors, one tab with the site's icon and the style's name, back, forward and reload, the address. Nothing in it can be clicked, and it is hidden from screen readers.
- **Unlike the drawing:** the window has soft hairlines, its own three tones (`--bw-*`) and a shadow. Red, yellow and green are used nowhere else.
- **Edge to edge:** the picture fills the window, without a rim around it or an outline of its own.
- **Only there:** the small pictures of other styles have none.

## Buttons

The classes `.pbtn` (with `.solid`, `.ghost` and `.small`) in `site-chrome.css`, and the split `Copy prompt` in `prompt-button.css`. Their colors and shadows are the `--pl-btn*` and `--pl-float*` variables in `styles.css`, for light and dark. A page may change their size and place, never these.

- **Primary, `.solid`, floats:** a flat orange face with a lit upper edge, close above the page. All its depth is in the shadow, so it is not clay, which belongs to the current page. It rises 1px when pointed at and goes down when pressed, and does not change its color. Only the two halves of `Copy prompt` get darker, to tell which one it is.
- **The shadow is short:** it ends about 10px below the button. In the dark it is black, never an orange glow.
- **Secondary is oat:** a step darker than the page, with a fine line and a lit upper edge. It is never white.
- **The same oat** is on every other quiet button outside the drawings: GitHub, back to the top, and `Copy` in the prompt panel.
- **The GitHub button in the header** has the icon, `GitHub`, and the number of stars on the right in a softer ink. Without a number only the icon and the word are there, never a guess.
- **The search field is sunk in, not raised:** the same warm paper, with a dark upper edge, shade under it and light on its lower edge (`--pl-well*`). So it can be told from the buttons beside it without being white. In the dark it is not sunk in: a flat, soft fill a little lighter than the page, without an edge, shade or light. Do not add any; shade on black only looks heavy.
- **The search field is short until it is used:** the lens and `Describe it`, nothing else. `/` and `⌘K` lead to it, but no key is drawn in it: that would be a second icon in a small box. When it gets the focus it widens to the left to 440px, or to the room there is, and the rest of the placeholder comes after the first words, which do not move. Its right edge stays, so nothing beside it shifts. With words in it, it stays wide. On a phone it widens over the logo while the search covers the page. With reduced motion it is wide at once.
- **While you type it stays warm:** one orange edge, an orange lens and cursor, and no second outline. In the light it has a soft halo, in the dark only a fine line. The panel below is warm paper too (`--pl-pop*`), a step lighter than the page, with its quieter half a step darker.
- **The prompt panel shares that warm paper:** `--pl-pop` with a `--pl-pop-line` rim (never white `--pl-paper`), and each prompt sits in a recessed `--pl-pop-side` well below its label and oat `Copy` button. In the dark the well stays flat, without inset shade.

## Segmented control

A few joined choices with one chosen, such as `Slow / Normal / Fast` on a [Transition page](#style-page-and-transition-page). It is the class `.pseg` in `site-chrome.css`, next to `.pbtn`. Use it wherever the site needs one, and do not draw another; a page may only change its height and place.

- **What goes in it:** a `fieldset` of radios in labels, or buttons or links. The chosen one is found by `:checked`, `aria-selected`, `aria-pressed` or `aria-current`.
- **A sense of depth, no more:** what is chosen is flat, with a hairline and a soft shadow, and lighter than its track in both themes. No gradient, no shading inside, nothing that gives when pressed.
- **It slides** to a new choice like the tab in the page index. The keyboard and reduced motion get there at once, and so does a browser that cannot animate anchor positions.
- **Not in the drawings:** tabs and switches inside the Plate belong to the illustration.

## Lists of styles, transitions and comparisons

`/styles` and `/transitions` are one component: `src/components/motion-gallery.tsx`. `/comparison` (`src/components/entry/comparison-pages.tsx`) uses its layout (`motion-gallery.css`) and its card (`lifted-card.css`): a centered title over a drawing, then the categories, each with its name in the margin.

- **The list header:** the `<h1>` of Styles says what the list is and who it is for, `105 Visual Styles Built for AI Agents`, and the line under it says what that does for you. The document title of Styles is the same line with the site name, and its description is for AI agents and vibe coders. The `<h1>` of Transitions has a point of view, `“Make it smooth” is not a transition`, and the line under it names a few entries and says to watch them and copy a prompt. That line is a paragraph, never a second heading. The document title and description of Transitions name the topic plainly, with a few real names for search.
- **The title of Transitions does not name the topic, so an eyebrow does:** `Transitions that push`, in sentence case. Its last word (`src/components/moving-word.tsx`) is replaced by the next one with the transition it names. It plays one round, rests on the first word and does not move with reduced motion. The title itself never moves, and Styles has no eyebrow.
- **One primary button** on Styles and Transitions: `Flip through {kind}`, the only orange button at rest, centered under the title and the introduction. It opens the quick view, one at a time.
- **Lifted cards link to the full page** via a stretched link on the heading (with the reduced-motion Play/Pause button layered above it). Each card borrows `.pseg`'s depth: a flat `--pl-paper` surface above `--pl-field`, a hairline rim, and a soft layered shadow (in dark mode, where paper and shadows hardly show, a lighter surface of its own, a light hairline and lighter chips), using parallel `10px`/`18px` corners with an `8px` mat around the preview. Hover is quiet: the title shifts to accent orange (no underline) and the card shadow deepens. On Styles, descriptions clamp to two lines. A transition is never cut off: its card shows the whole first sentence. The rest of the description, the prompts and what it is built with live on the page of the style or transition, not on the card.
- **The list of transitions rests calmly until played:** cards hold still on their telling frame (`TELLING` in `motion-preview.tsx`) so all 43 can be told apart at a glance. Pointing at a card with a mouse plays it at the uniform slower pace (many at once are there to be compared, and 150ms is over before the eye finds it); on touchscreens, with the keyboard, and with reduced motion, a Play button plays one card at a time. Hovering never overrides reduced motion. The real speed is on the page of each and in the quick view.
- **A comparison card** has the things it compares in one frame with a line between them, the title, and one line for each. Other names are on its page only. Two cards in a row; one that compares three things is as wide as both, with each line below its picture. Pictures show the component alone, never in place on its page, and lie on the color of the page (`--pl-field`), also on the page of a comparison.
- **Behind the header of Styles** (`style-sky.tsx`): the kite of the style hero, as a bare drawing at the left and dressed at the right, each panel in another style. The button holds both strings. Nothing lies behind words: kites stay beside the title, strings below the text, and the paper fades out before the title. It is still, except for a small pull when the button is pointed at. Its kite keeps to pale tints, so the button is the only full orange. Below 760px only the paper is left.
- **Behind the header of Transitions** (`transition-sky.tsx`): one page that turns over on its way through the button, caught many times, like a photo with a strobe light. It has an A on its front and a B on its back, so A stands at the left, B at the right, and only an edge is left at the button. The sheets stand close together at the ends and wide apart in the middle, as in every eased move. They are the cards of the list below, a mat with a view in it, in the same colors and without orange, so the button is the only full orange. All depth is light: a sheet gets darker as it turns away, most at its far edge, and lies on the next with a short shadow; no outlines and no lines between them. They go down beside the title before they go in, so nothing comes within 12px of the words. On arriving, the button gives a little and all sheets come out of it once, those that go farthest first, and unfold along the same curve to their places: a spring that does not overshoot, 1.7s and a long calm end. It uses only `transform` and `opacity`, with keyframes that are worked out beforehand, so it stays smooth while the examples below start. It does not play on the way back from a transition. After that it is still; when the button is pointed at, every sheet moves on to the place of the next. Nothing of it is left below 760px, with reduced motion it does not move.
- **Behind the header of Comparisons** (`comparison-sky.tsx`): look-alikes with their names, pinned to the paper of the Plate, each at the same place as its twin on the other side of the title. They are drawn in ink like on the Plate, a little tilted, and what matters in each is orange; there is no button here to compete with. Point at one and both straighten up and show what they do (the check is drawn, the switch goes over), while the others step back. A click leads to their comparison; that is a shortcut for the mouse, as all are in the list below. Sizes and places are in units of the title's size, so they keep clear of it. The drawer and the sheet need 1840px, the tooltip and the popover 1160px, and on a phone only these two stand below the text.

## Text styles

`/text` is `src/components/text-styles/text-gallery.tsx`: the centered title of the other lists (`.ghead`) and a lifted card for every text style, with no numbers and no lines between them.

- **One word, few colors.** Every card shows "WORD" in ink, gray and the primary color of the site (`--pl-a`) with its tints, on the paper of the page. So only the style differs, and the page reads as one thing. A style that is about one word among others shows "One word". No other color, also not in the prompts. What has to stay dark or light in both themes has a fixed color in the drawing.
- **Custom preview text bar (`.tbar`):** a sticky warm-paper input (`.tfield`, built with the `--pl-well*` tokens and `BarGlass`) sits right below `.ghead`, letting readers test their own text (up to 100 characters) across all 60 cards and the **Large view**. Empty or whitespace-only input keeps the pre-baked static SVGs with no extra display fonts fetched; typing switches to live adaptive SVGs (`text-sample-live.tsx`) that wrap, break long unbroken tokens/URLs, and shrink smoothly to fit each card. A tabular-nums counter shows progress toward 100, and clearing (`Reset preview text` or `Escape`) restores the static specimens.
- **Four in a row at most,** and two below 1020px, also on a phone. Every row is full, so styles are added four at a time.
- **Neighbors belong together:** related styles stand next to each other, and opposites as a pair, such as Inset and Emboss, or Cutout and Sticker. Pairs start in the first or third column, so they also share a row on a phone. A new style goes to its relatives, never to the end.
- **A card has four things:** the drawing in a frame, the name, one short sentence and `Copy prompt`. There are no pages behind the cards, so a card is not a link: it opens the large view. All of it can be pressed, except `Copy prompt`, and with the mouse over it the card lifts and its name turns orange, as in the other lists.
- **The drawings never move by themselves.** Typing or changing preview text animates only the newly added, replaced, or removed letter(s) inside viewport-visible cards (GPU-only `transform` + `opacity`: added letters slide up from below, removed letters slide up and fade away, leaving already-typed letters still; calm settle on full reset or large paste; cancelled before opening the large view; disabled with `prefers-reduced-motion`). Otherwise only the large view moves them, as whole pictures: out of their card, along the row and back.
- **`Copy prompt` is an oat button here,** as there is one on every card. The drawings are the only orange.
- **The drawing does what the prompt says.** Change one, check the other. Drawings are changed in `scripts/text-styles/generate.mjs`.
- **The large view is the same paper** (`text-lightbox.tsx`), over the whole window, not a dark photo viewer. The drawing grows out of its card, and goes back into the card of the style that is shown last. Below it is one centered column: the name, the prompt between the two arrows, and `Copy prompt` by itself at the end, never between the arrows. On a phone the arrows stand beside the name, as the prompt needs the width. The short sentence is only on the card. All of it is always in the same place. `Copy prompt` is the one solid orange button here. Its width is in whole pixels, as Safari would otherwise stop the row off center.
- **It is a row that goes round:** the next ones show faintly at the sides, and after the last comes the first, in the same way for the buttons, the arrow keys, a swipe and a click at the side. The words change at once and the row follows without a bounce. A new press only bends its path. The arrow keys move the row too, as it shows which way you go; opening with the keyboard is at once, and so is pressing Close with it. Escape takes the drawing back into its card like a click beside it, and a second Escape on the way is at once. With reduced motion everything is.
- **A drawing is painted before it moves,** and then only `transform` and `opacity` change, as Safari needs up to a quarter of a second for one with a heavy filter. So nothing around a moving drawing may change a style that it inherits, not even the cursor.

## Style hero

Every style is shown on the same hero section: `src/components/style-preview/style-hero.tsx`. See ADR-0011.

- **Same page, other clothes:** the words, their order and the kite are the same in all styles. A style may move, resize and redraw them, never replace them.
- **It does what the prompt says:** the picture shows what the style's web page prompt asks for. Change one, check the other.
- **Drawn at 456 by 257 pixels** and scaled to its frame, so sizes in `styles/{slug}/style.css` are for that size. The headline has to stay readable on a card.
- **Text stays readable:** effects go on the headline, the picture and the background. The text and the buttons keep their contrast.
- **Textures are still, layers move:** noise, foil and metal are drawn once; only whole layers move, with `transform` or `opacity`. An SVG filter around something that moves is drawn again for every frame.
- **Nothing runs through the words:** seams, holes and rings keep clear of the menu, the headline and the text.

## Transition preview

Every transition is shown with the same few parts: `src/components/transition-preview/transition-stage.tsx` and `.css`. See ADR-0008.

- **Every color has one meaning,** in all previews and in light and dark mode. The view before is plain (`--pl-field`, never pure white), the view after is a slightly deeper cream (halfway between `--pl-n1` and `--pl-n2`; `--pl-n2` in dark mode), soft ink (`--pl-n4`) is what to follow, and what lies behind the views is a mid grey (`--pl-n3`, a step darker in dark mode). They are the variables `--before`, `--after`, `--follow` and `--behind`. Do not use another color, and no black.
- **No accent in the pictures:** all their colors lie between the ink of a letter and the paper behind it. A cover fills the whole picture and the list shows many at once, so orange was hard on the eyes. The letters A and B are both `--pl-ink`.
- **Soft ink is only for what to follow:** a cover, the part that travels, or the button that the new view comes from. Its letter is `--pl-field`. A cover is a step quieter (`--pl-n3`), as it fills the whole picture.
- **What is below is dimmed in one way,** with the `.veil`: a warm brown in light mode, the paper color in dark mode. No `brightness()`, and no black in the dark.
- **A letter to follow:** a page is a big A or B with only a hint of a header. A letter shows that it turns, grows, blurs or stays where it is, which thin bars do not.
- **What moves decides what is drawn:** two pages when the whole page changes, a B on top of the A when something opens, rows with a letter each when parts move, and the thing itself (tabs, a button, a number, a headline) when the motion is inside a page.
- **There and back, except where life has no way back:** a loading button and a skeleton play one way, hold, and start again.
- **The still moment says which one it is.** At rest many look alike, so a picture that does not play shows the moment in `TELLING` (`motion-preview.tsx`). No two of them should look the same.

## Style page and Transition page

`/styles/{slug}` and `/transitions/{slug}` are one component: `src/components/motion-detail.tsx` and `.css`. The text comes from `src/contstants/style-notes.json` and `transition-notes.json`.

- **One order:** what it is called, what it looks like, the prompt, then the picture: a style in a browser window, a transition in the rim of clay of the home page. The words stand on the left and the picture on the right, with their middles level, from edge to edge in line with the site header. The picture has half the width and never more than 900px. On a phone it comes below the words. The article below it stays in `.ent-wrap`.
- **One action:** the `Copy prompt` split button of the component pages (`PromptButton`). For a style it copies the web page prompt, and its panel shows both prompts, for a web page and for a video. A transition has one prompt, which ends with the same lines for all, about interruption and reduced motion. Each prompt in the panel has a copy button with a copy icon on the left. The picture holds still for people who ask for less motion.
- **The progress of a transition is a flight** (`src/components/motion-flight.tsx`), under the picture, between the pause button and the speeds. The ticks divide the transition into equal parts, each as tall as the views are fast at that moment, read from the keyframes, so each transition has a shape of its own and nobody draws it by hand. The kite is at the present moment: it rises with the speed, lands when all is still, and flies back when the transition runs back. What is behind it is orange. The ticks outside the transition are faint, and below stand the time so far and the time in all, at its two ends, so its length can be seen as well as read. On a phone they stand together in the middle. Both are the time as played, so they change with the speed. Where the scroll sets the pace there is no time, and `Follows the scroll` stands there. It can be dragged, which pauses.
- **A style can be heard:** a small oat button with a speaker (`src/components/say-button.tsx`) right after the name, on the page and in the quick view. It never stands on a line of its own, and its icon is orange while it speaks. It speaks as soon as the mouse rests on it, and when it is pressed, for touch and the keyboard. A card has it at the far right of the row with the name, as a ghost, so that a page full of them stays calm. The quick view also says each name as you switch to it, but not the one it opens with. A new name cuts off the one before. Nothing else plays by itself.
- **Only a transition has controls:** one row as wide as the picture, under it and never in it, with a pause button (an icon, named for screen readers), the flight and the speed, `Slow / Normal / Fast`. Where the row is narrow the speeds are `¼× / 1× / 2×`, because the flight needs the room more. Normal is the real thing: the change takes as long as the prompt says (`ms` in `transitions.json`), Slow four times as long and Fast half. Only what moves changes speed, not the wait before and after. A new speed shows at once. Nothing is written over the picture: its letters say which view is on. A style has none of this.
- **The quick views** (`/styles/quick-view` and `/transitions/quick-view`, `src/components/quick-view.tsx`) show one at a time between all the names, in the same frame as on its own page: a browser window or the rim of clay. Only a transition has controls, the same as on its page (`src/components/motion-controls.tsx`), and the chosen speed and pause stay when another name is picked. The card below has the depth of the cards in the list (`src/components/lifted.css`) and does not show the words of a prompt. `Copy prompt` stands in its bottom right corner, on a phone below the text: split for a style, which has two prompts, with a panel that opens upwards.
- **No previous and next in the quick views:** the names around the picture are the way through. Below 960px the name of a transition and `Copy` stay with the picture at the top while the list of names scrolls, so nobody has to go back up; the card then does not repeat them. Styles do not have this.
- **No `See all` button in the quick views:** every name is already beside the picture, and the header leads back to the list.
- **Name on the page:** the `<h1>` is `{name} Style` or `{name} Transition`. The document title is `{name} Style - Visual styles - Shadtionary` or `{name} Transition - UI transitions - Shadtionary`.
- **Then the article,** laid out like an entry page: how to recognize it, when to use it, `Not quite right?` (transitions only: four common symptoms, each with one follow-up sentence and an oat `Copy fix` button), what it is built with and the components where you meet it (transitions only), what it is confused with, more of its category. On a transition page, `Easily confused with` (`src/components/motion-compare.tsx`) compares the current transition side by side with each look-alike using `.pseg`, `Play together` / `Pause`, and `Slow ½×` controls, starting paused on telling frames so only the page's own picture moves until played. An entry page links the other way, under `How it moves`: the names on the left, one sentence each on the right, and no pictures, so the component stays the only picture there.
- **Only its own picture moves.** Pictures of others hold still until the mouse is on them, and are drawn only near the viewport, so the words of the Style hero are in the server's HTML once. A still transition shows a moment halfway, because all of them look alike before and after.
- **Every page is linked from as many others:** those of a category go round in a ring, eight at a time, four in a small category, or three in one row where a category has only four.

## Comparison page

`/comparison/{slug}` is `ComparisonPage` in `src/components/entry/comparison-pages.tsx`, with its own styles in `comparison.css`.

- **One column, from top to bottom.** Never a title at the left with its explanation at the right, nor headings in the margin: what is compared has columns of its own, and those of the article are in line with the cards at the top.
- **The header is centered and short:** breadcrumbs (`src/components/crumbs.tsx`), the title, and the first sentence of the article, which says what the difference is. The rest of that paragraph is "Good to know", at the end of the article.
- **Then a lifted card for each thing.** The whole card links to its entry; an arrow at the end of the line with the name says so.
- **Then the article:** key differences, when to use each, good to know, and three more comparisons, first those of the same category.
- **Categories** are in `src/components/entry/comparisons.ts`. `comparisons.json` is in their order, because Previous and Next follow it; the tests check that.

## Boards

All pages of App UI, AI and E-commerce, and most of Marketing, are boards: components of one kind in a bento grid, for things that would never meet on one real page. Shop is the exception: the opening page is one real shop page, and the everyday components on it link to their board in App UI (`sceneOf` in `scenes/index.ts`). What has a name of its own in a shop gets that name there, not the general one: Product Card, not Card; Size Selector, not Toggle Group; Mega Menu, not Navigation Menu; and the column you buy from is a Buy Box. Its definition then says the general name, so that people learn both: "A size selector is a toggle group for sizes". Those link to their board in E-commerce if they are on one. The shared pieces are in `scenes/bento.tsx` and `bento.css`.

- **Tiles** are warm grey on a 12-column grid with 14px gaps, and what stands in them is white with the ink edge. Tiles differ in size, two or three in a row.
- **Leader lines** must not cross another tile's content. In a row of three, the middle one lands above or below its neighbor.
- **Its class names stay inside its own prefix** (`.bn-data`). On Overlays, look for a taken name first: `.tip` and `.bub` belong to the tooltip.
- **One kind, one page.** A chart goes under Charts even if apps use it; Data in App UI keeps to tables, lists and boards. Under Charts, the question decides the page: how it changed (Trends), which is more (Compare, with the maps, goals and word counts), what is normal (Distribution), what it is made of (Shares), how things connect (Diagrams). The word list below the Plate splits the charts the same way. Account is only about one person: logging in, profile, settings, avatar. AI is a section of its own, for what only AI apps have, and Chat: Chat is for asking and answering, Workspace for the things an AI makes, changes or plans. Prompt Input, Reasoning Steps and Chat are on a second board too, from one drawing in `scenes/ai-parts.tsx`.
- **Products** come from `scenes/goods.tsx`: the picture (`Good`), the name and the price of everything the club sells. The same order (a Kestrel, two reels, $104) runs through Checkout and Orders.
- **State** goes through `useDrawn`, so a page looks as it was drawn with every visit. A window that covers its page uses `usePanel`, which also moves the focus and shuts on Escape.

## Do not change

- Always render both views through `WordHeader` and `WordNames` (`src/components/plate/word-header.tsx`) so layout and type scale stay locked together.
- Do not move `Copy prompt` or `See {name} examples` into a right-hand column on `/content/{slug}`.
- Do not re-add a `Back to {scene}` breadcrumb on `/content/{slug}`.
- Do not move `Also called` chips back into the header; keep them in `.entry-names` below the Plate.
- Do not wrap the `/content/{slug}` header in `.ent-wrap` or give it a separate type scale.
- Keep `.entry-info` animation fill-mode at `backwards` (never `both` or `forwards`) and keep `.full-entry` positioned above it (`position: relative; z-index: 1`) so `.entry-info` never intercepts clicks.
- Keep `/comparison/*` on its own layout, see [Comparison page](#comparison-page), and `/styles/$slug` and `/transitions/$slug` (`MotionDetail`) on their own, see [Style page and Transition page](#style-page-and-transition-page) — changes to component headers must not disturb those pages.
