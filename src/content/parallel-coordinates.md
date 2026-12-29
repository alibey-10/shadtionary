A parallel coordinates plot is a row of upright scales with one line running across all of them for each item. It compares items on many numbers at once.

Each scale has its own unit, so price, weight and speed can stand next to each other. With all the lines the same color it is a tangle, so it only works when people can pick out one or a few.

## Also known as

- **Parallel coordinates**
- **Parallel plot**
- **Parallel axes chart**
- **Parallel coordinates chart**

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Axis** | One upright scale for one number |
| **AxisLabel** | Name of the scale, above it |
| **Scale** | Lowest and highest value at the ends of a scale |
| **Line** | One item, from its value on one scale to the next |
| **Highlight** | The picked item, in a strong color |
| **Legend** | Which item is highlighted |

## Common use cases

Use a parallel coordinates plot when you **compare items on five or more numbers**:

- **Shopping** — cars or phones by all their specs
- **Science** — many measurements of each sample
- **Machine learning** — settings of a model and how well each one did
- **Sport** — players by speed, height, goals and more

Avoid a parallel coordinates plot when two or three numbers are enough (use a scatter plot or a bubble chart), when there are only two or three items (use a radar chart or a table), or when nobody can point at the lines, as on paper.

**The order of the scales matters**, because patterns only show between neighbors. Let people drag them. **Marking a range** on a scale to fade everything else is called brushing.

## In a prompt

Give each scale its own range, keep all lines pale, and color only the item people point at.
