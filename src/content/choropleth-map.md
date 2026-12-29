A choropleth map is a map where each area is colored by its number: the stronger the color, the higher. You see where something is high or low.

Big areas catch the eye even when few people live there. Color shares or averages, such as people per doctor, not plain totals, or you only draw a map of where people live.

## Also known as

- **Map chart**
- **Filled map**
- **Shaded map**
- **Geo chart**
- **Colored map**
- **Heat map of a country** — what many people call it; a [Heatmap](/content/heatmap) is a grid

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole map |
| **Region** | One area, colored by its number |
| **Border** | Thin line between two areas |
| **Legend** | Which color stands for which number |
| **Tooltip** | Name and number when you point at an area |

## Common use cases

Use a choropleth map when **where it happens is the point**:

- **Elections** — who won which area
- **Visitors** — how many per million people in each country
- **Health** — what share of people are ill, by region
- **Homes** — what rent costs across a city

Avoid a choropleth map when people should find a place (use a map), when you compare totals (use a bubble map or a bar chart), or when the areas are too small to see, such as cities on a world map.

**Five to seven steps** of one color are easier to read than a smooth blend. **Two colors** suit numbers that go both ways, such as gains and losses. **No data** needs a look of its own.

## In a prompt

Use steps of one color from pale to strong, color shares instead of totals, and show name and number on each area.
