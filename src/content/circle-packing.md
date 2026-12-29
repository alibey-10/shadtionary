Circle packing is a drawing of circles inside bigger circles, where the size shows the number and the nesting shows the groups. It makes families easy to spot.

Circles leave gaps between them, so it uses space badly compared with a [Treemap](/content/treemap). It earns that back when the groups matter more than exact sizes.

## Also known as

- **Packed circles**
- **Circle pack**
- **Packed bubble chart**
- **Circle packing chart**
- **Circle treemap**

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole drawing |
| **Group** | Big circle around everything that belongs together |
| **Circle** | One item; bigger means a higher number |
| **Label** | Name or number inside a circle |
| **GroupLabel** | Name of the group |

## Common use cases

Use circle packing when you want to show **what belongs together, and roughly how big it is**:

- **Teams** — people inside groups inside a company
- **Code** — files inside folders, by size
- **Topics** — words or articles that belong to one subject
- **Nature** — species inside their families

Avoid circle packing when people need to compare sizes (use a treemap or a bar chart), when there are no groups (use a bar list), or when names are long, because they do not fit into a circle.

**Match the area** to the number, not the width. **Only the innermost circles** carry numbers; the big ones just hold them together.

## In a prompt

Match the area of each circle to its number, and draw the groups as pale circles around them.
