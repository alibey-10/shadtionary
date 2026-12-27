A bar list is a ranking where each row has a name, a number and a bar behind or beside it. You often see it on dashboards for top pages or top countries.

Use it when people want names and exact numbers first, and the bars only help them compare. It has no scale or grid lines, so it fits in a small box. For a full chart, use a [Bar Chart](/content/bar-chart).

## Also known as

- **Ranked bar list**
- **Horizontal bar list**
- **Inline bar chart**
- **Data bars** — the name in Excel for bars drawn inside table cells
- **Top list** — a loose name on analytics dashboards

## Component Anatomy

| Part | Role |
|------|------|
| **BarList** (Root) | The whole ranking, biggest first |
| **Row** | One item: its name, bar and number |
| **BarFill** | The bar; the longest one belongs to the top item |
| **Label** | Name of the item, such as a page or country |
| **Value** | The number, lined up at the right |
| **Header** | Small titles above the names and numbers |

## Common use cases

Use a bar list when people want to see **what is at the top, with exact numbers**:

- **Websites** — most visited pages
- **Visitors** — top countries, browsers or devices
- **Sources** — which sites send people to you
- **Shops** — best-selling products

Avoid a bar list when the items are dates (use a line chart or a bar chart), when the parts should add up to 100% (use a distribution bar), or when people need to sort and filter hundreds of rows (use a data table). Five to ten rows is a good length, with a link to the rest.

**The longest bar** fills the row, and the others are measured against it. **Long names** can run over the bar, so keep the bar light enough to read the text on it.

## In a prompt

Sort it with the biggest first, and let the longest bar fill the row.
