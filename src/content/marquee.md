A marquee is a strip of logos, quotes or words that keeps sliding past on its own and never ends. When the last item leaves, the first one follows.

Use it to hint at a long list in a short space, not for anything people must read. Unlike a [Carousel](/content/carousel), it has no arrows or slides. Give people a way to pause it, and stop it for those who ask their device for less motion.

## Also known as

- **Ticker** — as in news and stock tickers
- **Logo ticker**
- **Scrolling banner**
- **Auto-scroller**
- **Marquee tag** — the old HTML `<marquee>` tag, now deprecated

## Component Anatomy

| Part | Role |
|------|------|
| **Marquee** (Root) | The whole window the strip slides through |
| **Track** | The moving strip, repeated so there is no gap |
| **Item** | One logo, quote or word in the strip |
| **Gap** | Space between two items |
| **Edge fade** | Soft edge where items appear and disappear |

## Common use cases

Use a marquee when you want to **hint at a long list** that nobody needs to read in full:

- **Logos** — dozens of customers in one line
- **Quotes** — short reviews that slide past
- **News and prices** — headlines or stocks across the top
- **Topics** — skills, cities or tags as decoration

Avoid a marquee when people have to read it all (use a plain list), when there are only a few items (use a logo cloud or a plain row), or when people should pick one (use a carousel or a grid). Moving text is hard to read, and some people feel unwell from it.

**Pausing** when you point at it is good, but it also needs a way to stop it on a touch screen. **Two rows** that move in opposite directions are common for quotes. **Slow** is better than fast.

## In a prompt

The strip loops without a gap, pauses on hover and stops for people who ask for less motion.
