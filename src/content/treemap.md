A treemap is a rectangle filled with smaller rectangles, where a bigger one means a bigger share. People use it to see what takes up disk space or a budget.

It can show dozens of items and the groups they belong to, where a [Pie Chart](/content/pie-chart) gives up after five or six. Sizes are hard to compare exactly, so use it to find the big ones, not to rank close ones.

## Also known as

- **Tree map**
- **Treemap chart**
- **Treemap diagram**
- **Squarified treemap** — the usual way of arranging it, which keeps the boxes close to square
- **Tree diagram** — different: a drawing of branches, like a family tree

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole rectangle, which stands for the total |
| **Group** | Rectangles of the same kind, side by side |
| **Node** (Leaf) | One item; bigger means a larger share |
| **TileLabel** | Name and number inside a rectangle |
| **Breadcrumb** | Path back up after you zoom in on a group |
| **Tooltip** | The exact value when you point at a rectangle |

## Common use cases

Use a treemap when you want to show **what takes up the most of a total with many parts**:

- **Disk space** — which folders are the biggest
- **Money** — a budget by department and team
- **Stock market** — companies by size, colored by gain or loss
- **Shops** — sales by category and product

Avoid a treemap when the items are nearly the same size (use a bar chart), when there are only a few (use a pie chart or a distribution bar), or when values can be below zero (use a bar chart). Very small boxes cannot hold their name, so show it when people point at them.

**Color** can show the group, or a second number such as growth, but not both. **Zooming in** on a group needs a clear way back.

## In a prompt

The bigger a rectangle, the bigger its share. Use color for the group it belongs to.
