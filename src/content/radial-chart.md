A radial chart is a set of rings inside each other, where a longer ring means a bigger number. The activity rings on a smartwatch work this way.

Each ring is its own value with its own goal, so the rings do not add up to a whole as in a [Donut Chart](/content/donut-chart). Outer rings look longer than inner ones at the same value, so do not use it for close comparisons.

## Also known as

- **Radial bar chart**
- **Circular bar chart**
- **Activity rings** — the name on Apple Watch
- **Gauge** — when there is one value on a half circle
- **Progress ring** — when one ring shows how much is done

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart |
| **RadialBar** | One ring; the further it goes around, the higher |
| **PolarGrid** | Faint circles behind the rings |
| **PolarRadiusAxis** | Names or numbers from the center outward |
| **Label** | Name or number, on a ring or in the middle |
| **Tooltip** | The exact value when you point at a ring |
| **Legend** | Which ring stands for what |

## Common use cases

Use a radial chart when you want to show **how close a few values are to their goals**:

- **Fitness** — move, exercise and stand goals
- **Progress** — how much of a course is done
- **Limits** — how much data or budget is used
- **Scores** — one ring with the number in the middle

Avoid a radial chart when the values are close together (use a bar chart), when they add up to one whole (use a donut chart), or when there are more than about four rings (use a bar list). Always show the empty rest of the ring, or nobody can tell how far it could go.

**A gauge** is a half ring for one value, like a speedometer. **The number itself** should be written in the middle or beside the ring.

## In a prompt

Each ring is its own value with its own goal. Write the number in the middle or beside the ring.
