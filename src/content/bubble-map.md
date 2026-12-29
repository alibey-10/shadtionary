A bubble map is a map with circles on it, where a bigger circle means a higher number at that place. The map itself stays pale.

It shows totals fairly: a small, busy city gets a big circle, while in a [Choropleth Map](/content/choropleth-map) it would vanish. Where places are close together, the circles pile up.

## Also known as

- **Proportional symbol map**
- **Dot size map**
- **Bubble map chart**
- **Graduated symbol map**

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole map |
| **BaseMap** | Pale map in the back that says where we are |
| **Bubble** | One place; bigger means a higher number |
| **Label** | Name of the place and its number |
| **SizeLegend** | Example circles that explain the sizes |

## Common use cases

Use a bubble map when you show **how much happens at which place**:

- **Shops** — sales by city
- **Earthquakes** — where, and how strong
- **Offices** — how many people work in each
- **Travel** — passengers by airport

Avoid a bubble map when each area as a whole has a number, such as a tax rate (use a choropleth map), when the place does not matter (use a bar chart), or when people look for an address (use a map).

**Match the area** of a circle to its number. **Make circles see-through**, and join close ones into one with a number until people zoom in.

## In a prompt

Match the area of each circle to its number, make circles see-through, and keep the map behind them pale.
