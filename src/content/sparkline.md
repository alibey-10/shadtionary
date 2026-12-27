A sparkline is a tiny line chart without numbers or scales, placed next to a figure. It shows at a glance whether things are going up or down.

Edward Tufte, who named it, described it as a chart the size of a word. Use it in tables and dashboard cards, where the figure gives the amount and the line gives the direction. For exact values, use a [Line Chart](/content/line-chart).

## Also known as

- **Mini chart**
- **Micro chart**
- **Spark chart**
- **Inline chart**
- **Trend line** — also the straight line drawn through a [Scatter Plot](/content/scatter-plot)

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole tiny chart |
| **Series** | The line that shows the ups and downs |
| **Baseline** | Faint line at zero or at the average |
| **EndDot** | Marks the latest value |
| **Tooltip** | The exact value when you point at a spot |
| **Label** | The figure or text the chart belongs to |

## Common use cases

Use a sparkline when a number on its own does not show **whether it is going up or down**:

- **Dashboards** — a small trend beside each number
- **Stock lists** — how each price moved today
- **Tables** — one tiny line in every row
- **Servers** — which one shows a sudden peak

Avoid a sparkline when people need exact values (use a line chart), when several lines must be compared (use a line chart), or when there are only a few points (write the change as a number). Each one usually has its own scale, so two equal shapes can stand for very different amounts.

**A dot at the end** shows where things stand now. **The period** needs a word nearby, such as "last 30 days". **Screen readers** need the trend in words.

## In a prompt

Leave out numbers and scales, put a dot at the latest value and say which period it covers.
