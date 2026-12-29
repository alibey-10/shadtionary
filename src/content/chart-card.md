A chart card is a box that holds one chart with its title, one big number and a way to pick the period. Dashboards are made of them.

The number answers "how much?", and the chart answers "how did we get there?". Unlike a [KPI Card](/content/kpi-card), the chart is the main thing here, big enough to read.

## Also known as

- **Chart widget**
- **Analytics card**
- **Chart panel**
- **Graph card**
- **Dashboard chart**

## Component Anatomy

| Part | Role |
|------|------|
| **Card** (Root) | The whole box around everything |
| **Header** | Top row with the title and the controls |
| **Title** | What the chart shows |
| **PeriodSwitch** | Buttons to pick the time span, such as month or year |
| **Value** | The one number to remember |
| **Delta** | How much it went up or down, and compared with what |
| **Chart** | The chart itself |

## Common use cases

Use a chart card when **a chart has to make sense on its own**, next to others:

- **Dashboards** — sales, visitors and sign-ups side by side
- **Shops** — this week compared with last week
- **Health apps** — steps or sleep for the last month
- **Admin pages** — how busy a server is

Avoid a chart card when the number is all that matters (use a KPI card), when a tiny trend line is enough (use a sparkline), or when the chart sits inside a text that already explains it.

**Always say what the change is compared with.** **Plan the empty state** for a new account with no data, and one for when loading fails.

## In a prompt

Let people switch the period, and update the number, the change and the chart together.
