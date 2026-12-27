A distribution bar is one bar split into colored parts that add up to 100%. Your phone uses one to show what fills up its storage.

It says the same as a [Pie Chart](/content/pie-chart) in a single thin line, which suits cards and table rows. With more than five or six parts, the small ones vanish, so group them as "Other".

## Also known as

- **Segmented bar**
- **Stacked progress bar**
- **Storage bar**
- **Category bar** — the name in Tremor
- **100% stacked bar** — the name in most chart tools

## Component Anatomy

| Part | Role |
|------|------|
| **DistributionBar** (Root) | The whole thing: the bar and its key |
| **Track** | The full bar, which stands for 100% |
| **Segment** | One part; wider means a bigger share |
| **Divider** | Small gap between two parts |
| **Tooltip** | The exact share when you point at a part |
| **Legend** | Which color stands for what, often with the numbers |

## Common use cases

Use a distribution bar when you want to show **how a whole divides up, in one thin line**:

- **Storage** — photos, apps, messages, free space
- **Budget** — spent, planned, left
- **Surveys** — yes, no, not sure
- **Time** — how a week was divided

Avoid a distribution bar when there are more than about six parts (use a bar list), when the parts do not add up to a whole (use a bar chart), or when you follow the shares over time (use an area chart). Do not rely on color alone: put names beside the bar.

**A small gap** between the parts makes them easier to tell apart. **An empty rest** can stand for what is still free.

## In a prompt

Leave a small gap between the parts, and group the smallest ones as "Other".
