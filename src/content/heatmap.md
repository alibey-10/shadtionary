A heatmap is a table where color stands in for numbers: the stronger the color, the higher the value. You spot the busy and quiet places without reading a figure.

Use it to compare two things at once, such as weekday and hour. Color gives a quick impression, not an exact number, so show the value when people point at a cell. For days of the year, use an [Activity Heatmap](/content/activity-heatmap).

## Also known as

- **Heat map**
- **Heatmap chart**
- **Matrix heatmap**
- **Click heatmap** — different: colored spots on a picture of a web page that show where people click
- **Correlation matrix** — the version that shows how closely pairs of numbers are related

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole grid |
| **Cell** | One value; stronger color means higher |
| **XAxis** | Names across, such as the hours of the day |
| **YAxis** | Names down the side, such as the weekdays |
| **ColorScale** | Shows which shade means how much |
| **Tooltip** | The exact value when you point at a cell |

## Common use cases

Use a heatmap when you want to **find the high and low spots in a big table of numbers**:

- **Busy times** — weekday down the side, hours across
- **Schools** — subjects and classes, colored by result
- **Rooms** — when each one is used
- **Links between numbers** — which ones rise and fall together

Avoid a heatmap when exact numbers matter (use a data table), when there are only a few values (use a bar chart), or when every cell is a day (use an activity heatmap). Red and green side by side look the same to many people.

**One color from pale to strong** suits plain amounts. **Two colors with a neutral middle** suit values above and below zero. **Text in the cells** has to stay readable on the strongest shade.

## In a prompt

Use one color from pale to strong, and show the exact value on hover.
