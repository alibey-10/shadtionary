A histogram shows how often values fall in each range, such as how many people are 20 to 29, 30 to 39 and so on. The bars touch because each range starts where the last one ends.

Use it to see what is usual, how far the values spread and whether a few are extreme. An average hides all of that. The width of the ranges matters: too wide hides detail, too narrow looks like noise.

## Also known as

- **Distribution chart**
- **Frequency chart**
- **Frequency distribution**
- **Bar chart** — looks similar, but compares separate things; see [Bar Chart](/content/bar-chart)
- **Bell curve** — different: a smooth, even hump; some histograms have this shape

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Bin** | One range of values; taller means more common |
| **ReferenceLine** | Marks a key value, such as the average |
| **Grid** | Faint lines that help you read the height |
| **XAxis** | The measured values, from low to high |
| **YAxis** | How many fall in each range |
| **Brush** | Drag over the bars to select a range |
| **Tooltip** | The range and count when you point at a bar |

## Common use cases

Use a histogram when you want to see **how values spread out, not only the average**:

- **Loading times** — most pages are fast, a few are very slow
- **Ages** — who uses a service
- **Order values** — what people usually spend
- **Exam scores** — how the class did

Avoid a histogram when the bars stand for names, such as countries (use a bar chart), when you have only a handful of values (use a dot plot), or when you follow something over time (use a line chart). Do not hide extreme values: collect them in a last bar, such as "500 and more".

**One peak** means most values are close together. **Two peaks** often mean two different groups are mixed. **A long tail** on one side pulls the average away from what is usual.

## In a prompt

The bars touch, because each range starts where the last one ends.
