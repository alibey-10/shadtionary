A radar chart scores one thing on several points at once, on lines that spread out from the center. Joining the scores draws a shape on a grid that looks like a spider web.

Use it for the overall shape: a round shape is balanced, a spiky one has strengths and weak spots. Every line needs the same scale. For exact comparisons, use a [Bar Chart](/content/bar-chart).

## Also known as

- **Spider chart**
- **Web chart**
- **Star plot**
- **Radar plot**
- **Polar chart** — a wider name for any chart drawn around a center

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Radar** | The shape you get by joining the scores |
| **PolarGrid** | The web of faint lines behind the shape |
| **PolarAngleAxis** | What is being scored, named around the edge |
| **PolarRadiusAxis** | The scale, from low in the center to high outside |
| **Tooltip** | The exact scores when you point at a line |
| **Legend** | Which shape stands for what |
| **Dot** | Marks one score at a corner of the shape |

## Common use cases

Use a radar chart when you want to **compare the strengths and weak spots** of a few things:

- **Skills** — what a person or a team is good at
- **Products** — two phones scored on the same points
- **Sports** — speed, strength, defense
- **Reviews** — food, service, price, place

Avoid a radar chart when there are more than about eight points (use a bar chart), when the points use different scales (use separate charts), or when there is one score for each thing (use a bar chart). The area of the shape means nothing, because it changes when you reorder the points.

**Two or three shapes** at most, or they hide each other. **Outlines without a fill** are easier to compare.

## In a prompt

Give every line the same scale, and draw at most three shapes, as outlines.
