A combo chart puts two kinds of chart in one, usually bars with a line on top. It lets you compare two related things, such as sales and the target.

Use it when both things share the same dates or names. The line can have its own scale on the right, but then the place where line and bars cross means nothing, so label both scales clearly.

## Also known as

- **Combination chart**
- **Combined chart**
- **Mixed chart** — the name in Chart.js
- **Composed chart** — the name in Recharts
- **Bar and line chart**
- **Dual-axis chart** — when the line has its own scale on the right

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Bar** | The first thing you measure, such as sales |
| **Line** | The second thing, such as the target or a rate |
| **Grid** | Faint lines that help you read the height |
| **XAxis** | Dates or names that bars and line share |
| **YAxis** | Numbers up the side; the line can have its own |
| **Tooltip** | Both values when you point at a spot |
| **Legend** | What the bars and the line stand for |

## Common use cases

Use a combo chart when you want to **compare two related things over the same dates**:

- **Sales and target** — bars for sales, a line for the goal
- **Orders and rate** — how many visits, and what share bought
- **Rain and temperature** — the classic weather chart
- **Past and forecast** — bars for what happened, a line for what may come

Avoid a combo chart when both things are the same kind of amount, such as this year and last year (use a bar chart with two bars for each month), when you have more than two or three things to show (use two charts), or when there is nothing to connect them (use two charts). Two scales can make unrelated things look related.

**The second scale** belongs on the right, and its numbers should have the color of the line. **Calm bars and a strong line** keep the line readable.

## In a prompt

Put the second scale on the right, and label both scales clearly.
