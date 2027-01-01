A masonry layout is a set of columns filled with images or cards of different heights, with no holes between them. Pinterest made it famous.

Each new item goes into the shortest column, so the tops and bottoms do not line up in rows. Use it for photos and mixed cards. If you want to decide which item is big, use a [Bento Grid](/content/bento-grid).

## Also known as

- **Masonry grid**
- **Pinterest layout**
- **Waterfall layout**
- **Staggered grid** — the name on Android and in Flutter

## Component Anatomy

| Part | Role |
|------|------|
| **Masonry** (Root) | All the columns together |
| **Column** | One stack of items, from top to bottom |
| **Item** | One picture or card, as tall as it needs to be |
| **Item media** | The picture, which usually sets the height |
| **Item content** | Title or short text that goes with the picture |
| **Gap** | Even space between items |

## Common use cases

Use a masonry layout when people **browse many items of different heights**:

- **Photos** — wide and tall pictures without cropping
- **Ideas and mood boards** — Pinterest is the best-known example
- **Notes** — short and long ones side by side
- **Portfolios** — work in many shapes

Avoid a masonry layout when people compare items (use cards of one size), when the order matters (use a list), or when some items should stand out (use a bento grid). The eye has no clear path from one item to the next.

**New browsers** are starting to support this layout in CSS; many sites still use a small script. **CSS columns** can fake it, but then the items run down each column and not across. **Known picture sizes** stop the page from jumping while photos load.

## In a prompt

Each new item goes into the shortest column, and the gaps between items stay even.
