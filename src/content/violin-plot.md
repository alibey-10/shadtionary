A violin plot is a rounded shape for each group that is wide where most numbers lie. It looks like a violin standing up.

It shows what a [Box Plot](/content/box-plot) hides, such as two peaks in one group. The outline is an estimate, so it can stretch past the real lowest and highest number.

## Also known as

- **Violin chart**
- **Violin graph**
- **Bean plot** — a close relative that also draws every number as a short line

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Violin** | Outline of one group; wide means many numbers there |
| **InnerBox** | Small bar for the middle half of the numbers |
| **Median** | Dot at the middle number |
| **Grid** | Faint lines that help you read the numbers |
| **YAxis** | Number scale up the side |
| **XAxis** | Names of the groups along the bottom |

## Common use cases

Use a violin plot when the **shape of many numbers** matters, not only the middle:

- **Science** — measurements in several groups
- **Apps** — how long people stay, by plan
- **Surveys** — answers that split into two camps
- **Work** — time to close a ticket, by team

Avoid a violin plot when people are not used to charts (use a box plot or a bar chart), when there are only a few numbers per group (use a beeswarm plot), or when there is just one group (use a histogram).

**Both sides are the same**, so only the width counts. Some charts use the two halves for two groups instead, such as this year and last year.

## In a prompt

Make each shape as wide as the share of numbers at that height, and mark the median inside.
