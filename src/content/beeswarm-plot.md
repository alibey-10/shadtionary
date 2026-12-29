A beeswarm plot is a cloud with one dot for each item on a single scale, where dots that would overlap move aside. Nothing is hidden in an average.

You see every item and the overall shape at the same time: the swarm is thick where many are alike. Only the place along the scale has a meaning; how far a dot was pushed aside has none.

## Also known as

- **Swarm plot**
- **Bee swarm chart**
- **Beeswarm chart**
- **Jitter plot** — a simpler version that moves the dots aside at random

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Swarm** | All dots of one group |
| **Dot** | One item, placed by its number |
| **ReferenceLine** | Line for a value to compare with, such as the middle |
| **XAxis** | Number scale along the bottom |
| **Tooltip** | The item and its number when you point at a dot |

## Common use cases

Use a beeswarm plot when **every single item counts** and you have some dozens of them:

- **People** — the pay of everyone in a company
- **Sport** — race times of all runners
- **News** — every country on one scale, with a few of them named
- **Science** — each measurement of a small trial

Avoid a beeswarm plot when there are thousands of items (use a histogram or a violin plot), when there are only a handful (use a dot plot), or when each item has two numbers (use a scatter plot).

**Color a few dots** and name them, so that people find something they know. **Larger dots** can stand for bigger items, but then they need more room.

## In a prompt

Place each dot by its number, and push dots aside just far enough that none of them overlap.
