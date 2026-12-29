A bubble chart is a field of circles placed by two numbers, where the size of each circle shows a third. It fits three facts about each item into one picture.

Read the place first and the size second: people are good at comparing places, but only rough at comparing sizes. The area of a circle has to match its number, not the width, or big ones look far too big.

## Also known as

- **Bubble plot**
- **Bubble graph**
- **Packed bubble chart** — different: circles pushed together without scales; see [Circle Packing](/content/circle-packing)

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **Bubble** | One item; bigger means a higher third number |
| **Label** | Name of the item, in or beside its circle |
| **SizeLegend** | Example circles that explain the sizes |
| **Grid** | Faint lines that help you read the place of a circle |
| **XAxis** | Scale for the first number, along the bottom |
| **YAxis** | Scale for the second number, up the side |
| **Tooltip** | All three numbers when you point at a circle |

## Common use cases

Use a bubble chart when you want to **compare items by three numbers at once**:

- **Countries** — income, life expectancy and population
- **Products** — price, rating and how many sold
- **Projects** — effort, benefit and cost
- **Ads** — clicks, sales and money spent

Avoid a bubble chart when two numbers are enough (use a scatter plot), when the sizes need to be compared exactly (use a bar chart), or when there are so many circles that they hide each other (use a heatmap).

**See-through circles** show the ones behind. **Draw small ones last**, so that no big one covers them.

## In a prompt

Match the area of each circle to its number, make the circles see-through, and explain the sizes in a legend.
