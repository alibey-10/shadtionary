A sunburst chart is a set of rings around a middle, where each ring splits the one inside it into smaller parts. It shows a whole, its groups and their parts at once.

Read it from the inside out: the wider the angle of a piece, the bigger its share. Pieces further out look longer, so compare them only within one ring. Unlike a [Treemap](/content/treemap), it shows the levels clearly, but thin outer pieces have no room for a name.

## Also known as

- **Sunburst diagram**
- **Multi-level pie chart**
- **Radial treemap**
- **Sunburst**
- **Ring chart** — also used for a [Donut Chart](/content/donut-chart), which has only one ring

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **InnerRing** | The groups at the top level |
| **OuterRing** | Every group split into its parts |
| **Sector** | One piece; a wider angle means a larger share |
| **CenterLabel** | The total, or the way back after zooming in |
| **Label** | Name and share of the piece you point at |
| **Legend** | Which color stands for which group |

## Common use cases

Use a sunburst chart when you **split a whole in two or three steps**:

- **Money** — a budget by area, then by project
- **Disk space** — folders, and the folders inside them
- **Visitors** — by country, then by city
- **Websites** — which page people open first, and which one next

Avoid a sunburst chart when there is only one level (use a donut chart), when sizes need to be compared (use a treemap or a bar chart), or when there are more than about three levels, as the outer pieces get too thin to read.

**One color for each group**, lighter further out, keeps families together. **Zooming in** on a piece makes it the new middle; the middle then leads back.

## In a prompt

Give each group one color and its parts lighter versions of it, and show name and share when people point at a piece.
