An uptime bar is a row of thin bars, one for each day, that shows when a service was working. A bar in another color marks a day with trouble.

You find it on status pages, where people check if the problem is on their side. One look tells how often something breaks; the percentage beside it says how long it was down in all.

## Also known as

- **Status tracker**
- **Uptime chart**
- **Status page bars**
- **Incident history**
- **Status bar chart**
- **Tracker** — the name in Tremor

## Component Anatomy

| Part | Role |
|------|------|
| **Chart** (Root) | The whole chart, with all services and their bars |
| **Service** | Name of what is being watched |
| **Uptime** | Share of the time it was working |
| **Track** | All days in a row |
| **Day** | One day, colored by how it went |
| **Range** | First and last day, under the ends |
| **Tooltip** | What happened on the day you point at |
| **Legend** | Which color means what |

## Common use cases

Use an uptime bar when you show **whether something worked, day by day**:

- **Status pages** — website, payments, email
- **Smart homes** — when a sensor was offline
- **Machines** — running, waiting or broken
- **Tests** — which nightly checks passed

Avoid an uptime bar when each day has a number (use a bar chart or an activity heatmap), when you only show how it is now (use a badge), or when exact times matter (use a timeline).

**Color alone is not enough**: say in the tooltip what happened. **On phones**, show 30 days in place of 90, so that each bar stays wide enough to tap.

## In a prompt

Color each day by its worst moment, and show the date, what broke and for how long when people point at it.
